'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { H4, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import {
  Calendar,
  ExternalLink,
  MapPin,
  Sparkles,
  Ticket as TicketIcon,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Ticket, TicketStatus } from './types';

interface TicketCardProps {
  ticket: Ticket;
}

const STATUS_STYLES: Record<
  TicketStatus,
  { bg: string; text: string; label: string }
> = {
  valid: { bg: 'bg-green-500', text: 'text-white', label: 'Valid' },
  used: { bg: 'bg-gray-400', text: 'text-white', label: 'Used' },
  expired: { bg: 'bg-red-500', text: 'text-white', label: 'Expired' },
  refunded: { bg: 'bg-orange-500', text: 'text-white', label: 'Refunded' },
};

function formatTicketType(type: string): string {
  if (type === 'vip') return 'VIP';
  return type.charAt(0).toUpperCase() + type.slice(1);
}

function truncateHash(hash: string): string {
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const statusStyle = STATUS_STYLES[ticket.status];
  console.log(ticket);

  return (
    <Card className="overflow-hidden hover:shadow-lg pt-0 md:pt-0 lg:pt-0 xl:pt-0 transition-all duration-300 border border-gray-200 bg-white">
      {/* Event Image */}
      <div className="relative h-[140px] w-full">
        <Image
          src={ticket.eventImage}
          alt={ticket.eventName}
          fill
          className="object-cover"
        />
        {/* Status Badge */}
        <div
          className={`absolute top-3 right-3 px-3 py-1 rounded-full ${statusStyle.bg}`}
        >
          <Typography level="xs" weight="bold" className={statusStyle.text}>
            {statusStyle.label}
          </Typography>
        </div>
        {/* Ticket Type */}
        <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm">
          <Typography level="xs" weight="bold" className="text-white">
            {formatTicketType(ticket.ticketType)}
          </Typography>
        </div>
      </div>

      <CardContent className="p-4">
        {/* Event Info */}
        <H4 color="primary" className="line-clamp-1 mb-2">
          {ticket.eventName}
        </H4>

        <div className="space-y-1 mb-3">
          <div className="flex items-center gap-2 text-gray-500">
            <Calendar className="w-4 h-4 shrink-0" />
            <Typography level="sm" className="line-clamp-1">
              {format(ticket.eventDate, 'EEE, MMM d, yyyy • h:mm a')}
            </Typography>
          </div>
          <div className="flex items-center gap-2 text-gray-500">
            <MapPin className="w-4 h-4 shrink-0" />
            <Typography level="sm" className="line-clamp-1">
              {ticket.venue}
            </Typography>
          </div>
        </div>

        {/* Ticket Details */}
        <div className="bg-gray-50 rounded-lg p-3 mb-3">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <Typography level="xs" colorStyle="muted">
                Token ID{' '}
              </Typography>
              <Typography level="sm" weight="medium" color="primary">
                #{ticket.tokenId}
              </Typography>
            </div>
            {ticket.row && ticket.seat && (
              <div>
                <Typography level="xs" colorStyle="muted">
                  Seat{' '}
                </Typography>
                <Typography level="sm" weight="medium" color="primary">
                  {ticket.row}-{ticket.seat}
                </Typography>
              </div>
            )}
          </div>
        </div>

        {/* Transaction Hash */}
        {ticket.transactionHash && (
          <a
            href={`https://etherscan.io/tx/${ticket.transactionHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-2 mb-3 text-[#3337BF] hover:underline"
          >
            <Typography level="xs" className="text-[#3337BF]">
              Tx: {truncateHash(ticket.transactionHash)}
            </Typography>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        {/* View Details Button */}
        <Link href={`/tickets/${ticket.id}`}>
          <Button
            variant="outline"
            className="w-full rounded-lg hover:bg-[#3337BF] hover:text-white hover:border-[#3337BF] transition-all"
          >
            View Details
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// Empty State Component
export function EmptyTicketsState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <TicketIcon className="w-12 h-12 text-gray-400" />
      </div>
      <H4 color="primary" className="mb-2 text-center">
        No Tickets Found
      </H4>
      <Typography
        level="base"
        colorStyle="muted"
        className="text-center mb-6 max-w-md"
      >
        You haven&apos;t purchased any tickets yet. Discover amazing events and
        start your journey!
      </Typography>
      <Link href="/events">
        <Button variant="purple" size="lg" className="rounded-xl">
          <Sparkles className="w-5 h-5 mr-2" />
          Browse Events
        </Button>
      </Link>
    </div>
  );
}
