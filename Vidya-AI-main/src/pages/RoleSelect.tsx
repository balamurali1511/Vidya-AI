import { useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, Briefcase } from 'lucide-react';

export default function RoleSelect() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-2 mb-6">
            <GraduationCap className="w-10 h-10 text-blue-600" />
            <span className="text-3xl font-bold text-gray-900">Vidya AI</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Choose Your Role</h1>
          <p className="text-xl text-gray-600">
            Select how you want to use Vidya AI
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <div
            onClick={() => navigate('/signup?role=student')}
            className="bg-white rounded-2xl shadow-lg p-8 cursor-pointer hover:shadow-2xl transition transform hover:scale-105 group"
          >
            <div className="bg-blue-100 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-200 transition">
              <BookOpen className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Student</h2>
            <p className="text-gray-600 mb-4">
              Learn from world-class instructors and advance your skills
            </p>
            <ul className="space-y-2 text-sm text-gray-600 mb-6">
              <li className="flex items-center gap-2">
                <span className="text-blue-600">✓</span> Access to thousands of courses
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-600">✓</span> AI-powered study companion
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-600">✓</span> Track your progress
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blue-600">✓</span> Get certificates
              </li>
            </ul>
            <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
              Continue as Student
            </button>
          </div>

          <div
            onClick={() => navigate('/signup?role=instructor')}
            className="bg-white rounded-2xl shadow-lg p-8 cursor-pointer hover:shadow-2xl transition transform hover:scale-105 group"
          >
            <div className="bg-green-100 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-200 transition">
              <Briefcase className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Instructor</h2>
            <p className="text-gray-600 mb-4">
              Share your expertise and earn by teaching millions
            </p>
            <ul className="space-y-2 text-sm text-gray-600 mb-6">
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Create and sell courses
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Earn passive income
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Build your brand
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Access analytics
              </li>
            </ul>
            <button className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition">
              Continue as Instructor
            </button>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-blue-600 font-semibold hover:text-blue-700"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
