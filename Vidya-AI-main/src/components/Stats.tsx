import { Users, BookOpen, TrendingUp } from 'lucide-react';

export default function Stats() {
  const stats = [
    { icon: Users, label: 'Total Students', value: '50,000+' },
    { icon: BookOpen, label: 'Courses Available', value: '1,200+' },
    { icon: TrendingUp, label: 'Success Rate', value: '95%' },
  ];

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center p-8 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 hover:shadow-lg transition transform hover:-translate-y-1"
            >
              <stat.icon className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-4xl font-bold text-gray-900 mb-2">{stat.value}</h3>
              <p className="text-gray-600 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
