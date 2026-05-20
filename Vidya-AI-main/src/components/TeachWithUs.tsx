import { DollarSign, Users, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TeachWithUs() {
  const benefits = [
    { icon: DollarSign, label: 'Avg. Earnings', value: '$5,000+/mo' },
    { icon: Users, label: 'Active Instructors', value: '2,500+' },
    { icon: Trophy, label: 'Top Rated', value: '95% Satisfaction' },
  ];

  return (
    <section className="bg-gradient-to-br from-blue-600 to-indigo-700 py-16 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <img
              src="https://images.pexels.com/photos/3184638/pexels-photo-3184638.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Teach with us"
              className="rounded-2xl shadow-2xl"
            />
          </div>
          <div>
            <h2 className="text-4xl font-bold mb-4">
              Teach With Us
            </h2>
            <p className="text-blue-100 mb-8 text-lg">
              Join our community of expert instructors and share your knowledge with thousands of eager learners worldwide.
            </p>
            <div className="grid grid-cols-3 gap-4 mb-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="text-center">
                  <benefit.icon className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-2xl font-bold mb-1">{benefit.value}</p>
                  <p className="text-sm text-blue-100">{benefit.label}</p>
                </div>
              ))}
            </div>
            <ul className="space-y-3 mb-8 text-blue-50">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-white rounded-full"></span>
                Create and sell courses on your own terms
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-white rounded-full"></span>
                Reach a global audience of motivated students
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-white rounded-full"></span>
                Get support from our instructor success team
              </li>
            </ul>
            <Link
              to="/role-select"
              className="inline-block bg-white text-blue-600 px-8 py-4 rounded-lg hover:bg-blue-50 transition shadow-lg hover:shadow-xl font-semibold"
            >
              Become an Instructor
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
