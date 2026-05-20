import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, Award, TrendingUp, LogOut, Clock, Star, AlertCircle, Loader } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  progress: number;
  instructor_name: string;
  thumbnail_url: string;
  rating: number;
  duration: string;
}

interface AvailableCourse {
  id: string;
  title: string;
  description: string;
  instructor_id: string;
  instructor_name: string;
  thumbnail_url: string;
  rating: number;
  price: number;
  duration: string;
}

export default function StudentDashboard() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [availableCourses, setAvailableCourses] = useState<AvailableCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalLearningTime, setTotalLearningTime] = useState(0);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  useEffect(() => {
    console.log('🧑‍🎓 StudentDashboard useEffect - profile:', profile);
    
    const loadData = async () => {
      try {
        console.log('🧑‍🎓 Starting loadData with profile.id:', profile?.id);
        setLoading(true);
        
        if (!profile?.id) {
          console.log('🧑‍🎓 No profile.id, skipping data load');
          setLoading(false);
          return;
        }

        // Use allSettled instead of all to ensure we wait for all even if some fail
        const results = await Promise.allSettled([
          loadEnrolledCourses(),
          loadAvailableCourses(),
          loadLearningTime(),
        ]);
        
        console.log('🧑‍🎓 All data loaded with results:', results.map(r => r.status));
      } catch (err) {
        console.error('❌ Error in loadData:', err);
        setError(`Error loading dashboard: ${(err as any).message || err}`);
      } finally {
        console.log('🧑‍🎓 Setting loading to false');
        setLoading(false);
      }
    };
    
    loadData();
    
    // Set up real-time subscription
    if (profile?.id) {
      const subscription = supabase
        .channel(`student-${profile.id}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'enrollments',
          filter: `student_id=eq.${profile.id}`
        }, () => {
          console.log('🧑‍🎓 Realtime enrollment change for', profile.id);
          loadEnrolledCourses();
          loadLearningTime();
        })
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [profile?.id]);

  const loadEnrolledCourses = async (): Promise<void> => {
    console.log('📚 loadEnrolledCourses start for student:', profile?.id);
    try {
      if (!profile?.id) {
        console.log('📚 No profile.id in loadEnrolledCourses');
        return;
      }
      
      console.log('📚 Fetching enrollments for student:', profile.id);
      const { data: enrollments, error: enrollError } = await supabase
        .from('enrollments')
        .select(`
          course_id,
          progress,
          courses (
            id,
            title,
            description,
            thumbnail_url,
            rating,
            duration,
            instructor_id,
            profiles (
              full_name
            )
          )
        `)
        .eq('student_id', profile.id);

      console.log('📚 Enrollments query result:', enrollments?.length || 0, 'error?', enrollError);
      if (enrollError) throw enrollError;

      const courses = enrollments?.map((enrollment: any) => ({
        id: enrollment.courses.id,
        title: enrollment.courses.title,
        description: enrollment.courses.description,
        progress: enrollment.progress || 0,
        instructor_name: enrollment.courses.profiles?.full_name || 'Unknown',
        thumbnail_url: enrollment.courses.thumbnail_url,
        rating: enrollment.courses.rating || 0,
        duration: enrollment.courses.duration || '0h',
      })) || [];

      console.log('📚 Processed enrolled courses:', courses.length);
      setEnrolledCourses(courses);
      setError(null);
    } catch (err) {
      console.error('❌ loadEnrolledCourses error:', err);
      setError(`Failed to load enrolled courses: ${(err as any).message || err}`);
    }
  };

  const loadAvailableCourses = async () => {
    console.log('🎓 loadAvailableCourses start for student:', profile?.id);
    try {
      if (!profile?.id) {
        console.log('🎓 No profile.id in loadAvailableCourses');
        return;
      }
      
      console.log('🎓 Fetching available courses...');
      // Get all published courses
      const { data: courses, error } = await supabase
        .from('courses')
        .select(`
          id,
          title,
          description,
          thumbnail_url,
          rating,
          price,
          duration,
          instructor_id,
          profiles (
            full_name
          )
        `)
        .eq('is_published', true);

      console.log('🎓 Courses query result:', courses?.length || 0, 'error?', error);
      if (error) throw error;

      // Get enrolled course IDs to filter them out
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('course_id')
        .eq('student_id', profile.id);

      const enrolledIds = new Set(enrollments?.map((e: any) => e.course_id) || []);

      // Filter out already enrolled courses
      const available = courses?.filter(c => !enrolledIds.has(c.id)).map(c => ({
        id: c.id,
        title: c.title,
        description: c.description,
        instructor_id: c.instructor_id,
        instructor_name: c.profiles?.full_name || 'Unknown',
        thumbnail_url: c.thumbnail_url,
        rating: c.rating || 0,
        price: c.price || 0,
        duration: c.duration || '0h',
      })) || [];

      console.log('🎓 Available courses:', available.length);
      setAvailableCourses(available.slice(0, 4)); // Show top 4
    } catch (err) {
      console.error('❌ loadAvailableCourses error:', err);
      setError(`Failed to load available courses: ${(err as any).message || err}`);
    }
  };

  const loadLearningTime = async () => {
    console.log('⏱️ loadLearningTime start for student:', profile?.id);
    try {
      if (!profile?.id) {
        console.log('⏱️ No profile.id in loadLearningTime');
        return;
      }
      
      console.log('⏱️ Fetching learning time...');
      const { data, error } = await supabase
        .from('lesson_progress')
        .select('time_spent_minutes')
        .eq('student_id', profile.id);

      if (error) throw error;
      
      const total = data?.reduce((sum, lp) => sum + (lp.time_spent_minutes || 0), 0) || 0;
      const hours = Math.round(total / 60);
      console.log('⏱️ Learning time:', hours, 'hours');
      setTotalLearningTime(hours);
    } catch (err) {
      console.error('❌ loadLearningTime error:', err);
    }
  };

  const handleEnroll = async (courseId: string) => {
    try {
      if (!profile?.id) return;
      
      const { error } = await supabase
        .from('enrollments')
        .insert({
          student_id: profile.id,
          course_id: courseId,
          progress: 0
        });

      if (error) throw error;
      
      // Reload courses
      loadEnrolledCourses();
      loadAvailableCourses();
    } catch (err) {
      console.error('Error enrolling in course:', err);
      setError('Failed to enroll in course');
    }
  };

  const completedCourses = enrolledCourses.filter(c => c.progress === 100).length;
  const inProgressCourses = enrolledCourses.filter(c => c.progress > 0 && c.progress < 100).length;

  // Debug log current state
  console.log('🧑‍🎓 StudentDashboard render - profile:', profile, 'loading:', loading, 'enrolled:', enrolledCourses.length, 'available:', availableCourses.length, 'error:', error);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Debug Overlay */}
      <div className="fixed top-0 right-0 bg-black text-white text-xs p-2 m-2 rounded z-50 max-w-xs font-mono">
        <div>loading: {String(loading)}</div>
        <div>profile: {profile?.id ? 'yes' : 'no'}</div>
        <div>enrolled: {enrolledCourses.length}</div>
        <div>available: {availableCourses.length}</div>
        <div>error: {error ? 'yes' : 'no'}</div>
      </div>

      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">Vidya AI</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-700">Welcome, {profile?.full_name}!</span>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2 text-red-700">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <BookOpen className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{enrolledCourses.length}</h3>
                <p className="text-gray-600">Enrolled Courses</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <Award className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{completedCourses}</h3>
                <p className="text-gray-600">Completed</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <TrendingUp className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{inProgressCourses}</h3>
                <p className="text-gray-600">In Progress</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <Clock className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{totalLearningTime}h</h3>
                <p className="text-gray-600">Learning Time</p>
              </div>
            </div>

            {enrolledCourses.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Continue Learning</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {enrolledCourses.map((course) => (
                    <div key={course.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition">
                      <div className="flex">
                        <div className="w-40 h-40 bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                          {course.thumbnail_url ? (
                            <img
                              src={course.thumbnail_url}
                              alt={course.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <BookOpen className="w-12 h-12 text-white" />
                          )}
                        </div>
                        <div className="p-6 flex-1">
                          <h3 className="font-bold text-lg text-gray-900 mb-2">{course.title}</h3>
                          <p className="text-sm text-gray-600 mb-3">by {course.instructor_name}</p>
                          <div className="mb-3">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-sm text-gray-600">Progress</span>
                              <span className="text-sm font-semibold text-blue-600">{Math.round(course.progress)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                // eslint-disable-next-line
                                style={{ width: `${course.progress}%` }}
                              ></div>
                            </div>
                          </div>
                          <button
                            onClick={() => navigate(`/course/${course.id}`)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                          >
                            Continue Learning
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {availableCourses.length > 0 && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">Courses Available</h2>
                  <button
                    onClick={() => navigate('/browse-courses')}
                    className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
                  >
                    View All →
                  </button>
                </div>
                <div className="grid md:grid-cols-4 gap-6">
                  {availableCourses.map((course) => (
                    <div
                      key={course.id}
                      className="bg-white rounded-xl shadow-md hover:shadow-xl transition overflow-hidden"
                    >
                      <div className="w-full h-40 bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                        {course.thumbnail_url ? (
                          <img
                            src={course.thumbnail_url}
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <BookOpen className="w-12 h-12 text-white" />
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{course.title}</h3>
                        <p className="text-sm text-gray-600 mb-3">{course.instructor_name}</p>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-semibold">{course.rating || 'New'}</span>
                          </div>
                          <span className="text-sm text-gray-600">{course.duration}</span>
                        </div>
                        <button
                          onClick={() => handleEnroll(course.id)}
                          className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                        >
                          Enroll Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {enrolledCourses.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl shadow-md">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Courses Yet</h3>
                <p className="text-gray-600 mb-6">Start your learning journey by exploring available courses</p>
                <button
                  onClick={() => navigate('/browse-courses')}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  Browse Courses
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
