import { Navbar } from '@/components/elements/Navbar';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import { H1, Lead, Typography } from '@/components/ui/typography';
import Autoplay from 'embla-carousel-autoplay';
import Image from 'next/image';
import { SearchBox } from './SearchBox';

// Mock data simulating backend schema for featured events
const FEATURED_EVENTS = [
  {
    id: '1',
    name: 'SBS MTV The Kpop Show Ticket Package',
    description:
      'Look no further! Our SBS The Show tickets are the simplest way for you to experience a live Kpop recording.',
    image_url:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2670&auto=format&fit=crop',
  },
  {
    id: '2',
    name: 'Neon Nights Music Festival 2026',
    description:
      'Experience the lights, the music, and the energy of the future.',
    image_url:
      'https://images.unsplash.com/photo-1470229722913-7ea2d986566d?q=80&w=2670&auto=format&fit=crop',
  },
  {
    id: '3',
    name: 'Global Blockchain Summit',
    description: 'Connect with the leaders of the decentralized world.',
    image_url:
      'https://images.unsplash.com/photo-1544531586-fde5298cdd40?q=80&w=2670&auto=format&fit=crop',
  },
];

export const HeroSection = () => {
  return (
    <section className="relative w-full bg-linear-to-br from-[#ED4690] to-[#5522CC] rounded-b-[40px] md:rounded-b-none">
      {/* Reusable Navbar - Transparent Variant for Overlay */}
      <Navbar variant="transparent" />

      {/* Carousel */}
      <Carousel
        opts={{ loop: true }}
        plugins={[Autoplay({ delay: 5000 })]}
        className="w-full"
      >
        <CarouselContent>
          {FEATURED_EVENTS.map((event, index) => (
            <CarouselItem key={event.id}>
              <div className="relative w-full min-h-[720px] flex items-center">
                {/* Background Image Overlay for current slide */}
                <div className="absolute inset-0">
                  <Image
                    src={event.image_url}
                    alt={event.name}
                    fill
                    className="object-cover mix-blend-overlay opacity-30"
                    priority={index === 0}
                  />
                </div>

                <div className="relative z-10 container mx-auto flex flex-col justify-center items-center md:items-start px-4 md:px-16 h-full pb-20 pt-20">
                  <div className="md:w-1/2 ">
                    <H1 className="text-5xl md:text-7xl leading-tight mb-6 drop-shadow-lg font-sans text-white">
                      {event.name}
                    </H1>
                    <Lead className="mb-8 max-w-lg opacity-90 drop-shadow-md font-sans text-white">
                      {event.description}
                    </Lead>

                    <div className="flex flex-col sm:flex-row gap-4">
                      <Button
                        variant="pink"
                        shape="pill"
                        className="px-8 h-12"
                      >
                        <Typography level="lg" weight="bold" className="text-inherit">Get Ticket</Typography>
                      </Button>
                      <Button
                        variant="ghostWhite"
                        shape="pill"
                        className="px-8 h-12"
                      >
                        <Typography level="lg" weight="medium" className="text-inherit">Learn More</Typography>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Overlapping Search Box Container */}
      <div className="absolute -bottom-16 left-0 w-full px-4 transform translate-y-0">
        <SearchBox />
      </div>
    </section>
  );
};
