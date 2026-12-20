'use client';

import { Separator } from '@/components/ui/separator';
import { H4, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import Image from 'next/image';
import { TicketItem } from './types';

interface TicketListProps {
  tickets: TicketItem[];
  serviceFeePerTicket?: number;
}

function formatTicketType(type: string): string {
  if (type === 'vip') return 'VIP';
  return type.charAt(0).toUpperCase() + type.slice(1);
}

function TicketCard({ ticket }: { ticket: TicketItem }) {
  return (
    <div className="flex items-center gap-4 py-4">
      {/* Event Image */}
      <div className="relative w-[170px] h-[160px] rounded-lg overflow-hidden flex-shrink-0">
        <Image
          src={ticket.eventImage}
          alt={ticket.eventName}
          fill
          className="object-cover"
        />
      </div>

      {/* Ticket Details */}
      <div className="flex flex-col gap-3 flex-grow">
        <H4 color="primary">{ticket.eventName}</H4>
        <Typography level="base" colorStyle="muted">
          {format(ticket.date, 'MMMM dd, EEE')} .{' '}
          {format(ticket.date, 'hh:mm a')} .{' '}
          {formatTicketType(ticket.ticketType)} Ticket
        </Typography>
        <Typography level="base" weight="medium" color="primary">
          {ticket.section}, Row {ticket.row}, Seat {ticket.seat}
        </Typography>
        <Typography level="base" weight="medium" color="primary">
          Price ${ticket.price.toFixed(2)}
        </Typography>
      </div>
    </div>
  );
}

export function TicketList({
  tickets,
  serviceFeePerTicket = 1.0,
}: TicketListProps) {
  const subtotal = tickets.reduce((sum, ticket) => sum + ticket.price, 0);
  const serviceFees = tickets.length * serviceFeePerTicket;
  const total = subtotal + serviceFees;

  return (
    <div className="flex flex-col gap-10">
      <H4 color="primary">Your Ticket List</H4>

      <div className="flex flex-col">
        {/* Ticket Items */}
        <div className="flex flex-col">
          {tickets.map((ticket, index) => (
            <div key={ticket.id}>
              <TicketCard ticket={ticket} />
              {index < tickets.length - 1 && (
                <Separator className="bg-[#E7E7E7]" />
              )}
            </div>
          ))}
        </div>

        <Separator className="bg-[#E7E7E7] my-4" />

        {/* Price Summary */}
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <Typography level="lg" weight="medium" color="primary">
              Subtotal
            </Typography>
            <Typography level="lg" weight="medium" color="primary">
              ${subtotal.toFixed(2)} x{tickets.length}
            </Typography>
          </div>
          <div className="flex justify-between items-center">
            <Typography level="lg" weight="medium" color="primary">
              Service Fees
            </Typography>
            <Typography level="lg" weight="medium" color="primary">
              ${serviceFeePerTicket.toFixed(2)} x{tickets.length}
            </Typography>
          </div>
        </div>

        <Separator className="bg-[#E7E7E7] my-4" />

        {/* Total */}
        <div className="flex justify-between items-center">
          <Typography level="lg" weight="medium" color="primary">
            Total USD ({tickets.length} item{tickets.length !== 1 ? 's' : ''})
          </Typography>
          <Typography level="lg" weight="bold" color="primary">
            ${total.toFixed(2)}
          </Typography>
        </div>
      </div>
    </div>
  );
}
