import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { H2, Typography } from '@/components/ui/typography';
import { formatEther } from 'viem';
import { EventCard } from './EventCard';

import { safeApiCall } from '@/lib/api';
import { getApiEvents } from '@/sdk/output/sdk.gen';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

export const UpcomingEvents = () => {
  const [category, setCategory] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<string>('all');
  const [eventType, setEventType] = useState<string>('all');

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['landing-events', category, timeFilter, eventType],
    queryFn: async () => {
      const query: Record<string, string | number> = {
        limit: '6',
        sortOrder: 'asc',
        sortBy: 'eventStartDateTime',
        status: 'ACTIVE',
      };

      if (category !== 'all') {
        // TODO: Implement category filtering
      }

      const result = await safeApiCall(getApiEvents({ query }), {
        silent: true,
      });

      if (!result?.events) return [];

      const now = new Date();

      return result.events
        .filter(e => new Date(e.eventStartDateTime) > now)
        .map(e => {
          let priceDisplay = 'Free';
          if (e.minPrice) {
            try {
              // minPrice is in WEI (bigint string)
              const ethValue = formatEther(BigInt(e.minPrice));
              // Format to max 5 decimals to avoid long strings, strip trailing zeros if possible
              priceDisplay = `${parseFloat(ethValue).toLocaleString('en-US', {
                maximumFractionDigits: 6,
              })} ETH`;
            } catch (err) {
              console.error('Price format error', err);
              priceDisplay = 'Check Price';
            }
          }

          return {
            id: e.id,
            name: e.name,
            description: e.description || 'No description available',
            startDate: new Date(e.eventStartDateTime),
            endDate: new Date(e.eventEndDateTime),
            venue: e.venue,
            city: e.city,
            price: priceDisplay,
            organizer: {
              name: e.organizer.displayName || 'Organizer',
              avatarUrl: '',
            },
            imageUrl:
              e.images?.[0]?.url ||
              'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80',
          };
        });
    },
  });

  return (
    <section className="container mx-auto px-4 md:px-16 py-20 mt-12 bg-transparent">
      <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
        <H2 color="primary" className="text-3xl md:text-5xl">
          Upcoming Events
        </H2>

        <div className="flex flex-wrap justify-center gap-4">
          {/* Weekdays Filter */}
          <Select value={timeFilter} onValueChange={setTimeFilter}>
            <SelectTrigger
              variant="filter"
              className="w-auto min-w-[140px] px-6 h-12"
            >
              <SelectValue placeholder="Weekdays" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Days</SelectItem>
              <SelectItem value="weekdays">Weekdays</SelectItem>
              <SelectItem value="weekends">Weekends</SelectItem>
            </SelectContent>
          </Select>

          {/* Event Type Filter */}
          <Select value={eventType} onValueChange={setEventType}>
            <SelectTrigger
              variant="filter"
              className="w-auto min-w-[150px] px-6 h-12"
            >
              <SelectValue placeholder="Event Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="concert">Concert</SelectItem>
              <SelectItem value="conference">Conference</SelectItem>
              <SelectItem value="festival">Festival</SelectItem>
              <SelectItem value="workshop">Workshop</SelectItem>
            </SelectContent>
          </Select>

          {/* Category Filter */}
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger
              variant="filter"
              className="w-auto min-w-[160px] px-6 h-12"
            >
              <SelectValue placeholder="Any Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="music">Music</SelectItem>
              <SelectItem value="tech">Technology</SelectItem>
              <SelectItem value="art">Art & Culture</SelectItem>
              <SelectItem value="sports">Sports</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        {isLoading ? (
          // Skeletons
          [...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-[400px] bg-gray-100 rounded-[20px] animate-pulse"
            />
          ))
        ) : events.length > 0 ? (
          events.map(event => <EventCard key={event.id} {...event} />)
        ) : (
          <div className="col-span-full text-center py-20 text-gray-500">
            No upcoming events found.
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <Button
          variant="purpleOutline"
          shape="pill"
          className="px-10 h-14 transition-all"
        >
          <Typography level="lg" weight="bold" className="text-inherit">
            Load More
          </Typography>
        </Button>
      </div>
    </section>
  );
};
