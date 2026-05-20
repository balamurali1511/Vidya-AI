import { useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Stats from '../components/Stats';
import Categories from '../components/Categories';
import FeaturedCourses from '../components/FeaturedCourses';
import CareerPaths from '../components/CareerPaths';
import AIAssistant from '../components/AIAssistant';
import TeachWithUs from '../components/TeachWithUs';
import Testimonials from '../components/Testimonials';
import Pricing from '../components/Pricing';
import Footer from '../components/Footer';

export default function Landing() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Stats />
      <Categories
        onCategorySelect={setSelectedCategory}
        selectedCategory={selectedCategory}
      />
      <FeaturedCourses selectedCategory={selectedCategory} />
      <CareerPaths />
      <AIAssistant />
      <TeachWithUs />
      <Testimonials />
      <Pricing />
      <Footer />
    </div>
  );
}
