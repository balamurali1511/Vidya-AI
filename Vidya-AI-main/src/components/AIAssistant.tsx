import { Brain, FileText, HelpCircle, CheckSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: FileText,
    title: 'Smart Summarization',
    description: 'Get instant summaries of complex topics and lengthy materials',
  },
  {
    icon: HelpCircle,
    title: 'Instant Doubt Solving',
    description: 'Ask questions anytime and get AI-powered explanations',
  },
  {
    icon: CheckSquare,
    title: 'Quiz Generation',
    description: 'Practice with AI-generated quizzes tailored to your learning',
  },
  {
    icon: Brain,
    title: 'Personalized Learning',
    description: 'Adaptive learning paths based on your progress and goals',
  },
];

export default function AIAssistant() {
  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Your Personal AI Study Companion
            </h2>
            <p className="text-gray-600 mb-8 text-lg">
              Experience the future of learning with our AI-powered assistant that adapts to your unique learning style.
            </p>
            <div className="space-y-6 mb-8">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <feature.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{feature.title}</h3>
                    <p className="text-gray-600 text-sm">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              to="/role-select"
              className="inline-block bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl font-semibold"
            >
              Try AI Assistant
            </Link>
          </div>
          <div className="relative">
            <img
              src="https://images.pexels.com/photos/8438918/pexels-photo-8438918.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="AI Assistant"
              className="rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
