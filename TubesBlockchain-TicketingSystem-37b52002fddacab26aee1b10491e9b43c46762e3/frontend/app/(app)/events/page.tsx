'use client';

import { EventCard } from '@/components/landing/EventCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { H1, H3, P, Typography } from '@/components/ui/typography';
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
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

// Mock data
const ALL_EVENTS = [
  {
    id: 1,
    name: 'Wonder Girls 2010 Wonder Girls World Tour San Francisco',
    description:
      "We'll get you directly seated and inside for you to enjoy the show. Don't miss this incredible K-Pop experience.",
    startDate: new Date('2026-04-14T19:00:00'),
    endDate: new Date('2026-04-14T22:00:00'),
    venue: 'The Warfield',
    city: 'San Francisco, CA',
    price: '$150',
    category: 'Music',
    organizer: {
      name: 'JYP Entertainment',
      avatarUrl: 'https://github.com/shadcn.png',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
    featured: true,
  },
  {
    id: 2,
    name: 'JYJ 2011 JYJ Worldwide Concert Barcelona',
    description:
      'Directly seated and inside for you to enjoy the show. A night of spectacular performance.',
    startDate: new Date('2026-08-20T20:00:00'),
    endDate: new Date('2026-08-20T23:00:00'),
    venue: 'Poble Espanyol',
    city: 'Barcelona, Spain',
    price: '€200',
    category: 'Music',
    organizer: {
      name: 'C-JeS Entertainment',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1000&auto=format&fit=crop',
    featured: true,
  },
  {
    id: 3,
    name: "2011 Super Junior SM Town Live '10 World Tour New York City",
    description:
      'Directly seated and inside for you to enjoy the show. The ultimate SM Town experience.',
    startDate: new Date('2026-09-18T18:30:00'),
    endDate: new Date('2026-09-18T21:30:00'),
    venue: 'Madison Square Garden',
    city: 'NY, USA',
    price: '$300',
    category: 'Music',
    organizer: {
      name: 'SM Entertainment',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1459749411177-d4a428c3e8cb?q=80&w=1000&auto=format&fit=crop',
    featured: false,
  },
  {
    id: 4,
    name: 'TechCrunch Disrupt 2026',
    description:
      "The world's leading authority on debuting revolutionary startups.",
    startDate: new Date('2026-10-14T09:00:00'),
    endDate: new Date('2026-10-16T17:00:00'),
    venue: 'Moscone Center',
    city: 'SF, CA',
    price: '$500',
    category: 'Technology',
    organizer: {
      name: 'TechCrunch',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=1000&auto=format&fit=crop',
    featured: true,
  },
  {
    id: 5,
    name: 'Community Yoga in the Park',
    description:
      'Join us for a relaxing morning yoga session. All levels welcome.',
    startDate: new Date('2026-05-01T08:00:00'),
    endDate: new Date('2026-05-01T10:00:00'),
    venue: 'Central Park',
    city: 'NY, USA',
    price: 'Free',
    category: 'Sports',
    organizer: {
      name: 'Yoga NYC',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?q=80&w=1000&auto=format&fit=crop',
    featured: false,
  },
];

const CATEGORIES = [
  { id: 'all', name: 'All', icon: <Grid3x3 className="w-4 h-4" /> },
  { id: 'music', name: 'Music', icon: <Music className="w-4 h-4" /> },
  { id: 'sports', name: 'Sports', icon: <Trophy className="w-4 h-4" /> },
  { id: 'theater', name: 'Theater', icon: <Theater className="w-4 h-4" /> },
  {
    id: 'technology',
    name: 'Technology',
    icon: <Monitor className="w-4 h-4" />,
  },
  { id: 'comedy', name: 'Comedy', icon: <Mic className="w-4 h-4" /> },
  { id: 'conference', name: 'Conference', icon: <Users className="w-4 h-4" /> },
];

export default function EventsPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('date');

  const featuredEvents = ALL_EVENTS.filter(e => e.featured);

  // 1. FILTER
  let filteredEvents = ALL_EVENTS.filter(e => {
    // Category Filter (Case insensitive check)
    if (activeCategory !== 'all' && e.category.toLowerCase() !== activeCategory)
      return false;

    // Search Filter
    if (
      searchQuery &&
      !e.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;

    return true;
  });

  // 2. SORT
  filteredEvents = filteredEvents.sort((a, b) => {
    switch (sortOption) {
      case 'price_low':
        return (
          parseFloat(a.price.replace(/[^0-9.]/g, '') || '0') -
          parseFloat(b.price.replace(/[^0-9.]/g, '') || '0')
        );
      case 'price_high':
        return (
          parseFloat(b.price.replace(/[^0-9.]/g, '') || '0') -
          parseFloat(a.price.replace(/[^0-9.]/g, '') || '0')
        );
      case 'date':
      default:
        // Ascending (Upcoming first)
        return a.startDate.getTime() - b.startDate.getTime();
    }
  });

  return (
    <>
      {/* HERO SECTION WITH CAROUSEL */}
      <section className="relative pt-8 pb-16 overflow-hidden bg-gray-50/30">
        {/* Background Decoration */}
        <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-[#3D37F1]/5 to-transparent -z-10" />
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
                Featured{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3D37F1] to-[#F5167E]">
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
                onChange={e => setSearchQuery(e.target.value)}
              />
              <Button className="absolute right-1 top-1 h-10 rounded-full px-6 bg-[#3D37F1] hover:bg-[#322DC2]">
                Search
              </Button>
            </div>
          </div>

          {/* Immersive Carousel */}
          <div className="rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-900/20 mb-16 relative group">
            <Carousel className="w-full" opts={{ loop: true, align: 'start' }}>
              <CarouselContent>
                {featuredEvents.map(event => (
                  <CarouselItem key={event.id} className="relative">
                    <div className="relative h-[400px] md:h-[500px] w-full">
                      <Image
                        src={event.imageUrl}
                        alt={event.name}
                        fill
                        className="object-cover"
                        priority
                      />
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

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
                                {format(event.startDate, 'MMMM d, yyyy')}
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

          {/* Mobile Search Bar */}
          <div className="flex md:hidden relative w-full mb-8">
            <Input
              className="pl-4 h-12 rounded-full border-gray-200 bg-white shadow-lg focus:border-[#3D37F1]"
              placeholder="Search events..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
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
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-300 border ${
                      activeCategory === cat.id
                        ? 'bg-[#3D37F1] text-white border-[#3D37F1] shadow-lg shadow-purple-500/20'
                        : 'bg-white text-gray-500 border-gray-200 hover:border-[#3D37F1] hover:text-[#3D37F1]'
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

          {/* Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredEvents.map(event => (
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

          {filteredEvents.length === 0 && (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <H3 className="text-gray-900 font-bold">No events found</H3>
              <P className="text-gray-500">
                Try adjusting your search or filters.
              </P>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
