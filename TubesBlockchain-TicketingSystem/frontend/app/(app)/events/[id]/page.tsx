'use client';

import { TicketScheduleCard } from '@/components/events/TicketScheduleCard';
import { EventCard } from '@/components/landing/EventCard';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { H1, H2, H3, H4, P, Typography } from '@/components/ui/typography';
import { safeApiCall } from '@/lib/api';
import {
  getApiCategories,
  getApiEvents,
  getApiEventsByEventId,
} from '@/sdk/output/sdk.gen';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  MapPin,
  Ticket,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { formatEther } from 'viem';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Fetch categories for mapping names
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const result = await safeApiCall(getApiCategories(), { silent: true });
      return result?.categories || [];
    },
    staleTime: 300000,
  });

  const getCategoryName = (id: string) => {
    if (!id) return 'Uncategorized';
    const cat = categoriesData?.find(c => c.id === id);
    if (cat) return cat.name;
    if (id.startsWith('cat_') || id.length > 20) return 'Loading...';
    return id;
  };

  // Fetch event details
  const {
    data: event,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['event-detail', params.id],
    queryFn: async () => {
      if (!params.id) throw new Error('Event ID is required');

      const eventId = Array.isArray(params.id) ? params.id[0] : params.id;

      const result = await safeApiCall(
        getApiEventsByEventId({ path: { eventId } }),
        { silent: true }
      );

      if (!result) return null;

      const e = result;
      const tiers = e.tiers || [];
      const activeTiers = tiers.filter(t => t.maxCapacity > 0);

      const prices = activeTiers
        .map(t => {
          try {
            return parseFloat(formatEther(BigInt(t.price)));
          } catch {
            return 0;
          }
        })
        .filter(p => !isNaN(p) && p > 0);

      const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
      const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

      const availableTickets = e.analytics?.ticketsAvailable ?? 0;
      const totalCapacity = (e.analytics?.ticketsSold ?? 0) + availableTickets;

      // Handle images: if user has images, use them. Sort by displayOrder.
      let galleryImages =
        e.images
          ?.sort((a, b) => a.displayOrder - b.displayOrder)
          .map(i => i.url) || [];

      // Only add fallback if strictly NO images exist
      if (galleryImages.length === 0) {
        galleryImages = [
          'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
        ];
      }

      const ticketSchedules = [
        {
          id: e.id,
          date: new Date(e.eventStartDateTime),
          venueName: e.venue,
          availableTickets: availableTickets,
          priceFrom: minPrice,
          eventTitle: e.name,
          eventSubtitle: e.categoryId,
        },
      ];

      return {
        id: e.id,
        name: e.name,
        description: e.description || '',
        fullDescription: e.description || 'No description provided.',
        startDate: new Date(e.eventStartDateTime),
        endDate: new Date(e.eventEndDateTime),
        venue: e.venue,
        venueAddress: e.address || e.city,
        city: e.city,
        price: tiers.length > 0 ? `${minPrice.toFixed(4)} ETH` : 'Free',
        priceRange: { min: minPrice, max: maxPrice },
        availableTickets,
        totalCapacity,
        categoryId: e.categoryId,
        tags: [e.categoryId],
        organizer: {
          id: e.organizer.id,
          name: e.organizer.displayName || 'Organizer',
          avatarUrl: '',
          bio: 'Organizer bio not available.',
          eventsHosted: 0,
        },
        imageUrl: galleryImages[0],
        galleryImages,
        ticketSchedules,
      };
    },
  });

  // Fetch similar events
  const { data: relatedEvents = [] } = useQuery({
    queryKey: ['related-events', event?.categoryId],
    enabled: !!event?.categoryId,
    queryFn: async () => {
      const query = {
        limit: '3',
        status: 'ACTIVE' as const,
        categoryId: event?.categoryId,
      };

      const result = await safeApiCall(getApiEvents({ query }), {
        silent: true,
      });

      if (!result?.events) return [];

      return result.events
        .filter(e => e.id !== event?.id)
        .filter(e => new Date(e.eventStartDateTime) > new Date())
        .map(e => {
          const priceDisplay = 'Check Price';
          return {
            id: e.id,
            name: e.name,
            description: e.description || '',
            startDate: new Date(e.eventStartDateTime),
            endDate: new Date(e.eventEndDateTime),
            venue: e.venue,
            city: e.city,
            price: priceDisplay,
            imageUrl:
              e.images?.[0]?.url ||
              'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80',
            organizer: {
              name: 'Organizer',
              avatarUrl: '',
            },
          };
        });
    },
  });

  // Auto-play carousel only if we have multiple images
  useEffect(() => {
    if (!event || !event.galleryImages || event.galleryImages.length <= 1)
      return;

    const interval = setInterval(() => {
      setCurrentImageIndex(prev => (prev + 1) % event.galleryImages.length);
    }, 5000);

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3D37F1]" />
          <Typography color="muted">Loading event details...</Typography>
        </div>
      </div>
    );
  }

  if (error || !event) {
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

  const handleScheduleSelect = () => {
    if (event.startDate <= new Date()) {
      toast.error('This event has already started.');
      return;
    }
    router.push(`/events/${event.id}/reservation`);
  };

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
      priceCurrency: 'ETH',
      availability:
        event.availableTickets > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/SoldOut',
      validFrom: new Date().toISOString(),
    },
  };

  const categoryName = getCategoryName(event.categoryId);
  const showGalleryGrid = event.galleryImages.length > 1;

  return (
    <main className="min-h-screen bg-gray-50/50 font-sans pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Image Section with Carousel */}
      <section className="relative w-full h-[400px] md:h-[500px] overflow-hidden bg-gray-900">
        <div className="relative w-full h-full">
          {event.galleryImages.map((image: string, index: number) => (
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
                unoptimized
              />
            </div>
          ))}
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent" />

        {event.galleryImages.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white p-2 md:p-3 rounded-full transition-all"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white p-2 md:p-3 rounded-full transition-all"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
            </button>
            <div className="absolute bottom-24 md:bottom-32 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {event.galleryImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`h-1.5 md:h-2 rounded-full transition-all ${
                    index === currentImageIndex
                      ? 'w-6 md:w-8 bg-white'
                      : 'w-1.5 md:w-2 bg-white/50 hover:bg-white/75'
                  }`}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}

        <div className="absolute top-6 left-4 md:left-16 z-10">
          <div className="flex items-center gap-2 text-white/80 text-sm overflow-hidden whitespace-nowrap">
            <button
              onClick={() => router.push('/')}
              className="hover:text-white transition-colors"
            >
              Home
            </button>
            <span>/</span>
            <button
              onClick={() => router.push('/events')}
              className="hover:text-white transition-colors"
            >
              Events
            </button>
            <span>/</span>
            <span className="text-white truncate max-w-[150px] md:max-w-[300px]">
              {event.name}
            </span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-12 lg:p-16">
          <div className="container mx-auto">
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge className="bg-white/20 backdrop-blur-md text-white border-white/30 hover:bg-white/30 px-3 py-1">
                {categoryName}
              </Badge>
            </div>
            <H1 className="text-white text-3xl md:text-5xl lg:text-6xl font-bold mb-4 max-w-4xl tracking-tight drop-shadow-lg">
              {event.name}
            </H1>
            <div className="flex flex-col md:flex-row md:items-center gap-4 text-white/90">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-purple-400" />
                <span className="text-base font-medium">
                  {format(event.startDate, 'EEEE, MMMM d, yyyy')}
                </span>
              </div>
              <div className="hidden md:block w-1 h-1 bg-white/50 rounded-full" />
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-pink-400" />
                <span className="text-base font-medium">{event.city}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-12 lg:px-16 py-12 -mt-8 relative z-10">
        <div className="flex flex-col gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Card className="border-none shadow-xl shadow-gray-200 lg:rounded-[2rem] overflow-hidden">
                <CardContent className="p-6 md:p-10">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-1 h-8 bg-purple-600 rounded-full" />
                    <H2 className="text-2xl font-bold text-gray-900">
                      About This Event
                    </H2>
                  </div>
                  <div className="prose prose-lg prose-gray max-w-none text-gray-600 leading-relaxed mb-8">
                    <p>{event.fullDescription}</p>
                  </div>

                  {showGalleryGrid && (
                    <div className="mb-8">
                      <H4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-purple-600" /> Event
                        Gallery
                      </H4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
                        {event.galleryImages
                          .slice(1, 4)
                          .map((img: string, idx: number) => (
                            <div
                              key={idx}
                              className="relative aspect-video rounded-xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => setCurrentImageIndex(idx + 1)}
                            >
                              <Image
                                src={img}
                                alt={`Gallery ${idx}`}
                                fill
                                className="object-cover"
                                unoptimized
                              />
                            </div>
                          ))}
                        {event.galleryImages.length > 4 && (
                          <div
                            className="relative aspect-video rounded-xl overflow-hidden cursor-pointer bg-gray-900 flex items-center justify-center text-white font-bold"
                            onClick={() => setCurrentImageIndex(4)}
                          >
                            <Image
                              src={event.galleryImages[4]}
                              alt="Gallery More"
                              fill
                              className="object-cover opacity-50"
                              unoptimized
                            />
                            <span className="relative z-10">
                              +{event.galleryImages.length - 4} More
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-4 hover:border-purple-200 transition-colors">
                      <div className="flex-shrink-0 p-3 bg-white rounded-xl shadow-sm">
                        <CalendarClock className="w-6 h-6 text-purple-600" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                          Date & Time
                        </span>
                        <span className="text-base font-bold text-gray-900">
                          {format(event.startDate, 'MMM dd, yyyy')}
                        </span>
                        <span className="text-sm text-gray-500">
                          {format(event.startDate, 'hh:mm a')} -{' '}
                          {format(event.endDate, 'hh:mm a')}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-4 hover:border-pink-200 transition-colors">
                      <div className="flex-shrink-0 p-3 bg-white rounded-xl shadow-sm">
                        <MapPin className="w-6 h-6 text-pink-500" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                          Location
                        </span>
                        <span className="text-base font-bold text-gray-900 line-clamp-1">
                          {event.venue}
                        </span>
                        <span className="text-sm text-gray-500 line-clamp-2">
                          {event.venueAddress}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-4 hover:border-blue-200 transition-colors">
                      <div className="flex-shrink-0 p-3 bg-white rounded-xl shadow-sm">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                          Capacity
                        </span>
                        <span className="text-base font-bold text-gray-900">
                          {event.totalCapacity.toLocaleString()} People
                        </span>
                        <span className="text-sm text-green-600 font-medium">
                          {event.availableTickets} Tickets Left
                        </span>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-4 hover:border-green-200 transition-colors">
                      <div className="flex-shrink-0 p-3 bg-white rounded-xl shadow-sm">
                        <Ticket className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                          Category
                        </span>
                        <span className="text-base font-bold text-gray-900">
                          {categoryName}
                        </span>
                        <span className="text-sm text-gray-500">
                          Off-chain Event
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {event.ticketSchedules && event.ticketSchedules.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <H3 className="text-2xl font-bold text-gray-900">
                      Select Tickets
                    </H3>
                  </div>
                  <div className="grid gap-4">
                    {event.ticketSchedules.map(schedule => (
                      <TicketScheduleCard
                        key={schedule.id}
                        schedule={schedule}
                        onSelect={handleScheduleSelect}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-6">
              <Card className="border-none shadow-lg shadow-gray-100 rounded-[2rem] overflow-hidden">
                <CardContent className="p-6">
                  <H3 className="text-lg font-bold text-gray-900 mb-6">
                    Organizer
                  </H3>
                  <div className="flex items-center gap-4 mb-6">
                    <Avatar className="w-16 h-16 border-4 border-gray-50 shadow-sm">
                      <AvatarImage
                        src={event.organizer.avatarUrl}
                        alt={event.organizer.name}
                      />
                      <AvatarFallback className="bg-purple-100 text-purple-700 font-bold text-xl">
                        {event.organizer.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900 leading-tight">
                        {event.organizer.name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        Verified Organizer
                      </p>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 font-semibold uppercase">
                        Events Hosted
                      </p>
                      <p className="text-xl font-bold text-gray-900">
                        {event.organizer.eventsHosted || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg shadow-gray-100 rounded-[2rem] overflow-hidden">
                <div className="h-48 bg-gray-200 relative">
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <MapPin className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <span className="text-gray-500 font-medium">
                        Map View
                      </span>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-900 mt-1 shrink-0" />
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1">
                        {event.venue}
                      </h4>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        {event.venueAddress}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {relatedEvents.length > 0 && (
          <section className="mt-20">
            <div className="flex justify-between items-center mb-10">
              <H2 className="text-3xl font-bold text-gray-900">
                Similar Events
              </H2>
              <Button
                variant="outline"
                className="hidden md:flex"
                onClick={() => router.push('/events')}
              >
                View All
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedEvents.map(relatedEvent => (
                <EventCard key={relatedEvent.id} {...relatedEvent} />
              ))}
            </div>
            <div className="mt-8 md:hidden">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push('/events')}
              >
                View All
              </Button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
