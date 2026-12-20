import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { H2, Typography } from '@/components/ui/typography';
import { EventCard } from './EventCard';

const EVENTS = [
  {
    id: 1,
    name: 'Wonder Girls 2010 Wonder Girls World Tour San Francisco',
    description:
      'We’ll get you directly seated and inside for you to enjoy the show. Don’t miss this incredible K-Pop experience.',
    startDate: new Date('2026-04-14T19:00:00'),
    endDate: new Date('2026-04-14T22:00:00'),
    venue: 'The Warfield',
    city: 'San Francisco, CA',
    price: '$150',
    organizer: {
      name: 'JYP Entertainment',
      avatarUrl:
        'https://upload.wikimedia.org/wikipedia/commons/7/7d/JYP_Entertainment_Logo.svg',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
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
    organizer: {
      name: 'C-JeS Entertainment',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 3,
    name: "2011 Super Junior SM Town Live '10 World Tour New York City",
    description:
      'Directly seated and inside for you to enjoy the show. The ultimate SM Town experience.',
    startDate: new Date('2026-09-18T18:30:00'),
    endDate: new Date('2026-09-18T21:30:00'),
    venue: 'Madison Square Garden',
    city: 'New York City, USA',
    price: '$300',
    organizer: {
      name: 'SM Entertainment',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1459749411177-d4a428c3e8cb?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 4,
    name: 'TechCrunch Disrupt 2026',
    description:
      'The world’s leading authority on debuting revolutionary startups.',
    startDate: new Date('2026-10-14T09:00:00'),
    endDate: new Date('2026-10-16T17:00:00'),
    venue: 'Moscone Center',
    city: 'San Francisco, CA',
    price: '$500',
    organizer: {
      name: 'TechCrunch',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1544531586-fde5298cdd40?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 5,
    name: 'Art Basel Miami Beach 2026',
    description:
      'The premier art show of the Americas. Discover contemporary art from around the globe.',
    startDate: new Date('2026-12-05T10:00:00'),
    endDate: new Date('2026-12-08T18:00:00'),
    venue: 'Miami Beach Convention Center',
    city: 'Miami Beach, FL',
    price: '$60',
    organizer: {
      name: 'Art Basel',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1561214115-f2f134cc4912?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 6,
    name: 'Coachella Valley Music and Arts Festival 2027',
    description:
      'Music and arts festival held at the Empire Polo Club in Indio, California.',
    startDate: new Date('2027-04-16T12:00:00'),
    endDate: new Date('2027-04-18T23:59:00'),
    venue: 'Empire Polo Club',
    city: 'Indio, CA',
    price: '$499',
    organizer: {
      name: 'Goldenvoice',
      avatarUrl: '',
    },
    imageUrl:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1000&auto=format&fit=crop',
  },
];

export const UpcomingEvents = () => {
  return (
    <section className="container mx-auto px-4 md:px-16 py-20 mt-12 bg-transparent">
      <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
        <H2 color="primary" className="text-3xl md:text-5xl">
          Upcoming Events
        </H2>

        <div className="flex flex-wrap justify-center gap-4">
          {/* Weekdays Filter */}
          <Select>
            <SelectTrigger
              variant="filter"
              className="w-auto min-w-[140px] px-6 h-12"
            >
              <SelectValue placeholder="Weekdays" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekdays">Weekdays</SelectItem>
              <SelectItem value="weekends">Weekends</SelectItem>
              <SelectItem value="all">All Days</SelectItem>
            </SelectContent>
          </Select>

          {/* Event Type Filter */}
          <Select>
            <SelectTrigger
              variant="filter"
              className="w-auto min-w-[150px] px-6 h-12"
            >
              <SelectValue placeholder="Event Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="concert">Concert</SelectItem>
              <SelectItem value="conference">Conference</SelectItem>
              <SelectItem value="festival">Festival</SelectItem>
              <SelectItem value="workshop">Workshop</SelectItem>
            </SelectContent>
          </Select>

          {/* Category Filter */}
          <Select>
            <SelectTrigger
              variant="filter"
              className="w-auto min-w-[160px] px-6 h-12"
            >
              <SelectValue placeholder="Any Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="music">Music</SelectItem>
              <SelectItem value="tech">Technology</SelectItem>
              <SelectItem value="art">Art & Culture</SelectItem>
              <SelectItem value="sports">Sports</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        {EVENTS.map(event => (
          <EventCard key={event.id} {...event} />
        ))}
      </div>

      <div className="flex justify-center">
        <Button
          variant="purpleOutline"
          shape="pill"
          className="px-10 h-14 transition-all"
        >
          <Typography level="lg" weight="bold" className="text-inherit">Load More</Typography>
        </Button>
      </div>
    </section>
  );
};
