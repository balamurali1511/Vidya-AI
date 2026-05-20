import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronLeft, ChevronRight, Check, Play, AlertCircle, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStudyBuddy } from '../contexts/StudyBuddyContext';
import { supabase } from '../lib/supabase';
import { isYoutubeUrl, getYoutubeEmbedUrl } from '../utils/videoHelper';

interface Lesson {
  id: string;
  title: string;
  description: string;
  video_url: string;
  duration_minutes: number;
  order_index: number;
  completed?: boolean;
}

interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  instructor_name: string;
}

interface Enrollment {
  progress: number;
}

export default function CourseLearning() {
  const { courseId } = useParams<{ courseId: string }>();
  const { profile, signOut } = useAuth();
  const { setStudentContext, setIsOpen } = useStudyBuddy();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [markingComplete, setMarkingComplete] = useState(false);

  const loadData = useCallback(async () => {
    try {
      if (!courseId || !profile?.id) return;

      // Load course with instructor
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select(`
          id,
          title,
          description,
          duration,
          profiles (
            full_name
          )
        `)
        .eq('id', courseId)
        .eq('is_published', true)
        .single();

      if (courseError) throw new Error('Course not found');

      setCourse({
        id: courseData.id,
        title: courseData.title,
        description: courseData.description,
        duration: courseData.duration,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        instructor_name: (courseData.profiles as any)?.full_name || 'Unknown',
      });

      // Load lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', courseId)
        .order('order_index');

      if (lessonsError) throw lessonsError;

      // Load lesson completion status
      const { data: progressData } = await supabase
        .from('lesson_progress')
        .select('lesson_id, is_completed')
        .eq('student_id', profile.id)
        .in('lesson_id', lessonsData?.map(l => l.id) || []);

      const completedMap = new Map(
        progressData?.map(p => [p.lesson_id, p.is_completed]) || []
      );

      const formattedLessons = lessonsData?.map(l => ({
        ...l,
        completed: completedMap.get(l.id) || false,
      })) || [];

      setLessons(formattedLessons);
      if (formattedLessons.length > 0) {
        setCurrentLessonId(formattedLessons[0].id);
      }

      // Load enrollment
      const { data: enrollmentData, error: enrollError } = await supabase
        .from('enrollments')
        .select('progress')
        .eq('student_id', profile.id)
        .eq('course_id', courseId)
        .single();

      if (enrollError && enrollError.code !== 'PGRST116') throw enrollError;
      setEnrollment(enrollmentData || { progress: 0 });

      setError(null);
    } catch (err) {
      console.error('Error loading course:', err);
      setError('Failed to load course. Make sure you are enrolled.');
    } finally {
      setLoading(false);
    }
  }, [courseId, profile?.id]);

  useEffect(() => {
    if (courseId && profile?.id) {
      loadData();
    }
  }, [courseId, profile?.id, loadData]);

  // Update Study Buddy context when course/lesson changes
  useEffect(() => {
    if (courseId && currentLessonId && lessons.length > 0) {
      const lesson = lessons.find(l => l.id === currentLessonId);
      const progress = enrollment?.progress || 0;
      setStudentContext({
        currentCourseId: courseId,
        currentLessonId,
        progress,
        timeSpentMinutes: lesson?.duration_minutes || 0,
      });
    }
  }, [courseId, currentLessonId, lessons, enrollment?.progress, setStudentContext]);

  const handleMarkComplete = async () => {
    if (!currentLessonId || !profile?.id || !courseId) return;

    setMarkingComplete(true);
    try {
      const currentLesson = lessons.find(l => l.id === currentLessonId);
      if (!currentLesson) return;

      // Upsert lesson progress
      const { error } = await supabase
        .from('lesson_progress')
        .upsert({
          lesson_id: currentLessonId,
          student_id: profile.id,
          is_completed: true,
          time_spent_minutes: currentLesson.duration_minutes,
        });

      if (error) throw error;

      // Update local state
      setLessons(lessons.map(l =>
        l.id === currentLessonId ? { ...l, completed: true } : l
      ));

      // Calculate new progress
      const completedLessons = lessons.filter(l =>
        l.id === currentLessonId || l.completed
      ).length;
      const newProgress = Math.round((completedLessons / lessons.length) * 100);

      // Update enrollment progress
      const { error: updateError } = await supabase
        .from('enrollments')
        .update({ progress: newProgress, completed_at: newProgress === 100 ? new Date().toISOString() : null })
        .eq('student_id', profile.id)
        .eq('course_id', courseId);

      if (updateError) throw updateError;

      if (enrollment) {
        setEnrollment({ ...enrollment, progress: newProgress });
      }
    } catch (err) {
      console.error('Error marking complete:', err);
    } finally {
      setMarkingComplete(false);
    }
  };

  const currentLesson = lessons.find(l => l.id === currentLessonId);
  const currentLessonIndex = lessons.findIndex(l => l.id === currentLessonId);
  const completedCount = lessons.filter(l => l.completed).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Course Not Found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/student-dashboard')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <nav className="bg-black text-white border-b border-gray-800">
        <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/student-dashboard')}
            className="flex items-center gap-2 hover:text-blue-400 transition"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline text-sm">Back to Courses</span>
          </button>
          <h1 className="text-lg font-bold truncate flex-1 mx-4">{course?.title}</h1>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 hover:bg-gray-800 rounded"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className="hidden sm:block text-sm text-gray-400 hover:text-white transition"
          >
            Sign Out
          </button>
        </div>
      </nav>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {currentLesson ? (
            <>
              {/* Video Player */}
              <div className="bg-black flex-1 flex items-center justify-center overflow-hidden">
                {currentLesson.video_url ? (
                  isYoutubeUrl(currentLesson.video_url) ? (
                    <iframe
                      key={currentLesson.id}
                      width="100%"
                      height="100%"
                      src={getYoutubeEmbedUrl(currentLesson.video_url) || ''}
                      title={currentLesson.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  ) : (
                    <video
                      key={currentLesson.id}
                      controls
                      className="w-full h-full"
                      src={currentLesson.video_url}
                    >
                      Your browser does not support the video tag.
                    </video>
                  )
                ) : (
                  <div className="text-center">
                    <Play className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-500">No video available for this lesson</p>
                  </div>
                )}
              </div>

              {/* Lesson Info & Controls */}
              <div className="bg-gray-800 border-t border-gray-700 p-6">
                <div className="max-w-4xl mx-auto">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-white mb-2">
                        {currentLessonIndex + 1}. {currentLesson.title}
                      </h2>
                      {currentLesson.description && (
                        <p className="text-gray-300 mb-4">{currentLesson.description}</p>
                      )}
                      {currentLesson.duration_minutes > 0 && (
                        <p className="text-sm text-gray-400">
                          Duration: {currentLesson.duration_minutes} minutes
                        </p>
                      )}
                    </div>
                    {currentLesson.completed && (
                      <div className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg ml-4">
                        <Check className="w-5 h-5" />
                        <span>Completed</span>
                      </div>
                    )}
                  </div>

                  {!currentLesson.completed && (
                    <button
                      onClick={handleMarkComplete}
                      disabled={markingComplete}
                      className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                      {markingComplete ? (
                        <Loader className="w-5 h-5 animate-spin" />
                      ) : (
                        <Check className="w-5 h-5" />
                      )}
                      Mark as Complete
                    </button>
                  )}

                  {/* Study Buddy Quick Access */}
                  <button
                    onClick={() => setIsOpen(true)}
                    className="ml-4 flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition font-medium"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zm-11-1a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
                    </svg>
                    Ask Study Buddy
                  </button>

                  {/* Navigation */}
                  <div className="flex gap-4 mt-6">
                    <button
                      onClick={() => {
                        if (currentLessonIndex > 0) {
                          setCurrentLessonId(lessons[currentLessonIndex - 1].id);
                        }
                      }}
                      disabled={currentLessonIndex === 0}
                      className="flex items-center gap-2 bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                      Previous Lesson
                    </button>
                    <button
                      onClick={() => {
                        if (currentLessonIndex < lessons.length - 1) {
                          setCurrentLessonId(lessons[currentLessonIndex + 1].id);
                        }
                      }}
                      disabled={currentLessonIndex === lessons.length - 1}
                      className="flex items-center gap-2 bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
                    >
                      Next Lesson
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-400">No lessons available</p>
            </div>
          )}
        </div>

        {/* Sidebar - Lessons List */}
        <div
          className={`${
            sidebarOpen ? 'translate-x-0' : 'translate-x-full'
          } lg:translate-x-0 fixed lg:relative w-80 h-full bg-gray-800 border-l border-gray-700 overflow-y-auto transition-transform duration-300 z-10`}
        >
          <div className="p-6">
            <h3 className="text-lg font-bold text-white mb-2">Course Progress</h3>
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-300">
                  {completedCount} of {lessons.length} lessons
                </span>
                <span className="text-sm font-bold text-blue-400">
                  {enrollment?.progress || 0}%
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                {/* Dynamic width styling is necessary for progress visualization */}
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${enrollment?.progress || 0}%` }}
                ></div>
              </div>
            </div>

            <h3 className="text-lg font-bold text-white mb-4">Lessons</h3>
            <div className="space-y-2">
              {lessons.map((lesson, index) => (
                <button
                  key={lesson.id}
                  onClick={() => setCurrentLessonId(lesson.id)}
                  className={`w-full text-left p-4 rounded-lg transition ${
                    currentLessonId === lesson.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-100 hover:bg-gray-600'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {lesson.completed ? (
                        <div className="flex items-center justify-center w-5 h-5 bg-green-500 rounded-full">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      ) : (
                        <div className="flex items-center justify-center w-5 h-5 bg-gray-600 rounded-full text-xs font-bold">
                          {index + 1}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{lesson.title}</p>
                      {lesson.duration_minutes > 0 && (
                        <p className="text-xs text-gray-300 mt-1">
                          {lesson.duration_minutes} min
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
