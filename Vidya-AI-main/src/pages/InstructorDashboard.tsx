import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, Users, DollarSign, LogOut, Plus, Edit, Trash2, Eye, AlertCircle, Loader } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  price: number;
  rating: number;
  is_published: boolean;
  created_at: string;
}

interface CourseStats {
  courseId: string;
  studentCount: number;
  totalEarnings: number;
}

export default function InstructorDashboard() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseStats, setCourseStats] = useState<Record<string, CourseStats>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  useEffect(() => {
    if (profile?.id) {
      loadCourses();
      loadStats();
      
      // Set up real-time subscription
      const subscription = supabase
        .channel(`instructor-${profile.id}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'courses',
          filter: `instructor_id=eq.${profile.id}`
        }, () => {
          loadCourses();
          loadStats();
        })
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [profile?.id]);

  const loadCourses = async () => {
    try {
      if (!profile?.id) return;
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('instructor_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCourses(data || []);
      setError(null);
    } catch (err) {
      console.error('Error loading courses:', err);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      if (!profile?.id) return;
      const { data: enrollments, error } = await supabase
        .from('enrollments')
        .select(`
          course_id,
          student_id
        `)
        .in('course_id', courses.map(c => c.id));

      if (error) throw error;

      const stats: Record<string, CourseStats> = {};
      enrollments?.forEach(enrollment => {
        if (!stats[enrollment.course_id]) {
          stats[enrollment.course_id] = {
            courseId: enrollment.course_id,
            studentCount: 0,
            totalEarnings: 0
          };
        }
        stats[enrollment.course_id].studentCount++;
      });

      courses.forEach(course => {
        if (!stats[course.id]) {
          stats[course.id] = {
            courseId: course.id,
            studentCount: 0,
            totalEarnings: 0
          };
        }
        stats[course.id].totalEarnings = stats[course.id].studentCount * (course.price || 0);
      });

      setCourseStats(stats);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    
    try {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;
      setCourses(courses.filter(c => c.id !== courseId));
    } catch (err) {
      console.error('Error deleting course:', err);
      setError('Failed to delete course');
    }
  };

  const myCourses = courses;
  const totalStudents = Object.values(courseStats).reduce((sum, stat) => sum + stat.studentCount, 0);
  const totalRevenue = Object.values(courseStats).reduce((sum, stat) => sum + stat.totalEarnings, 0);

  return (
    <div className="min-h-screen bg-gray-50">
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

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Instructor Dashboard</h1>
          <p className="text-gray-600">Manage your courses and track your success</p>
        </div>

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
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{myCourses.length}</h3>
                <p className="text-gray-600">Total Courses</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{totalStudents.toLocaleString()}</h3>
                <p className="text-gray-600">Total Students</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <DollarSign className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">${totalRevenue.toLocaleString()}</h3>
                <p className="text-gray-600">Total Earnings</p>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <DollarSign className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">
                  ${(totalRevenue / 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </h3>
                <p className="text-gray-600">Avg. Monthly</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
                <button
                  onClick={() => navigate('/instructor/create-course')}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  <Plus className="w-5 h-5" />
                  Create New Course
                </button>
              </div>

              {myCourses.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No courses yet. Create your first course to get started!</p>
                  <button
                    onClick={() => navigate('/instructor/create-course')}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Create Course
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myCourses.map((course) => {
                    const stats = courseStats[course.id] || { studentCount: 0, totalEarnings: 0 };
                    return (
                      <div
                        key={course.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-32 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                            {course.thumbnail_url ? (
                              <img
                                src={course.thumbnail_url}
                                alt={course.title}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <BookOpen className="w-12 h-12 text-white" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h3 className="font-bold text-lg text-gray-900 mb-1">{course.title}</h3>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <span className="flex items-center gap-1">
                                    <Users className="w-4 h-4" />
                                    {stats.studentCount} students
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <DollarSign className="w-4 h-4" />
                                    ${stats.totalEarnings.toLocaleString()}
                                  </span>
                                  <span>⭐ {course.rating || 'Unrated'}</span>
                                </div>
                              </div>
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${
                                  course.is_published
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-yellow-100 text-yellow-700'
                                }`}
                              >
                                {course.is_published ? 'Published' : 'Draft'}
                              </span>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => navigate(`/instructor/course/${course.id}/lessons`)}
                                className="flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 transition text-sm"
                              >
                                <BookOpen className="w-4 h-4" />
                                Lessons
                              </button>
                              <button
                                onClick={() => navigate(`/instructor/edit-course/${course.id}`)}
                                className="flex items-center gap-1 bg-gray-100 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-200 transition text-sm"
                              >
                                <Edit className="w-4 h-4" />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteCourse(course.id)}
                                className="flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-lg hover:bg-red-200 transition text-sm"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
