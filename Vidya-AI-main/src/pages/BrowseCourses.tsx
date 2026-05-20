import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, Star, Search, Filter, LogOut, Loader, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  rating: number;
  price: number;
  duration: string;
  category_id: string;
  instructor_id: string;
  instructor_name: string;
  category_name: string;
}

interface Category {
  id: string;
  name: string;
}

interface CourseData {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  rating: number;
  price: number;
  duration: string;
  category_id: string;
  instructor_id: string;
  profiles: Array<{
    full_name: string;
  }>;
  categories: Array<{
    name: string;
  }>;
}

export default function BrowseCourses() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const loadData = useCallback(async () => {
    try {
      if (!profile?.id) return;
      
      // Load categories
      const { data: catData, error: catError } = await supabase
        .from('categories')
        .select('*');

      if (catError) throw catError;
      setCategories(catData || []);

      // Load all published courses
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select(`
          id,
          title,
          description,
          thumbnail_url,
          rating,
          price,
          duration,
          category_id,
          instructor_id,
          profiles (
            full_name
          ),
          categories (
            name
          )
        `)
        .eq('is_published', true);

      if (courseError) throw courseError;

      const formattedCourses = courseData?.map((c: CourseData) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        thumbnail_url: c.thumbnail_url,
        rating: c.rating || 0,
        price: c.price || 0,
        duration: c.duration || '0h',
        category_id: c.category_id,
        instructor_id: c.instructor_id,
        instructor_name: c.profiles?.[0]?.full_name || 'Unknown',
        category_name: c.categories?.[0]?.name || 'Other'
      })) || [];

      setCourses(formattedCourses);

      // Load enrolled courses
      const { data: enrollmentData } = await supabase
        .from('enrollments')
        .select('course_id')
        .eq('student_id', profile.id);

      const enrolled = new Set(enrollmentData?.map(e => e.course_id) || []);
      setEnrolledCourseIds(enrolled);
      
      setError(null);
    } catch (err) {
      console.error('Error loading courses:', err);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
      
      setEnrolledCourseIds(new Set([...enrolledCourseIds, courseId]));
    } catch (err) {
      console.error('Error enrolling:', err);
      setError('Failed to enroll in course');
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || course.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
              <button
                onClick={() => navigate('/student-dashboard')}
                className="text-gray-700 hover:text-blue-600 transition"
              >
                My Courses
              </button>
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Explore Courses</h1>
          <p className="text-gray-600">Find and enroll in courses created by expert instructors</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="md:col-span-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  title="Filter by category"
                  value={selectedCategory || ''}
                  onChange={(e) => setSelectedCategory(e.target.value || null)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredCourses.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-md">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Courses Found</h3>
                <p className="text-gray-600">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-4 gap-6">
                {filteredCourses.map(course => (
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
                      <div className="mb-2">
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                          {course.category_name}
                        </span>
                      </div>
                      <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 h-14">{course.title}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.instructor_name}</p>
                      
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-semibold">{course.rating || 'New'}</span>
                        </div>
                        <span className="text-sm text-gray-600">{course.duration}</span>
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xl font-bold text-gray-900">
                          {course.price > 0 ? `$${course.price}` : 'Free'}
                        </span>
                      </div>

                      <button
                        onClick={() => enrolledCourseIds.has(course.id) ? navigate(`/course/${course.id}`) : handleEnroll(course.id)}
                        className={`w-full px-4 py-2 rounded-lg transition text-sm font-semibold ${
                          enrolledCourseIds.has(course.id)
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {enrolledCourseIds.has(course.id) ? 'Continue' : 'Enroll Now'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
