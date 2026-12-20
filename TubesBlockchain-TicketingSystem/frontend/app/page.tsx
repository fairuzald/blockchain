'use client';

import { Footer } from '@/components/elements/Footer';
import { BlogSection } from '@/components/landing/BlogSection';
import { BrandsSection } from '@/components/landing/BrandsSection';
import { CreateEventBanner } from '@/components/landing/CreateEventBanner';
import { HeroSection } from '@/components/landing/HeroSection';
import { UpcomingEvents } from '@/components/landing/UpcomingEvents';

export default function Home() {
  return (
    <main className="min-h-screen bg-white font-sans w-full overflow-x-hidden">
      <HeroSection />
      <UpcomingEvents />
      <CreateEventBanner />
      <BrandsSection />
      <BlogSection />
      <Footer />
    </main>
  );
}
