'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { H1, H2, H3, Typography } from '@/components/ui/typography';
import { useQuery } from '@tanstack/react-query';
import { safeApiCall } from '@/lib/api';
import { getApiEvents } from '@/sdk/output/sdk.gen';
import { format, isToday, isBefore, isAfter } from 'date-fns';
import { Clock, Filter, Loader2, MapPin, Scan, Search, Users, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

// ============================================================================
// TYPES
// ============================================================================

interface VenueEvent {
  id: string;
  name: string;
  date: Date;
  location: string;
  image: string;
  capacity: number;
  sold: number;
  checkIns: number;
  status: 'DOORS OPEN' | 'UPCOMING' | 'ENDED';
  category: string;
}

export default function VenueEventsPage() {
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch active events for venue scanning
  const {
    data: venueEvents = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['venue-events'],
    queryFn: async () => {
      const result = await safeApiCall(
        getApiEvents({
          query: {
            status: 'ACTIVE',
            sortBy: 'eventStartDateTime',
            sortOrder: 'asc',
            limit: '50',
          },
        }),
        {
          silent: true,
          errorMessage: 'Failed to load events',
        }
      );

      if (!result?.events) return [];

      // Transform backend data to venue display format
      const transformedEvents: VenueEvent[] = result.events.map((event) => {
        const eventDate = new Date(event.eventStartDateTime);
        const eventEndDate = new Date(event.eventEndDateTime);
        const now = new Date();

        // Determine venue-specific status
        let status: 'DOORS OPEN' | 'UPCOMING' | 'ENDED' = 'UPCOMING';
        
        // Check if event is currently happening (doors open)
        if (isBefore(eventDate, now) && isAfter(eventEndDate, now)) {
          status = 'DOORS OPEN';
        } else if (isBefore(eventEndDate, now)) {
          status = 'ENDED';
        }

        const ticketsSold = event.ticketsSold || 0;
        const totalCapacity = ticketsSold + (event.ticketsAvailable || 0);

        return {
          id: event.id,
          name: event.name,
          date: eventDate,
          location: event.venue,
          image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80',
          capacity: totalCapacity,
          sold: ticketsSold,
          checkIns: 0, // TODO: This should come from ticket usage data
          status,
          category: event.categoryId, // Could be enriched with category name
        };
      });

      return transformedEvents;
    },
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchInterval: 60000, // Refetch every minute for real-time updates
  });

  const filteredEvents = venueEvents.filter((ev) =>
    ev.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate stats
  const activeEvents = venueEvents.filter(
    (e) => e.status === 'DOORS OPEN' || e.status === 'UPCOMING'
  ).length;
  const totalCheckIns = venueEvents.reduce((sum, e) => sum + e.checkIns, 0);

  return (
    <main className="min-h-screen bg-[#F0F2F5] font-sans text-slate-900 flex flex-col">
      {/* DASHBOARD HEADER */}
      <div className="bg-slate-900 text-white relative overflow-hidden">
        {/* Abstract Background Splashes */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#3D37F1] opacity-20 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#F5167E] opacity-10 blur-[100px] rounded-full -translate-x-1/3 translate-y-1/3" />

        <div className="container mx-auto px-6 py-12 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end gap-8">
            <div className="max-w-2xl">
              <Badge className="bg-white/10 hover:bg-white/20 text-white border-0 mb-4 px-3 py-1 backdrop-blur-md">
                <Zap className="w-3 h-3 mr-1.5 text-yellow-400 fill-yellow-400" />{' '}
                Venue Manager Dashboard
              </Badge>
              <H1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
                Ready to check in? <br />
                <span className="text-transparent bg-clip-text bg-linear-to-r from-[#3D37F1] to-[#F5167E]">
                  Let&apos;s handle the crowd.
                </span>
              </H1>
              <Typography level="lg" className="text-slate-400">
                Select an event below to start scanning tickets. Manage entries
                in real-time.
              </Typography>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-4">
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-sm min-w-[140px]">
                <Typography
                  level="xs"
                  className="font-bold text-slate-400 uppercase tracking-wider mb-1"
                >
                  Active Events
                </Typography>
                <Typography level="3xl" className="font-black">
                  {isLoading ? '...' : activeEvents}
                </Typography>
              </div>
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-sm min-w-[140px]">
                <Typography
                  level="xs"
                  className="font-bold text-slate-400 uppercase tracking-wider mb-1"
                >
                  Total Check-ins
                </Typography>
                <Typography level="3xl" className="font-black text-green-400">
                  {isLoading ? '...' : totalCheckIns.toLocaleString()}
                </Typography>
              </div>
            </div>
          </div>

          {/* Search Bar - Floating */}
          <div className="mt-12 bg-white rounded-2xl p-2 flex items-center shadow-xl max-w-4xl border border-gray-100">
            <Search className="w-5 h-5 text-gray-400 ml-4" />
            <Input
              placeholder="Search events by name..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="border-0 shadow-none text-lg h-12 bg-transparent focus-visible:ring-0 placeholder:text-gray-400"
            />
            <Button
              size="lg"
              className="rounded-xl h-12 px-8 font-bold bg-slate-900 text-white hover:bg-slate-800"
            >
              Search
            </Button>
          </div>
        </div>
      </div>

      {/* CONTENT GRID */}
      <div className="container mx-auto px-6 py-12 flex-1">
        <div className="flex items-center justify-between mb-6">
          <H2 className="font-bold text-slate-900">Assigned Events</H2>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-gray-300"
            >
              Newest First
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Filter className="w-4 h-4 text-gray-500" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {isLoading ? (
            // Loading skeleton
            <>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="block group animate-pulse"
                >
                  <div className="bg-white rounded-4xl p-1 border border-gray-200 shadow-sm">
                    <div className="flex flex-col md:flex-row gap-6 bg-white rounded-[1.8rem] p-6 h-full">
                      <div className="relative w-full md:w-64 h-48 md:h-auto shrink-0 rounded-[1.5rem] bg-gray-200"></div>
                      <div className="flex-1 py-2 flex flex-col justify-center space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                        <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-16 bg-gray-200 rounded"></div>
                      </div>
                      <div className="flex flex-col gap-3 w-full md:w-auto">
                        <div className="h-14 bg-gray-200 rounded-2xl"></div>
                        <div className="h-12 bg-gray-200 rounded-2xl"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : error ? (
            // Error state
            <div className="bg-white rounded-3xl p-12 border border-red-200 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <H3 className="text-red-900 mb-2">Failed to Load Events</H3>
              <Typography level="base" className="text-red-600 mb-4">
                {error instanceof Error ? error.message : 'An error occurred while loading events'}
              </Typography>
              <Button
                onClick={() => window.location.reload()}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Retry
              </Button>
            </div>
          ) : filteredEvents.length === 0 ? (
            // Empty state
            <div className="bg-white/50 rounded-3xl p-12 border border-dashed border-gray-300 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Scan className="w-8 h-8 text-gray-400" />
              </div>
              <H3 className="text-gray-900 mb-2">No Events Found</H3>
              <Typography level="base" className="text-gray-500">
                {searchQuery
                  ? 'Try adjusting your search query'
                  : 'No active events available for scanning at this time'}
              </Typography>
            </div>
          ) : (
            // Events list
            filteredEvents.map((event) => (
              <div key={event.id} className="block group">
              <div className="bg-white rounded-4xl p-1 border border-gray-200 shadow-sm hover:shadow-2xl hover:shadow-[#3D37F1]/20 transition-all duration-500 hover:-translate-y-1 relative overflow-hidden">
                <div className="flex flex-col md:flex-row gap-6 bg-white rounded-[1.8rem] p-6 h-full relative z-10">
                  {/* Left: Image & Category */}
                  <div className="relative w-full md:w-64 h-48 md:h-auto shrink-0 rounded-[1.5rem] overflow-hidden">
                    <Image
                      src={event.image}
                      alt={event.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-white/90 text-slate-900 backdrop-blur font-bold border-0 shadow-sm">
                        {event.category}
                      </Badge>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                      <div className="bg-black/60 backdrop-blur-md rounded-xl px-3 py-1.5 text-white border border-white/10">
                        <Typography
                          level="xs"
                          className="font-bold uppercase opacity-70"
                        >
                          Date
                        </Typography>
                        <Typography level="sm" className="font-bold">
                          {format(event.date, 'MMM d')}
                        </Typography>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Info */}
                  <div className="flex-1 py-2 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge
                        variant="outline"
                        className={`
                                 border-0 font-bold px-2 py-0.5 tracking-wider
                                 ${
                                   event.status === 'DOORS OPEN'
                                     ? 'bg-green-100 text-green-700 animate-pulse'
                                     : 'bg-blue-50 text-blue-600'
                                 }
                              `}
                      >
                        {event.status === 'DOORS OPEN' ? (
                          <span className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />{' '}
                            DOORS OPEN
                          </span>
                        ) : (
                          event.status
                        )}
                      </Badge>
                    </div>

                    <H3 className="text-2xl md:text-3xl font-black text-slate-900 mb-3 group-hover:text-[#3D37F1] transition-colors line-clamp-2">
                      {event.name}
                    </H3>

                    <div className="flex flex-wrap items-center gap-4 font-medium text-gray-500 mb-6">
                      <Typography
                        level="sm"
                        className="flex items-center gap-1.5"
                      >
                        <Clock className="w-4 h-4 text-[#F5167E]" />
                        {format(event.date, 'h:mm a')}
                      </Typography>
                      <div className="w-1 h-1 bg-gray-300 rounded-full" />
                      <Typography
                        level="sm"
                        className="flex items-center gap-1.5"
                      >
                        <MapPin className="w-4 h-4 text-[#3D37F1]" />
                        {event.location}
                      </Typography>
                    </div>

                    {/* Capacity Bar */}
                    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 max-w-xl">
                      <div className="flex justify-between items-end mb-2">
                        <div className="flex items-center gap-2 text-slate-900 font-bold">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span>
                            {event.checkIns.toLocaleString()}{' '}
                            <Typography
                              level="xs"
                              className="text-gray-400 font-normal"
                            >
                              Checked In
                            </Typography>
                          </span>
                        </div>
                        <Typography
                          level="xs"
                          className="font-bold text-gray-400"
                        >
                          {Math.round((event.checkIns / event.capacity) * 100)}%
                          Capacity
                        </Typography>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-linear-to-r from-[#3D37F1] to-[#F5167E]"
                          style={{
                            width: `${
                              (event.checkIns / event.capacity) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-col items-center justify-center md:pl-6 md:border-l border-gray-100 shrink-0 gap-3">
                    <div className="w-full md:w-auto flex flex-col gap-3">
                      <Link
                        href={`/venue/scan/events/${event.id}`}
                        className="w-full"
                      >
                        <Button className="w-full h-14 md:h-16 rounded-2xl text-lg font-bold bg-slate-900 hover:bg-[#3D37F1] text-white shadow-xl transition-all hover:scale-105">
                          <Scan className="w-5 h-5 mr-3" />
                          Scan Tickets
                        </Button>
                      </Link>

                      <Link
                        href={`/venue/events/${event.id}/history`}
                        className="w-full"
                      >
                        <Button
                          variant="outline"
                          className="w-full h-12 rounded-2xl border-gray-200 text-gray-600 font-bold hover:bg-gray-50 hover:text-slate-900 hover:border-gray-300 transition-all"
                        >
                          View Entry History
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
          )}
        </div>
      </div>
    </main>
  );
}
