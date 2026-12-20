import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { H3, P, Small, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import { CalendarClock, MapPin, Ticket } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

interface EventCardProps {
  id: number | string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  venue: string;
  city: string;
  imageUrl: string;
  price: string;
  isDisabled?: boolean;
  organizer: {
    name: string;
    avatarUrl?: string;
  };
}

export const EventCard = ({
  id,
  name,
  description,
  startDate,
  endDate,
  venue,
  city,
  imageUrl,
  price,
  organizer,
  isDisabled,
}: EventCardProps) => {
  const month = format(startDate, 'MMM').toUpperCase();
  const day = format(startDate, 'd');
  const timeRange = `${format(startDate, 'p')} - ${format(endDate, 'p')}`;

  return (
    <Card className="border-0 shadow-[0px_20px_50px_rgba(29,39,95,0.1)] rounded-[20px] overflow-hidden group hover:shadow-[0px_20px_60px_rgba(29,39,95,0.15)] transition-all duration-300 h-full flex flex-col bg-white pt-0 md:pt-0 lg:pt-0 xl:pt-0">
      <Link href={`/events/${id}`} className="block">
        <div className="relative h-48 w-full overflow-hidden cursor-pointer">
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {/* Date Badge */}
          <div className="absolute top-0 left-0 bg-white/95 backdrop-blur-sm p-3 rounded-br-[20px] text-center min-w-[70px] shadow-sm z-10">
            <Typography
              level="xs"
              weight="bold"
              className="text-[#3D37F1] uppercase tracking-wider"
            >
              {month}
            </Typography>
            <Typography
              level="2xl"
              weight="bold"
              className="text-black leading-none mt-1"
            >
              {day}
            </Typography>
          </div>
          {/* Price Tag with Ticket Icon */}
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-[#F5167E]" />
            <Typography level="xs" weight="bold" color="primary">
              {price}
            </Typography>
          </div>
        </div>
      </Link>

      <CardContent className="p-6 flex-1 flex flex-col gap-4">
        <Link href={`/events/${id}`}>
          <div>
            <H3
              color="primary"
              className="mb-2 line-clamp-2 leading-tight group-hover:text-[#F5167E] transition-colors text-lg lg:text-xl cursor-pointer"
            >
              {name}
            </H3>

            {/* Meta Info Row */}
            <div className="flex flex-col gap-2 mb-3">
              <div className="flex items-center gap-2 text-[#6A6A6A]">
                <MapPin className="w-4 h-4 shrink-0 text-[#F5167E]" />
                <Small className="line-clamp-1">
                  {venue}, {city}
                </Small>
              </div>
              <div className="flex items-center gap-2 text-[#6A6A6A]">
                <CalendarClock className="w-4 h-4 shrink-0 text-[#3D37F1]" />
                <Small>{timeRange}</Small>
              </div>
            </div>

            <P
              color="muted"
              className="line-clamp-2 leading-relaxed text-sm"
              level="sm"
            >
              {description}
            </P>
          </div>
        </Link>
      </CardContent>

      <CardFooter className="px-6 pb-6 pt-0 mt-auto flex flex-col gap-4 border-t border-gray-100/50 pt-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8 border border-gray-200">
              <AvatarImage src={organizer.avatarUrl} alt={organizer.name} />
              <AvatarFallback>{organizer.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <Typography level="xs" color="muted">
                Organizer
              </Typography>
              <Typography
                level="sm"
                weight="medium"
                color="primary"
                className="line-clamp-1"
              >
                {organizer.name}
              </Typography>
            </div>
          </div>
        </div>

        {isDisabled ? (
          <Button
            variant="purple"
            shape="pill"
            className="w-full font-bold shadow-none hover:shadow-md transition-all"
            disabled={isDisabled}
          >
            Get Ticket
          </Button>
        ) : (
          <Link href={`/events/${id}`} className="w-full">
            <Button
              variant="purple"
              shape="pill"
              className="w-full font-bold shadow-none hover:shadow-md transition-all"
              disabled={isDisabled}
            >
              Get Ticket
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
};
