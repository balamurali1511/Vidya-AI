import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { GraduationCap, ArrowLeft, Upload, AlertCircle, Loader, BookOpen, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface Category {
  id: string;
  name: string;
}

export default function EditCourse() {
  const { courseId } = useParams<{ courseId: string }>();
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [lessonCount, setLessonCount] = useState(0);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    price: '0',
    duration: '0',
    thumbnailUrl: '',
    isPublished: false,
  });

  const loadCourseAndCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Load categories
      const { data: categoryData, error: catError } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (catError) throw catError;
      setCategories(categoryData || []);

      // Load course data
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();

      if (courseError) throw courseError;
      if (!courseData) throw new Error('Course not found');

      // Verify the current user is the instructor
      if (courseData.instructor_id !== profile?.id) {
        throw new Error('You do not have permission to edit this course');
      }

      // Load lesson count
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('lessons')
        .select('id', { count: 'exact' })
        .eq('course_id', courseId);

      if (lessonsError) console.error('Error loading lessons:', lessonsError);
      setLessonCount(lessonsData?.length || 0);

      setFormData({
        title: courseData.title,
        description: courseData.description,
        categoryId: courseData.category_id,
        price: courseData.price?.toString() || '0',
        duration: courseData.duration || '0',
        thumbnailUrl: courseData.thumbnail_url || '',
        isPublished: courseData.is_published || false,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load course';
      setError(message);
      console.error('Error loading course:', err);
    } finally {
      setLoading(false);
    }
  }, [courseId, profile?.id]);

  useEffect(() => {
    if (courseId) {
      loadCourseAndCategories();
    }
  }, [courseId, loadCourseAndCategories]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({
      ...prev,
      [name]: val
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSaving(true);

    try {
      if (!profile?.id || !courseId) {
        throw new Error('User not authenticated');
      }

      if (!formData.title.trim()) {
        throw new Error('Course title is required');
      }

      if (!formData.categoryId) {
        throw new Error('Please select a category');
      }

      // Validate: cannot publish without lessons
      if (formData.isPublished && lessonCount === 0) {
        throw new Error('You must add at least one lesson before publishing the course');
      }

      const { error } = await supabase
        .from('courses')
        .update({
          title: formData.title.trim(),
          description: formData.description.trim(),
          category_id: formData.categoryId,
          price: parseFloat(formData.price) || 0,
          duration: formData.duration || '0h',
          thumbnail_url: formData.thumbnailUrl.trim() || '',
          is_published: formData.isPublished,
        })
        .eq('id', courseId)
        .eq('instructor_id', profile.id);

      if (error) throw error;

      setSuccess(true);

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/instructor-dashboard');
      }, 2000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update course';
      setError(message);
      console.error('Error updating course:', err);
    } finally {
      setSaving(false);
    }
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

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">Vidya AI</span>
            </div>
            <button
              onClick={handleSignOut}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/instructor-dashboard')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-xl shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Course</h1>
          <p className="text-gray-600 mb-8">
            Update your course details below. Changes will be saved immediately.
          </p>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2 text-red-700">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <div>{error}</div>
            </div>
          )}

          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2 text-green-700">
              <div>✓ Course updated successfully! Redirecting...</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Course Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Advanced React & TypeScript"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <p className="mt-1 text-sm text-gray-500">
                Make it clear and descriptive so students know what to expect.
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="What will students learn? What are the requirements? Include course goals and outcomes."
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <p className="mt-1 text-sm text-gray-500">
                A detailed description helps students understand if this course is right for them.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  title="Select course category"
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price ($)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Set to 0 for free courses.
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estimated Duration
                </label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g., 40h, 12 weeks"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Estimated time to complete the course.
                </p>
              </div>

              {/* Thumbnail URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thumbnail URL
                </label>
                <input
                  type="url"
                  name="thumbnailUrl"
                  value={formData.thumbnailUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="mt-1 text-sm text-gray-500 flex items-center gap-1">
                  <Upload className="w-4 h-4" />
                  Paste image URL from any image hosting service.
                </p>
              </div>
            </div>

            {/* Preview */}
            {formData.thumbnailUrl && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Thumbnail Preview
                </label>
                <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-300">
                  <img
                    src={formData.thumbnailUrl}
                    alt="Course thumbnail"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              </div>
            )}

            {/* Course Content Section */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-1">Course Content</h4>
                  <p className="text-sm text-gray-700 mb-3">
                    Your course currently has <span className="font-semibold text-amber-700">{lessonCount} lesson{lessonCount !== 1 ? 's' : ''}</span>.
                  </p>
                  {lessonCount === 0 ? (
                    <p className="text-sm text-amber-700 mb-3">
                      You must add at least one lesson before you can publish this course.
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => navigate(`/instructor/course/${courseId}/lessons`)}
                    className="text-sm font-medium text-amber-700 hover:text-amber-800 underline"
                  >
                    {lessonCount === 0 ? 'Add Lessons Now' : 'Manage Lessons'}
                  </button>
                </div>
              </div>
            </div>

            {/* Publish Toggle */}
            <div className={`rounded-lg p-4 border ${
              lessonCount === 0 
                ? 'bg-gray-50 border-gray-200' 
                : 'bg-blue-50 border-blue-200'
            }`}>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={formData.isPublished}
                  onChange={handleChange}
                  disabled={lessonCount === 0}
                  className="w-5 h-5 text-blue-600 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">Publish Course</span>
                    {lessonCount === 0 && (
                      <Lock className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {lessonCount === 0 
                      ? 'Add lessons to your course before publishing'
                      : 'Published courses are visible to students. Unpublished courses remain draft-only.'
                    }
                  </p>
                </div>
              </label>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate('/instructor-dashboard')}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {saving && <Loader className="w-5 h-5 animate-spin" />}
                {saving ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
