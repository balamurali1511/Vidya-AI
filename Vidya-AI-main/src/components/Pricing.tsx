import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';

const plans = [
  {
    name: 'Free',
    price: 0,
    period: 'Forever',
    features: [
      'Access to 10 free courses',
      'Basic AI assistant features',
      'Community forum access',
      'Mobile app access',
    ],
    notIncluded: [
      'Premium courses',
      'Certificates',
      'Priority support',
    ],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    price: 29,
    period: 'per month',
    features: [
      'Unlimited course access',
      'Full AI assistant features',
      'Downloadable resources',
      'Certificates of completion',
      'Priority email support',
      'Career guidance',
    ],
    notIncluded: [],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Lifetime',
    price: 499,
    period: 'one-time payment',
    features: [
      'Everything in Pro',
      'Lifetime access to all courses',
      'All future courses included',
      'One-on-one mentoring sessions',
      'Exclusive masterclasses',
      'VIP community access',
    ],
    notIncluded: [],
    cta: 'Get Lifetime Access',
    popular: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">
          Simple, Transparent Pricing
        </h2>
        <p className="text-center text-gray-600 mb-12 text-lg">
          Choose the plan that fits your learning goals
        </p>
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`rounded-xl p-8 ${
                plan.popular
                  ? 'bg-blue-600 text-white shadow-2xl transform scale-105'
                  : 'bg-white border-2 border-gray-200'
              }`}
            >
              {plan.popular && (
                <div className="bg-yellow-400 text-blue-900 text-xs font-bold px-3 py-1 rounded-full inline-block mb-4">
                  MOST POPULAR
                </div>
              )}
              <h3 className={`text-2xl font-bold mb-2 ${plan.popular ? 'text-white' : 'text-gray-900'}`}>
                {plan.name}
              </h3>
              <div className="mb-6">
                <span className={`text-5xl font-bold ${plan.popular ? 'text-white' : 'text-gray-900'}`}>
                  ${plan.price}
                </span>
                <span className={`text-sm ml-2 ${plan.popular ? 'text-blue-100' : 'text-gray-600'}`}>
                  {plan.period}
                </span>
              </div>
              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                      plan.popular ? 'text-white' : 'text-green-500'
                    }`} />
                    <span className={`text-sm ${plan.popular ? 'text-blue-50' : 'text-gray-700'}`}>
                      {feature}
                    </span>
                  </li>
                ))}
                {plan.notIncluded.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3 opacity-50">
                    <Check className="w-5 h-5 flex-shrink-0 mt-0.5 text-gray-400" />
                    <span className="text-sm text-gray-400 line-through">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                to="/role-select"
                className={`w-full block text-center px-6 py-4 rounded-lg font-semibold transition ${
                  plan.popular
                    ? 'bg-white text-blue-600 hover:bg-blue-50'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
