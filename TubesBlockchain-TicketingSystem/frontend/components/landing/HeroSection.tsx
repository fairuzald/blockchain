'use client';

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
import { useQuery } from '@tanstack/react-query';
import { getApiEvents } from '@/sdk/output/sdk.gen';
import { safeApiCall } from '@/lib/api';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export const HeroSection = () => {
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['hero-featured-events'],
    queryFn: async () => {
      const query: any = {
        limit: '3',
        status: 'ACTIVE',
        isFeatured: 'true',
        sortBy: 'eventStartDateTime',
        sortOrder: 'asc',
      };

      const result = await safeApiCall(
        getApiEvents({ query }),
        { silent: true }
      );

      if (!result?.events) return [];

      return result.events.map((e) => ({
        id: e.id,
        name: e.name,
        description: e.description || 'Join us for this amazing event!',
        image_url: e.images?.[0]?.url || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2670&auto=format&fit=crop',
      }));
    },
  });

  // Fallback if no featured events or loading
  const displayEvents = events.length > 0 ? events : [
     {
        id: 'placeholder',
        name: 'Discover Amazing Events',
        description: 'Find and book tickets for the best events near you via blockchain technology.',
        image_url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2670&auto=format&fit=crop'
     }
  ];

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
          {displayEvents.map((event: any, index: number) => (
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
                      {event.id !== 'placeholder' ? (
                        <Link href={`/events/${event.id}`}>
                          <Button
                            variant="pink"
                            shape="pill"
                            className="px-8 h-12"
                          >
                            <Typography level="lg" weight="bold" className="text-inherit">Get Ticket</Typography>
                          </Button>
                        </Link>
                      ) : (
                         <Button
                            variant="pink"
                            shape="pill"
                            className="px-8 h-12"
                         >
                            <Typography level="lg" weight="bold" className="text-inherit">Get Ticket</Typography>
                         </Button>
                      )}
                      
                      <Link href="/events">
                          <Button
                            variant="ghostWhite"
                            shape="pill"
                            className="px-8 h-12"
                          >
                            <Typography level="lg" weight="medium" className="text-inherit">Learn More</Typography>
                          </Button>
                      </Link>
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
