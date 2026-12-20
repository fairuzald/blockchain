"use client";

import { EventCard } from "@/components/landing/EventCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { H1, H3, P, Typography } from '@/components/ui/typography';
import { safeApiCall } from '@/lib/api';
import { getApiEvents } from '@/sdk/output/sdk.gen';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  Calendar,
  Grid3x3,
  MapPin,
  Mic,
  Monitor,
  Music,
  Search,
  SlidersHorizontal,
  Theater,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const CATEGORIES = [
  { id: "all", name: "All", icon: <Grid3x3 className="w-4 h-4" /> },
  { id: "music", name: "Music", icon: <Music className="w-4 h-4" /> },
  { id: "sports", name: "Sports", icon: <Trophy className="w-4 h-4" /> },
  { id: "theater", name: "Theater", icon: <Theater className="w-4 h-4" /> },
  {
    id: "technology",
    name: "Technology",
    icon: <Monitor className="w-4 h-4" />,
  },
  { id: "comedy", name: "Comedy", icon: <Mic className="w-4 h-4" /> },
  { id: "conference", name: "Conference", icon: <Users className="w-4 h-4" /> },
];

export default function EventsPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState("date");

  // Fetch events using React Query
  const {
    data: events = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["events", activeCategory, sortOption],
    queryFn: async () => {
      const result = await safeApiCall(
        getApiEvents({
          query: {
            status: "ACTIVE",
            categoryId: activeCategory !== "all" ? activeCategory : undefined,
            // search parameter will be available after SDK regeneration
            sortBy: sortOption === "date" ? "eventStartDateTime" : "createdAt",
            sortOrder: "asc",
            limit: "100",
          },
        }),
        {
          silent: true,
          errorMessage: "Failed to load events",
        }
      );

      if (!result?.events) return [];

      const now = new Date();

      // Transform backend data to component format
      return result.events
        .filter(event => new Date(event.eventStartDateTime) > now)
        .map(event => {
          let priceDisplay = 'Check Price';
          if (event.minPrice) {
            try {
              const val = formatEther(BigInt(event.minPrice));
              priceDisplay = `${parseFloat(val).toLocaleString('en-US', {
                maximumFractionDigits: 6,
              })} ETH`;
            } catch (e) {
              console.error('Format price error', e);
            }
          }

          return {
            id: event.id,
            name: event.name,
            description: event.description || '',
            startDate: new Date(event.eventStartDateTime),
            endDate: new Date(event.eventEndDateTime),
            venue: event.venue,
            city: event.city,
            price: priceDisplay,
            category: event.categoryId,
            organizer: {
              name: event.organizer.displayName || 'Anonymous',
              avatarUrl: '',
            },
            imageUrl:
              event.images?.[0]?.url ||
              'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80',
            featured: event.isFeatured || false,
          };
        });
    },
    staleTime: 30000,
    gcTime: 300000,
  });

  const featuredEvents = events.filter((e) => e.featured);

  return (
    <>
      {/* HERO SECTION WITH CAROUSEL */}
      <section className="relative pt-8 pb-16 overflow-hidden bg-gray-50/30">
        {/* Background Decoration */}
        <div className="absolute top-0 left-0 w-full h-[600px] bg-linear-to-b from-[#3D37F1]/5 to-transparent -z-10" />
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-[#F5167E]/10 rounded-full blur-[120px] -z-10" />

        <div className="container mx-auto px-4 md:px-16">
          <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
            <div>
              <Typography
                level="sm"
                className="text-[#3D37F1] font-bold uppercase tracking-wider mb-2"
              >
                Discover
              </Typography>
              <H1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
                Featured{" "}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-[#3D37F1] to-[#F5167E]">
                  Events
                </span>
              </H1>
            </div>

            {/* Search Bar - Desktop Position */}
            <div className="hidden md:flex relative w-full max-w-md">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                className="pl-10 h-12 rounded-full border-gray-200 bg-white shadow-lg shadow-purple-900/5 focus:border-[#3D37F1] transition-all"
                placeholder="Search events, venues, or artists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button className="absolute right-1 top-1 h-10 rounded-full px-6 bg-[#3D37F1] hover:bg-[#322DC2]">
                Search
              </Button>
            </div>
          </div>

          {/* Immersive Carousel */}
          {isLoading ? (
            <div className="rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-900/20 mb-16 relative h-[400px] md:h-[500px] bg-gray-200 animate-pulse" />
          ) : featuredEvents.length > 0 ? (
            <div className="rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-900/20 mb-16 relative group">
              <Carousel
                className="w-full"
                opts={{ loop: true, align: "start" }}
              >
                <CarouselContent>
                  {featuredEvents.map((event) => (
                    <CarouselItem key={event.id} className="relative">
                      <div className="relative h-[400px] md:h-[500px] w-full">
                        <Image
                          src={event.imageUrl}
                          alt={event.name}
                          fill
                          className="object-cover"
                          priority
                          unoptimized
                        />
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />

                        {/* Content Overlay */}
                        <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 md:pb-16">
                          <div className="max-w-4xl animate-in slide-in-from-bottom-6 fade-in duration-700">
                            <Badge className="bg-[#F5167E] hover:bg-[#D10F68] border-0 mb-4 font-bold px-3 py-1">
                              FEATURED
                            </Badge>
                            <H1 className="text-3xl md:text-5xl lg:text-6xl font-black text-white mb-4 leading-tight drop-shadow-lg">
                              {event.name}
                            </H1>
                            <div className="flex flex-wrap items-center gap-4 md:gap-8 text-white/90 font-medium mb-8">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-[#F5167E]" />
                                <Typography
                                  level="sm"
                                  className="text-white md:text-lg"
                                >
                                  {format(event.startDate, "MMMM d, yyyy")}
                                </Typography>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin className="w-5 h-5 text-[#3D37F1]" />
                                <Typography
                                  level="sm"
                                  className="text-white md:text-lg"
                                >
                                  {event.venue}, {event.city}
                                </Typography>
                              </div>
                              <div className="flex items-center gap-2">
                                <Ticket className="w-5 h-5 text-[#F5167E]" />
                                <Typography
                                  level="sm"
                                  className="text-white md:text-lg"
                                >
                                  Starts from {event.price}
                                </Typography>
                              </div>
                            </div>
                            <div className="flex gap-4">
                              <Link href={`/events/${event.id}`}>
                                <Button className="h-12 md:h-14 px-8 rounded-full bg-white text-[#3D37F1] hover:bg-gray-100 font-bold text-base md:text-lg shadow-xl hover:scale-105 transition-transform">
                                  Get Tickets
                                </Button>
                              </Link>
                              <Button
                                variant="outline"
                                className="h-12 md:h-14 px-8 rounded-full border-white/30 text-white hover:bg-white/10 font-bold text-base md:text-lg backdrop-blur-sm"
                              >
                                View Details
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="left-4 bg-white/10 hover:bg-white/20 text-white border-0 backdrop-blur-sm h-12 w-12 hidden md:flex" />
                <CarouselNext className="right-4 bg-white/10 hover:bg-white/20 text-white border-0 backdrop-blur-sm h-12 w-12 hidden md:flex" />
              </Carousel>
            </div>
          ) : null}

          {/* Mobile Search Bar */}
          <div className="flex md:hidden relative w-full mb-8">
            <Input
              className="pl-4 h-12 rounded-full border-gray-200 bg-white shadow-lg focus:border-[#3D37F1]"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button className="absolute right-1 top-1 h-10 w-10 p-0 rounded-full bg-[#3D37F1]">
              <Search className="w-4 h-4" />
            </Button>
          </div>

          {/* Categories & Filter Bar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 sticky top-20 z-20 py-4 transition-all">
            {/* Categories Scrollable */}
            <div className="w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar [-ms-overflow-style:none] [scrollbar-width:none]">
              <div className="flex gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-300 border ${
                      activeCategory === cat.id
                        ? "bg-[#3D37F1] text-white border-[#3D37F1] shadow-lg shadow-purple-500/20"
                        : "bg-white text-gray-500 border-gray-200 hover:border-[#3D37F1] hover:text-[#3D37F1]"
                    }`}
                  >
                    {cat.icon}
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort/Filter Controls */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative z-50">
                <Select value={sortOption} onValueChange={setSortOption}>
                  <SelectTrigger className="w-full md:w-[180px] rounded-full border-gray-200 bg-white h-11">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Date: Upcoming</SelectItem>
                    <SelectItem value="price_low">
                      Price: Low to High
                    </SelectItem>
                    <SelectItem value="price_high">
                      Price: High to Low
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="outline"
                className="h-11 w-11 p-0 rounded-full border-gray-200 bg-white hover:border-[#3D37F1] hover:text-[#3D37F1]"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg animate-pulse"
                >
                  <div className="h-48 bg-gray-200" />
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div className="text-center py-20 bg-red-50 rounded-3xl">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
                <Calendar className="w-8 h-8 text-red-500" />
              </div>
              <H3 className="text-red-900 font-bold">Failed to load events</H3>
              <P className="text-red-600 mb-4">
                {error instanceof Error ? error.message : "An error occurred"}
              </P>
              <Button onClick={() => refetch()}>Retry</Button>
            </div>
          )}

          {/* Events Grid */}
          {!isLoading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  id={event.id}
                  name={event.name}
                  description={event.description}
                  startDate={event.startDate}
                  endDate={event.endDate}
                  venue={event.venue}
                  city={event.city}
                  price={event.price}
                  imageUrl={event.imageUrl}
                  organizer={event.organizer}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && events.length === 0 && (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <H3 className="text-gray-900 font-bold" align={"center"}>
                No events found
              </H3>
              <P className="text-gray-500" align={"center"}>
                Try adjusting your search or filters.
              </P>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
