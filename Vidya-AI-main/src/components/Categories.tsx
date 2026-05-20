import { Palette, Megaphone, Briefcase, Code, User, BarChart } from 'lucide-react';
import { useState } from 'react';

const categories = [
  { name: 'Arts', icon: Palette, slug: 'arts' },
  { name: 'Marketing', icon: Megaphone, slug: 'marketing' },
  { name: 'Business', icon: Briefcase, slug: 'business' },
  { name: 'Technology', icon: Code, slug: 'technology' },
  { name: 'Personal Development', icon: User, slug: 'personal-development' },
  { name: 'Data Science', icon: BarChart, slug: 'data-science' },
];

interface CategoriesProps {
  onCategorySelect: (slug: string | null) => void;
  selectedCategory: string | null;
}

export default function Categories({ onCategorySelect, selectedCategory }: CategoriesProps) {
  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">
          Browse by Category
        </h2>
        <p className="text-center text-gray-600 mb-12 text-lg">
          Explore courses across diverse fields and find your passion
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <button
              key={category.slug}
              onClick={() => onCategorySelect(selectedCategory === category.slug ? null : category.slug)}
              className={`p-6 rounded-xl transition transform hover:-translate-y-1 hover:shadow-xl ${
                selectedCategory === category.slug
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-900 hover:bg-blue-50'
              }`}
            >
              <category.icon className={`w-10 h-10 mx-auto mb-3 ${
                selectedCategory === category.slug ? 'text-white' : 'text-blue-600'
              }`} />
              <h3 className="font-semibold text-center text-sm">{category.name}</h3>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
