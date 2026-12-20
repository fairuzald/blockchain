'use client';

import { TicketScheduleCard } from '@/components/events/TicketScheduleCard';
import { EventCard } from '@/components/landing/EventCard';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { H1, H2, H3, H4, P, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Ticket,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Mock data - In production, this would come from an API
const ALL_EVENTS = [
  {
    id: 1,
    name: 'Wonder Girls 2010 Wonder Girls World Tour San Francisco',
    description:
      "We'll get you directly seated and inside for you to enjoy the show. Don't miss this incredible K-Pop experience.",
    fullDescription:
      "Join us for an unforgettable evening with Wonder Girls as they bring their world-famous tour to San Francisco! This spectacular concert will feature all their greatest hits, stunning choreography, and an amazing light show. The Wonder Girls have captivated audiences worldwide with their incredible talent and energy. This is your chance to experience the magic live! The show will include special guest appearances and exclusive performances you won't want to miss.",
    startDate: new Date('2026-04-14T19:00:00'),
    endDate: new Date('2026-04-14T22:00:00'),
    venue: 'The Warfield',
    venueAddress: '982 Market St, San Francisco, CA 94102',
    city: 'San Francisco, CA',
    price: '$150',
    priceRange: { min: 150, max: 350 },
    availableTickets: 245,
    totalCapacity: 2000,
    category: 'Music',
    tags: ['K-Pop', 'Concert', 'Live Music', 'Dance'],
    organizer: {
      name: 'JYP Entertainment',
      avatarUrl:
        'https://upload.wikimedia.org/wikipedia/commons/7/7d/JYP_Entertainment_Logo.svg',
      bio: 'Leading entertainment company specializing in K-Pop music and artist management.',
      eventsHosted: 127,
    },
    imageUrl:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
    galleryImages: [
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1459749411177-d4a428c3e8cb?q=80&w=1000&auto=format&fit=crop',
    ],
    ticketSchedules: [
      {
        id: 'schedule-1',
        date: new Date('2026-04-14T19:00:00'),
        venueName: 'The Warfield',
        availableTickets: 120,
        priceFrom: 150,
        eventTitle: 'Wonder Girls',
        eventSubtitle: 'World Tour - Opening Night',
      },
      {
        id: 'schedule-2',
        date: new Date('2026-04-15T20:00:00'),
        venueName: 'The Warfield',
        availableTickets: 85,
        priceFrom: 150,
        eventTitle: 'Wonder Girls',
        eventSubtitle: 'World Tour - Second Night',
      },
      {
        id: 'schedule-3',
        date: new Date('2026-04-16T19:00:00'),
        venueName: 'The Warfield',
        availableTickets: 40,
        priceFrom: 175,
        eventTitle: 'Wonder Girls',
        eventSubtitle: 'World Tour - Final Night (Premium)',
      },
    ],
  },
  {
    id: 2,
    name: 'JYJ 2011 JYJ Worldwide Concert Barcelona',
    description:
      'Directly seated and inside for you to enjoy the show. A night of spectacular performance.',
    fullDescription:
      'Experience an incredible night of music with JYJ in the beautiful city of Barcelona. This concert will showcase their incredible vocal talents and stage presence.',
    startDate: new Date('2026-08-20T20:00:00'),
    endDate: new Date('2026-08-20T23:00:00'),
    venue: 'Poble Espanyol',
    venueAddress: 'Av. Francesc Ferrer i Guàrdia, 13, Barcelona, Spain',
    city: 'Barcelona, Spain',
    price: '€200',
    priceRange: { min: 200, max: 400 },
    availableTickets: 180,
    totalCapacity: 1500,
    category: 'Music',
    tags: ['K-Pop', 'Concert', 'International'],
    organizer: {
      name: 'C-JeS Entertainment',
      avatarUrl: '',
      bio: 'Premier entertainment company for international concerts.',
      eventsHosted: 89,
    },
    imageUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1000&auto=format&fit=crop',
    galleryImages: [
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1000&auto=format&fit=crop',
    ],
    ticketSchedules: [
      {
        id: 'schedule-1',
        date: new Date('2026-08-20T20:00:00'),
        venueName: 'Poble Espanyol',
        availableTickets: 180,
        priceFrom: 200,
        eventTitle: 'JYJ',
        eventSubtitle: 'Worldwide Concert',
      },
    ],
  },
  {
    id: 3,
    name: "2011 Super Junior SM Town Live '10 World Tour New York City",
    description:
      'Directly seated and inside for you to enjoy the show. The ultimate SM Town experience.',
    fullDescription:
      'The legendary SM Town tour comes to Madison Square Garden! Experience the biggest K-Pop acts all in one incredible show.',
    startDate: new Date('2026-09-18T18:30:00'),
    endDate: new Date('2026-09-18T21:30:00'),
    venue: 'Madison Square Garden',
    venueAddress: '4 Pennsylvania Plaza, New York, NY 10001',
    city: 'New York City, USA',
    price: '$300',
    priceRange: { min: 300, max: 600 },
    availableTickets: 420,
    totalCapacity: 20000,
    category: 'Music',
    tags: ['K-Pop', 'Concert', 'SM Town', 'Super Junior'],
    organizer: {
      name: 'SM Entertainment',
      avatarUrl: '',
      bio: 'One of the largest entertainment companies in South Korea.',
      eventsHosted: 234,
    },
    imageUrl:
      'https://images.unsplash.com/photo-1459749411177-d4a428c3e8cb?q=80&w=1000&auto=format&fit=crop',
    galleryImages: [
      'https://images.unsplash.com/photo-1459749411177-d4a428c3e8cb?q=80&w=1000&auto=format&fit=crop',
    ],
    ticketSchedules: [
      {
        id: 'schedule-1',
        date: new Date('2026-09-18T18:30:00'),
        venueName: 'Madison Square Garden',
        availableTickets: 420,
        priceFrom: 300,
        eventTitle: 'Super Junior',
        eventSubtitle: "SM Town Live '10 World Tour",
      },
      {
        id: 'schedule-2',
        date: new Date('2026-09-19T18:30:00'),
        venueName: 'Madison Square Garden',
        availableTickets: 250,
        priceFrom: 300,
        eventTitle: 'Super Junior',
        eventSubtitle: "SM Town Live '10 World Tour - Day 2",
      },
    ],
  },
];

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [isFavorited, setIsFavorited] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSchedule, setSelectedSchedule] = useState<string | null>(null);

  // Find event by ID
  const event = ALL_EVENTS.find(e => e.id === Number(params.id));

  // Auto-play carousel
  useEffect(() => {
    if (!event || !event.galleryImages || event.galleryImages.length <= 1)
      return;

    const interval = setInterval(() => {
      setCurrentImageIndex(prev => (prev + 1) % event.galleryImages.length);
    }, 5000); // Change image every 5 seconds

    return () => clearInterval(interval);
  }, [event]);

  const nextImage = () => {
    if (!event) return;
    setCurrentImageIndex(prev => (prev + 1) % event.galleryImages.length);
  };

  const prevImage = () => {
    if (!event) return;
    setCurrentImageIndex(
      prev =>
        (prev - 1 + event.galleryImages.length) % event.galleryImages.length
    );
  };

  if (!event) {
    return (
      <main className="min-h-screen bg-white font-sans">
        <div className="container mx-auto px-4 py-20 text-center">
          <H1 className="mb-4">Event Not Found</H1>
          <P color="muted" className="mb-8">
            The event you&apos;re looking for doesn&apos;t exist or has been
            removed.
          </P>
          <Button variant="purple" onClick={() => router.push('/events')}>
            Back to Events
          </Button>
        </div>
      </main>
    );
  }

  // Related events (same category, excluding current)
  const relatedEvents = ALL_EVENTS.filter(
    e => e.category === event.category && e.id !== event.id
  ).slice(0, 3);

  const handleScheduleSelect = (scheduleId: string) => {
    // Redirect to reservation page with schedule ID
    router.push(`/events/${event.id}/reservation?schedule=${scheduleId}`);
  };

  // JSON-LD structured data for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    description: event.fullDescription,
    startDate: event.startDate.toISOString(),
    endDate: event.endDate.toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.venue,
      address: {
        '@type': 'PostalAddress',
        streetAddress: event.venueAddress,
        addressLocality: event.city,
      },
    },
    image: event.imageUrl,
    organizer: {
      '@type': 'Organization',
      name: event.organizer.name,
    },
    offers: {
      '@type': 'Offer',
      url: typeof window !== 'undefined' ? window.location.href : '',
      price: event.priceRange.min.toString(),
      priceCurrency: 'USD',
      availability: event.availableTickets > 0 ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      validFrom: new Date().toISOString(),
    },
  };

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Image Section with Carousel */}
      <section className="relative w-full h-[500px] overflow-hidden">
        {/* Carousel Images */}
        <div className="relative w-full h-full">
          {event.galleryImages.map((image, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <Image
                src={image}
                alt={`${event.name} - Image ${index + 1}`}
                fill
                className="object-cover"
                priority={index === 0}
              />
            </div>
          ))}
        </div>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

        {/* Carousel Navigation */}
        {event.galleryImages.length > 1 && (
          <>
            {/* Previous Button */}
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white p-3 rounded-full transition-all"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Next Button */}
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white p-3 rounded-full transition-all"
              aria-label="Next image"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Carousel Indicators */}
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {event.galleryImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentImageIndex
                      ? 'w-8 bg-white'
                      : 'w-2 bg-white/50 hover:bg-white/75'
                  }`}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}

        {/* Breadcrumb */}
        <div className="absolute top-8 left-4 md:left-16 z-10">
          <div className="flex items-center gap-2 text-white/80">
            <button
              onClick={() => router.push('/')}
              className="hover:text-white transition-colors"
            >
              <Typography level="sm" className="text-inherit">Home</Typography>
            </button>
            <Typography level="sm" className="text-inherit">/</Typography>
            <button
              onClick={() => router.push('/events')}
              className="hover:text-white transition-colors"
            >
              <Typography level="sm" className="text-inherit">Events</Typography>
            </button>
            <Typography level="sm" className="text-inherit">/</Typography>
            <Typography level="sm" className="text-white">{event.name.slice(0, 30)}...</Typography>
          </div>
        </div>

        {/* Event Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-16">
          <div className="container mx-auto">
            <div className="flex flex-wrap gap-2 mb-4">
              {event.tags.map(tag => (
                <Badge
                  key={tag}
                  className="bg-white/20 backdrop-blur-md text-white border-white/30"
                >
                  {tag}
                </Badge>
              ))}
            </div>
            <H1 className="text-white text-3xl md:text-5xl mb-4 max-w-4xl">
              {event.name}
            </H1>
            <div className="flex flex-wrap items-center gap-6 text-white">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5" />
                <Typography level="base">
                  {format(event.startDate, 'EEEE, MMMM d, yyyy')}
                </Typography>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                <Typography level="base">{event.city}</Typography>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 md:px-16 py-8">
        <div className="flex flex-col gap-6">
          {/* Top Section: About + Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content: About */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  <H2 color="primary" className="mb-4">
                    About This Event
                  </H2>
                  <P className="text-gray-700 leading-relaxed mb-6">
                    {event.fullDescription}
                  </P>

                  <Separator className="my-4" />

                  {/* Event Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <CalendarClock className="w-6 h-6 text-[#3D37F1]" />
                      </div>
                      <div>
                        <Typography level="sm" color="muted" className="mb-1">
                          Date & Time
                        </Typography>
                        <Typography
                          level="base"
                          weight="medium"
                          color="primary"
                        >
                          {format(event.startDate, 'EEEE, MMMM d, yyyy')}
                        </Typography>
                        <Typography level="sm" color="muted">
                          {format(event.startDate, 'h:mm a')} -{' '}
                          {format(event.endDate, 'h:mm a')}
                        </Typography>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-pink-50 rounded-lg">
                        <MapPin className="w-6 h-6 text-[#F5167E]" />
                      </div>
                      <div>
                        <Typography level="sm" color="muted" className="mb-1">
                          Location
                        </Typography>
                        <Typography
                          level="base"
                          weight="medium"
                          color="primary"
                        >
                          {event.venue}
                        </Typography>
                        <Typography level="sm" color="muted">
                          {event.venueAddress}
                        </Typography>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <Typography level="sm" color="muted" className="mb-1">
                          Capacity
                        </Typography>
                        <Typography
                          level="base"
                          weight="medium"
                          color="primary"
                        >
                          {event.totalCapacity.toLocaleString()} attendees
                        </Typography>
                        <Typography level="sm" color="muted">
                          {event.availableTickets} tickets remaining
                        </Typography>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-green-50 rounded-lg">
                        <Ticket className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <Typography level="sm" color="muted" className="mb-1">
                          Category
                        </Typography>
                        <Typography
                          level="base"
                          weight="medium"
                          color="primary"
                        >
                          {event.category}
                        </Typography>
                        <Typography level="sm" color="muted">
                          Live Event
                        </Typography>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar: Organizer & Venue Map */}
            <div className="space-y-4">
              {/* Organizer Info */}
              <Card>
                <CardContent className="p-4">
                  <H3 color="primary" className="mb-3 text-lg">
                    Event Organizer
                  </H3>
                  <div className="flex flex-col items-center text-center">
                    <Avatar className="w-16 h-16 border-2 border-gray-200 mb-2">
                      <AvatarImage
                        src={event.organizer.avatarUrl}
                        alt={event.organizer.name}
                      />
                      <AvatarFallback className="text-xl">
                        {event.organizer.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <Typography
                      level="xl"
                      weight="bold"
                      color="primary"
                      className="mb-1"
                    >
                      {event.organizer.name}
                    </Typography>
                    <P color="muted" className="mb-3">
                      {event.organizer.bio}
                    </P>
                    <div className="bg-gray-50 rounded-lg p-3 w-full">
                      <Typography level="lg" weight="bold" color="primary">
                        {event.organizer.eventsHosted}
                      </Typography>
                      <Typography level="xs" color="muted">
                        Events Hosted
                      </Typography>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Venue Location */}
              <Card>
                <CardContent className="p-4">
                  <H3 color="primary" className="mb-3 text-lg">
                    Venue Location
                  </H3>
                  <div className="bg-gray-100 rounded-xl h-[160px] flex items-center justify-center mb-2">
                    <div className="text-center">
                      <MapPin className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                      <Typography level="xs" color="muted">
                        Map Integration Coming Soon
                      </Typography>
                    </div>
                  </div>
                  <Typography
                    level="sm"
                    weight="medium"
                    color="primary"
                    className="text-center"
                  >
                    {event.venue}
                  </Typography>
                  <Typography level="xs" color="muted" className="text-center">
                    {event.venueAddress}
                  </Typography>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Ticket Schedules Section */}
          {event.ticketSchedules && event.ticketSchedules.length > 0 && (
            <div className="flex flex-col gap-12 mt-8">
              {/* Section Header */}
              <div className="flex flex-col items-center gap-1">
                <H4 className="text-[#222222] text-2xl leading-[29px] text-center">
                  Choose Date And Time
                </H4>
                <Typography
                  level="sm"
                  className="text-[#6A6A6A] leading-[17px] text-center"
                >
                  All Available Tickets Are here.
                </Typography>
              </div>

              {/* Ticket Schedule Grid */}
              <div className="flex flex-col gap-6">
                {event.ticketSchedules.map((schedule, index) => (
                  <div
                    key={schedule.id}
                    className={`transition-all ${
                      selectedSchedule === schedule.id
                        ? 'ring-2 ring-[#3337BF] rounded-xl'
                        : ''
                    }`}
                  >
                    <TicketScheduleCard
                      schedule={schedule}
                      onSelect={handleScheduleSelect}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Related Events */}
        {relatedEvents.length > 0 && (
          <section className="mt-16">
            <div className="flex justify-between items-center mb-8">
              <H2 color="primary">Similar Events</H2>
              <Button
                variant="purpleOutline"
                onClick={() => router.push('/events')}
              >
                View All Events
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedEvents.map(relatedEvent => (
                <EventCard key={relatedEvent.id} {...relatedEvent} />
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
