'use client';

import { H4, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import Image from 'next/image';
import { EventData } from './types';

interface EventBannerProps {
  event: EventData;
}

export function EventBanner({ event }: EventBannerProps) {
  return (
    <div className="flex flex-col gap-6 w-full max-w-[1232px] mx-auto">
      {/* Event Title */}
      <H4 color="primary">{event.name}</H4>

      {/* Event Image */}
      <div className="relative w-full h-[448px] rounded-3xl overflow-hidden">
        <Image
          src={event.imageUrl}
          alt={event.name}
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Event Details */}
      <div className="flex flex-col gap-3">
        <H4 color="primary">{event.subtitle}</H4>
        <Typography level="lg" weight="medium" colorStyle="muted">
          {format(event.startDate, 'EEE, MMMM dd')} .{' '}
          {format(event.startDate, 'hh:mm a')} . {event.venue}.
        </Typography>
      </div>
    </div>
  );
}
