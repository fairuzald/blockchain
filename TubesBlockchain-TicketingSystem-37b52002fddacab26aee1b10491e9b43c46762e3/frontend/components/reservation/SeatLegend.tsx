'use client';

import { Typography } from '@/components/ui/typography';
import { STATUS_COLORS, TICKET_PRICES, TIER_COLORS } from './constants';
import { TicketType } from './types';

export function SeatLegend() {
  const statusItems = [
    { color: STATUS_COLORS.reserved, label: 'Reserved' },
    { color: STATUS_COLORS.selected, label: 'Selected' },
  ];

  const tierItems: {
    type: TicketType;
    color: string;
    label: string;
    price: number;
  }[] = [
    {
      type: 'vip',
      color: TIER_COLORS.vip.available,
      label: 'VIP',
      price: TICKET_PRICES.vip,
    },
    {
      type: 'standard',
      color: TIER_COLORS.standard.available,
      label: 'Standard',
      price: TICKET_PRICES.standard,
    },
    {
      type: 'economic',
      color: TIER_COLORS.economic.available,
      label: 'Economic',
      price: TICKET_PRICES.economic,
    },
  ];

  return (
    <div className="border-t border-gray-100 pt-6 mt-6">
      <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
        {/* Tier colors (available seats) */}
        {tierItems.map(item => (
          <div key={item.type} className="flex items-center gap-2">
            <div className="relative w-[24px] h-[18px]">
              <div
                className="absolute w-[24px] h-[16px] left-0 top-[2px]"
                style={{
                  backgroundColor: item.color,
                  borderRadius: '0 0 5px 5px',
                }}
              />
              <div
                className="absolute w-[12px] h-[11px] left-[6px] top-[1px]"
                style={{
                  backgroundColor: item.color,
                  borderRadius: '2px 2px 1px 1px',
                }}
              />
            </div>
            <Typography level="sm" weight="medium" color="primary">
              {item.label}
            </Typography>
            <Typography level="sm" colorStyle="muted">
              ${item.price}
            </Typography>
          </div>
        ))}

        {/* Divider */}
        <div className="hidden md:block w-[1px] h-6 bg-gray-200" />

        {/* Status colors */}
        {statusItems.map(item => (
          <div key={item.label} className="flex items-center gap-2">
            <div className="relative w-[24px] h-[18px]">
              <div
                className="absolute w-[24px] h-[16px] left-0 top-[2px]"
                style={{
                  backgroundColor: item.color,
                  borderRadius: '0 0 5px 5px',
                }}
              />
              <div
                className="absolute w-[12px] h-[11px] left-[6px] top-[1px]"
                style={{
                  backgroundColor: item.color,
                  borderRadius: '2px 2px 1px 1px',
                }}
              />
            </div>
            <Typography level="sm" weight="medium" color="primary">
              {item.label}
            </Typography>
          </div>
        ))}
      </div>
    </div>
  );
}
