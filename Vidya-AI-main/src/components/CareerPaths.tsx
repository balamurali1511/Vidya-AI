import { ArrowRight, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const careerPaths = [
  {
    title: 'Data Analyst',
    description: 'Master data analysis, visualization, and business intelligence',
    steps: [
      'Excel & SQL Fundamentals',
      'Python for Data Analysis',
      'Data Visualization with Tableau',
      'Statistical Analysis',
      'Business Intelligence',
    ],
    duration: '6 months',
    image: 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    title: 'Web Developer',
    description: 'Build modern, responsive websites and web applications',
    steps: [
      'HTML, CSS & JavaScript',
      'React & Frontend Frameworks',
      'Node.js & Backend Development',
      'Database Management',
      'Full Stack Projects',
    ],
    duration: '8 months',
    image: 'https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
  {
    title: 'Digital Marketer',
    description: 'Drive growth through strategic digital marketing campaigns',
    steps: [
      'SEO & Content Marketing',
      'Social Media Marketing',
      'Email Marketing',
      'Google Ads & PPC',
      'Analytics & Optimization',
    ],
    duration: '5 months',
    image: 'https://images.pexels.com/photos/265087/pexels-photo-265087.jpeg?auto=compress&cs=tinysrgb&w=400',
  },
];

export default function CareerPaths() {
  return (
    <section id="careers" className="bg-gradient-to-br from-gray-50 to-blue-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">
          Career Paths
        </h2>
        <p className="text-center text-gray-600 mb-12 text-lg">
          Structured learning paths to launch your dream career
        </p>
        <div className="grid md:grid-cols-3 gap-8">
          {careerPaths.map((path, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition transform hover:-translate-y-2"
            >
              <img
                src={path.image}
                alt={path.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {path.title}
                </h3>
                <p className="text-gray-600 mb-4">
                  {path.description}
                </p>
                <div className="mb-4">
                  <p className="text-sm font-semibold text-blue-600 mb-2">
                    Learning Path ({path.duration}):
                  </p>
                  <ul className="space-y-2">
                    {path.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to="/role-select"
                  className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 font-semibold"
                >
                  Start Path <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
