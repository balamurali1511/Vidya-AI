import { Clock, Star, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const allCourses = [
  {
    id: 1,
    title: 'Complete Web Development Bootcamp',
    instructor: 'Sarah Johnson',
    duration: '40h',
    rating: 4.8,
    price: 49.99,
    category: 'technology',
    image: 'https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    id: 2,
    title: 'Digital Marketing Mastery',
    instructor: 'Mike Chen',
    duration: '25h',
    rating: 4.7,
    price: 39.99,
    category: 'marketing',
    image: 'https://images.pexels.com/photos/265087/pexels-photo-265087.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    id: 3,
    title: 'Data Science & Machine Learning',
    instructor: 'Dr. Emily Roberts',
    duration: '60h',
    rating: 4.9,
    price: 79.99,
    category: 'data-science',
    image: 'https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    id: 4,
    title: 'Business Strategy & Leadership',
    instructor: 'James Williams',
    duration: '30h',
    rating: 4.6,
    price: 59.99,
    category: 'business',
    image: 'https://images.pexels.com/photos/3184431/pexels-photo-3184431.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    id: 5,
    title: 'Graphic Design Fundamentals',
    instructor: 'Lisa Anderson',
    duration: '35h',
    rating: 4.8,
    price: 44.99,
    category: 'arts',
    image: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    id: 6,
    title: 'Public Speaking & Communication',
    instructor: 'David Brown',
    duration: '20h',
    rating: 4.7,
    price: 34.99,
    category: 'personal-development',
    image: 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    id: 7,
    title: 'Python Programming Complete Guide',
    instructor: 'Alex Kumar',
    duration: '45h',
    rating: 4.9,
    price: 54.99,
    category: 'technology',
    image: 'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    id: 8,
    title: 'Financial Analysis & Modeling',
    instructor: 'Rachel Green',
    duration: '38h',
    rating: 4.8,
    price: 64.99,
    category: 'business',
    image: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
];

interface FeaturedCoursesProps {
  selectedCategory: string | null;
}

export default function FeaturedCourses({ selectedCategory }: FeaturedCoursesProps) {
  const filteredCourses = selectedCategory
    ? allCourses.filter(course => course.category === selectedCategory)
    : allCourses;

  return (
    <section id="courses" className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">
          {selectedCategory ? 'Filtered Courses' : 'Featured Courses'}
        </h2>
        <p className="text-center text-gray-600 mb-12 text-lg">
          {selectedCategory
            ? `Showing ${filteredCourses.length} courses`
            : 'Handpicked courses to accelerate your learning journey'}
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-xl shadow-md hover:shadow-2xl transition transform hover:-translate-y-2 overflow-hidden"
            >
              <img
                src={course.image}
                alt={course.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
                  {course.title}
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <User className="w-4 h-4" />
                  <span>{course.instructor}</span>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{course.rating}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-blue-600">
                    ${course.price}
                  </span>
                  <Link
                    to="/role-select"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                  >
                    Enroll
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
