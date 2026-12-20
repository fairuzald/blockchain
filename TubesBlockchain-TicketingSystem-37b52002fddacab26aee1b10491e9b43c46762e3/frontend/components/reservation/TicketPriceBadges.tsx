'use client';

import { H4, Typography } from '@/components/ui/typography';

export function TicketPriceBadges() {
  const tickets = [
    { price: 399, label: 'VIP tickets', width: 211 },
    { price: 299, label: 'Standard tickets', width: 255 },
    { price: 199, label: 'Economic tickets', width: 264 },
  ];

  return (
    <div className="flex flex-row justify-between items-center gap-8 w-full max-w-[999px]">
      <H4 color="primary">Ticket Price:</H4>

      <div className="flex flex-row justify-end items-center gap-8">
        {tickets.map(ticket => (
          <div
            key={ticket.label}
            className="flex flex-col items-start p-3 border border-[#B6B6B6] rounded-lg"
            style={{ width: ticket.width }}
          >
            <div className="flex flex-row justify-center items-center gap-[10px] w-full">
              <Typography level="lg" weight="medium" color="primary">
                ${ticket.price}
              </Typography>
              <div className="w-[1px] h-[22px] bg-[#CECECE] rounded-[1px]" />
              <Typography
                level="lg"
                weight="medium"
                color="primary"
                className="flex-grow"
              >
                {ticket.label}
              </Typography>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
