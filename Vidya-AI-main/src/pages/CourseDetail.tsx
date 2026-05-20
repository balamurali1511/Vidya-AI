import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowLeft, Users, Star, Clock, BookOpen, LogOut, ChevronDown, ChevronUp, AlertCircle, Loader, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface CourseDetailData {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  instructor_id: string;
  instructor_name: string;
  price: number;
  duration: string;
  is_published: boolean;
  created_at: string;
}

interface Module {
  order_index: number;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  order_index: number;
  completed?: boolean;
}

interface EnrollmentData {
  progress: number;
  enrolled_at: string;
  completed_at: string | null;
}

interface CourseStats {
  totalStudents: number;
  totalLessons: number;
  averageRating: number;
  totalRatings: number;
}

interface StudentNote {
  id: string;
  lesson_id: string;
  lesson_title: string;
  content: string;
  created_at: string;
}

interface CourseDeadline {
  id: string;
  deadline_date: string;
  description: string;
}

export default function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState<CourseDetailData | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [modules, setModules] = useState<Map<number, Module>>(new Map());
  const [enrollment, setEnrollment] = useState<EnrollmentData | null>(null);
  const [stats, setStats] = useState<CourseStats>({ totalStudents: 0, totalLessons: 0, averageRating: 0, totalRatings: 0 });
  const [notes, setNotes] = useState<StudentNote[]>([]);
  const [deadline, setDeadline] = useState<CourseDeadline | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [userRating, setUserRating] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([0]));

  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteLessonId, setNewNoteLessonId] = useState<string | null>(null);
  const [addingNote, setAddingNote] = useState(false);

  const loadCourseData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!courseId || !profile?.id) {
        console.log('Missing courseId or profile');
        return;
      }

      // Load course data - allow unpublished if student is enrolled
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select(`
          id,
          title,
          description,
          thumbnail_url,
          instructor_id,
          price,
          duration,
          is_published,
          created_at,
          profiles (full_name)
        `)
        .eq('id', courseId)
        .single();

      if (courseError) {
        console.error('Course fetch error:', courseError);
        throw new Error('Course not found');
      }

      if (!courseData) {
        throw new Error('Course data is empty');
      }

      console.log('Course loaded:', courseData);

      // Check if enrolled or if course is published
      const { data: enrollmentCheck } = await supabase
        .from('enrollments')
        .select('*')
        .eq('student_id', profile.id)
        .eq('course_id', courseId)
        .single();

      if (!courseData.is_published && !enrollmentCheck) {
        throw new Error('You do not have access to this course');
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const instructorName = (courseData.profiles as any)?.full_name || 'Unknown Instructor';
      setCourse({ ...courseData, instructor_name: instructorName } as CourseDetailData);

      // Load lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', courseId)
        .order('order_index');

      if (lessonsError) {
        console.error('Lessons fetch error:', lessonsError);
        throw lessonsError;
      }

      console.log('Lessons loaded:', lessonsData?.length);

      // Load lesson progress
      const { data: progressData } = await supabase
        .from('lesson_progress')
        .select('lesson_id, is_completed')
        .eq('student_id', profile.id)
        .in('lesson_id', lessonsData?.map(l => l.id) || []);

      const completedMap = new Map(progressData?.map(p => [p.lesson_id, p.is_completed]) || []);

      const lessonsWithProgress = lessonsData?.map(l => ({
        ...l,
        completed: completedMap.get(l.id) || false,
      })) || [];

      setLessons(lessonsWithProgress);

      // Group lessons into modules
      const moduleMap = new Map<number, Module>();
      lessonsWithProgress.forEach(lesson => {
        const moduleIndex = Math.floor(lesson.order_index / 5); // 5 lessons per module
        if (!moduleMap.has(moduleIndex)) {
          moduleMap.set(moduleIndex, { order_index: moduleIndex, lessons: [] });
        }
        moduleMap.get(moduleIndex)!.lessons.push(lesson);
      });
      setModules(moduleMap);

      // Load enrollment
      const { data: enrollmentData, error: enrollError } = await supabase
        .from('enrollments')
        .select('*')
        .eq('student_id', profile.id)
        .eq('course_id', courseId)
        .single();

      if (enrollError && enrollError.code !== 'PGRST116') throw enrollError;
      setEnrollment(enrollmentData);

      console.log('Enrollment loaded:', enrollmentData);

      // Load course stats
      const { count: studentCount } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact' })
        .eq('course_id', courseId);

      const { data: ratings } = await supabase
        .from('course_ratings')
        .select('rating')
        .eq('course_id', courseId);

      const avgRating = ratings && ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0;

      setStats({
        totalStudents: studentCount || 0,
        totalLessons: lessonsWithProgress.length,
        averageRating: parseFloat(avgRating.toFixed(1)),
        totalRatings: ratings?.length || 0,
      });

      // Load user's rating
      const { data: userRatingData } = await supabase
        .from('course_ratings')
        .select('rating')
        .eq('course_id', courseId)
        .eq('student_id', profile.id)
        .single();

      if (userRatingData) setUserRating(userRatingData.rating);

      // Load student notes
      const { data: notesData } = await supabase
        .from('student_notes')
        .select(`
          id,
          lesson_id,
          content,
          created_at,
          lessons (title)
        `)
        .eq('student_id', profile.id)
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });

      const formattedNotes = notesData?.map(note => ({
        ...note,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        lesson_title: (note.lessons as any)?.title || 'Deleted Lesson',
      })) || [];
      setNotes(formattedNotes);

      // Load course deadline
      const { data: deadlineData } = await supabase
        .from('course_deadlines')
        .select('*')
        .eq('course_id', courseId)
        .single();

      if (deadlineData) setDeadline(deadlineData);

      console.log('All course data loaded successfully');
    } catch (err) {
      console.error('Error loading course:', err);
      setError(err instanceof Error ? err.message : 'Failed to load course details');
    } finally {
      setLoading(false);
    }
  }, [courseId, profile?.id]);

  useEffect(() => {
    loadCourseData();
  }, [loadCourseData]);

  const handleRating = async (rating: number) => {
    if (!courseId || !profile?.id) return;

    try {
      setSubmittingRating(true);

      // Check if rating exists
      const { data: existingRating } = await supabase
        .from('course_ratings')
        .select('id')
        .eq('course_id', courseId)
        .eq('student_id', profile.id)
        .single();

      if (existingRating) {
        // Update existing rating
        await supabase
          .from('course_ratings')
          .update({ rating })
          .eq('id', existingRating.id);
      } else {
        // Insert new rating
        await supabase
          .from('course_ratings')
          .insert({
            course_id: courseId,
            student_id: profile.id,
            rating,
          });
      }

      setUserRating(rating);
      await loadCourseData();
    } catch (err) {
      console.error('Error saving rating:', err);
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleAddNote = async (lessonId: string) => {
    if (!courseId || !profile?.id || !newNoteContent.trim()) return;

    try {
      setAddingNote(true);

      await supabase
        .from('student_notes')
        .insert({
          course_id: courseId,
          lesson_id: lessonId,
          student_id: profile.id,
          content: newNoteContent.trim(),
        });

      setNewNoteContent('');
      setNewNoteLessonId(null);
      await loadCourseData();
    } catch (err) {
      console.error('Error adding note:', err);
    } finally {
      setAddingNote(false);
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      await supabase.from('student_notes').delete().eq('id', noteId);
      await loadCourseData();
    } catch (err) {
      console.error('Error deleting note:', err);
    }
  };

  const toggleModule = (moduleIndex: number) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleIndex)) {
      newExpanded.delete(moduleIndex);
    } else {
      newExpanded.add(moduleIndex);
    }
    setExpandedModules(newExpanded);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!course || error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-2">
                <GraduationCap className="w-8 h-8 text-blue-600" />
                <span className="text-2xl font-bold text-gray-900">Vidya AI</span>
              </div>
              <button onClick={handleSignOut} className="text-sm text-gray-600 hover:text-gray-900">
                Sign Out
              </button>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => navigate('/student-dashboard')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div>{error || 'Course not found'}</div>
          </div>
        </div>
      </div>
    );
  }

  const daysRemaining = deadline
    ? Math.ceil((new Date(deadline.deadline_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  const isOverdue = daysRemaining !== null && daysRemaining < 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">Vidya AI</span>
            </div>
            <button onClick={handleSignOut} className="text-sm text-gray-600 hover:text-gray-900">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Back Button */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate('/student-dashboard')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Course Header */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
          <div className="grid md:grid-cols-3 gap-0">
            {/* Thumbnail */}
            <div className="md:col-span-1 h-64 bg-gray-200 overflow-hidden">
              {course.thumbnail_url ? (
                <img
                  src={course.thumbnail_url}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-300">
                  <BookOpen className="w-16 h-16 text-gray-400" />
                </div>
              )}
            </div>

            {/* Course Info */}
            <div className="md:col-span-2 p-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{course.title}</h1>
              <p className="text-gray-600 text-lg mb-6">{course.description}</p>

              {/* Instructor */}
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-1">Instructor</p>
                <p className="text-lg font-semibold text-gray-900">{course.instructor_name}</p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-gray-600">Students</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-gray-600">Lessons</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalLessons}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Star className="w-5 h-5 text-yellow-500" />
                    <p className="text-sm text-gray-600">Rating</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.averageRating.toFixed(1)}
                    <span className="text-sm text-gray-600 ml-1">({stats.totalRatings})</span>
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-gray-600">Duration</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{course.duration}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar & Deadline */}
        {enrollment && (
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900">Your Progress</h3>
                <span className="text-2xl font-bold text-blue-600">{Math.round(enrollment.progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <div
                  className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${enrollment.progress}%` }}
                ></div>
              </div>
            </div>

            {/* Deadline Alert */}
            {deadline && (
              <div className={`p-4 rounded-lg ${isOverdue ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'}`}>
                <div className="flex items-start gap-3">
                  <Clock className={`w-5 h-5 flex-shrink-0 ${isOverdue ? 'text-red-600' : 'text-amber-600'}`} />
                  <div>
                    <p className={`font-semibold ${isOverdue ? 'text-red-900' : 'text-amber-900'}`}>
                      {isOverdue ? 'Overdue' : 'Deadline'}
                    </p>
                    <p className={`text-sm ${isOverdue ? 'text-red-700' : 'text-amber-700'}`}>
                      {deadline.description} - {new Date(deadline.deadline_date).toLocaleDateString()}
                      {daysRemaining && daysRemaining > 0 && ` (${daysRemaining} days remaining)`}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rating Section */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Rate This Course</h3>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onClick={() => handleRating(star)}
                disabled={submittingRating}
                className="transition disabled:opacity-50"
              >
                <Star
                  className={`w-8 h-8 ${star <= userRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                />
              </button>
            ))}
          </div>
          {userRating > 0 && <p className="text-sm text-gray-600 mt-2">You rated this course {userRating} stars</p>}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Modules & Lessons */}
            <div className="bg-white rounded-lg shadow-md p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Course Content</h3>
              <div className="space-y-2">
                {Array.from(modules.entries()).map(([moduleIndex, module]) => (
                  <div key={moduleIndex} className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleModule(moduleIndex)}
                      className="w-full p-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
                    >
                      <h4 className="font-semibold text-gray-900">Module {moduleIndex + 1}</h4>
                      {expandedModules.has(moduleIndex) ? (
                        <ChevronUp className="w-5 h-5 text-gray-600" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-600" />
                      )}
                    </button>

                    {expandedModules.has(moduleIndex) && (
                      <div className="p-4 space-y-2 bg-white">
                        {module.lessons.map(lesson => (
                          <div
                            key={lesson.id}
                            className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                            onClick={() => navigate(`/course/${courseId}/learn?lesson=${lesson.id}`)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">{lesson.title}</p>
                                <p className="text-sm text-gray-600">{lesson.duration_minutes} min</p>
                              </div>
                              {lesson.completed && <Check className="w-5 h-5 text-green-600" />}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Student Notes */}
            <div className="bg-white rounded-lg shadow-md p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">My Notes</h3>

              {/* Add Note */}
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <label className="block text-sm font-medium text-gray-900 mb-2">Add a Note</label>
                <select
                  value={newNoteLessonId || ''}
                  onChange={e => setNewNoteLessonId(e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2 text-sm"
                >
                  <option value="">Select a lesson...</option>
                  {lessons.map(lesson => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.title}
                    </option>
                  ))}
                </select>
                <textarea
                  value={newNoteContent}
                  onChange={e => setNewNoteContent(e.target.value)}
                  placeholder="Write your note here..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                />
                <button
                  onClick={() => newNoteLessonId && handleAddNote(newNoteLessonId)}
                  disabled={addingNote || !newNoteContent.trim() || !newNoteLessonId}
                  className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
                >
                  {addingNote ? 'Adding...' : 'Add Note'}
                </button>
              </div>

              {/* Notes List */}
              {notes.length > 0 ? (
                <div className="space-y-3">
                  {notes.map(note => (
                    <div key={note.id} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <p className="font-medium text-gray-900">{note.lesson_title}</p>
                        <button
                          onClick={() => deleteNote(note.id)}
                          className="text-red-600 hover:text-red-700 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                      <p className="text-gray-700">{note.content}</p>
                      <p className="text-xs text-gray-500 mt-2">{new Date(note.created_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No notes yet. Create one to get started!</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Continue Learning */}
            {enrollment && (
              <button
                onClick={() => navigate(`/course/${courseId}/learn`)}
                className="w-full mb-4 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                Continue Learning
              </button>
            )}

            {/* Course Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h4 className="font-semibold text-gray-900 mb-4">Course Summary</h4>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm text-gray-600">Price</dt>
                  <dd className="font-semibold text-gray-900">${course.price === 0 ? 'Free' : course.price.toFixed(2)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Total Lessons</dt>
                  <dd className="font-semibold text-gray-900">{stats.totalLessons}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Enrolled Students</dt>
                  <dd className="font-semibold text-gray-900">{stats.totalStudents}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Course Started</dt>
                  <dd className="font-semibold text-gray-900">{enrollment ? new Date(enrollment.enrolled_at).toLocaleDateString() : '-'}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
