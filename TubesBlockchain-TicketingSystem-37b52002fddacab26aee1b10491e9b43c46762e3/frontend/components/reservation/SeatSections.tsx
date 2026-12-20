'use client';

import { Typography } from '@/components/ui/typography';
import { useMemo } from 'react';
import { MOCK_RESERVED_SEATS, TICKET_PRICES } from './constants';
import { SeatIcon } from './SeatIcon';
import { Seat, SectionConfig } from './types';

// ============================================================================
// SEAT GENERATION UTILITY
// ============================================================================

export function generateSeatsForSection(
  config: SectionConfig,
  reservedSeats: Set<string> = MOCK_RESERVED_SEATS
): Seat[] {
  const seats: Seat[] = [];
  const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  for (let row = 0; row < config.rows; row++) {
    const rowLabel = rowLabels[row];
    let seatsInRow = config.seatsPerRow;

    // For curved sections, reduce seats per row progressively
    if (config.curved) {
      seatsInRow = Math.max(3, config.seatsPerRow - Math.floor(row / 2));
    }

    for (let seatNum = 1; seatNum <= seatsInRow; seatNum++) {
      const seatId = `${config.id}-${rowLabel}-${seatNum}`;
      seats.push({
        id: seatId,
        row: rowLabel,
        number: seatNum,
        status: reservedSeats.has(seatId) ? 'reserved' : 'available',
        price: TICKET_PRICES[config.ticketType],
        section: config.id,
        ticketType: config.ticketType,
      });
    }
  }

  return seats;
}

// ============================================================================
// SECTION COMPONENTS
// ============================================================================

interface SectionProps {
  config: SectionConfig;
  selectedSeats: Set<string>;
  onSeatSelect: (seat: Seat) => void;
  reservedSeats?: Set<string>;
}

export function SeatSection({
  config,
  selectedSeats,
  onSeatSelect,
  reservedSeats,
}: SectionProps) {
  const seats = useMemo(
    () => generateSeatsForSection(config, reservedSeats),
    [config, reservedSeats]
  );
  const rowLabels = [...new Set(seats.map(s => s.row))];

  const isCurvedLeft = config.curved && config.curveDirection === 'left';
  const isCurvedRight = config.curved && config.curveDirection === 'right';

  return (
    <div
      className={`flex flex-col ${
        isCurvedLeft
          ? 'items-end'
          : isCurvedRight
          ? 'items-start'
          : 'items-center'
      }`}
    >
      <div
        className="flex flex-col gap-[12px]"
        style={{ transform: isCurvedLeft ? 'scaleX(-1)' : undefined }}
      >
        {rowLabels.map((rowLabel, rowIndex) => {
          const rowSeats = seats.filter(s => s.row === rowLabel);
          // Stagger offset for curved sections
          const offset = config.curved ? rowIndex * 20 : 0;

          return (
            <div
              key={rowLabel}
              className="flex gap-[12px]"
              style={{ marginLeft: config.curved ? `${offset}px` : undefined }}
            >
              {rowSeats.map(seat => (
                <div
                  key={seat.id}
                  style={{ transform: isCurvedLeft ? 'scaleX(-1)' : undefined }}
                >
                  <SeatIcon
                    seat={seat}
                    isSelected={selectedSeats.has(seat.id)}
                    onSelect={onSeatSelect}
                  />
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <Typography level="sm" colorStyle="muted" className="mt-4">
        {config.name}
      </Typography>
    </div>
  );
}
