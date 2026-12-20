'use client';

import { STATUS_COLORS, TIER_COLORS } from './constants';
import { Seat } from './types';

interface SeatIconProps {
  seat: Seat;
  isSelected: boolean;
  onSelect: (seat: Seat) => void;
}

/**
 * Get seat color based on status and ticket tier
 * - Reserved seats: dark purple (#5C5FCC)
 * - Selected seats: red (#FB4F4F)
 * - Available seats: color based on tier (VIP=amber, Standard=purple, Economic=light purple)
 */
function getSeatColor(seat: Seat, isSelected: boolean): string {
  if (isSelected) {
    return STATUS_COLORS.selected;
  }

  if (seat.status === 'reserved') {
    return STATUS_COLORS.reserved;
  }

  // Available seat - use tier color
  return TIER_COLORS[seat.ticketType].available;
}

export function SeatIcon({ seat, isSelected, onSelect }: SeatIconProps) {
  const isClickable = seat.status === 'available' || isSelected;
  const color = getSeatColor(seat, isSelected);

  return (
    <button
      onClick={() => isClickable && onSelect(seat)}
      disabled={!isClickable}
      className={`
        relative w-[30px] h-[22px]
        ${
          isClickable
            ? 'cursor-pointer hover:scale-110 hover:brightness-110 transition-all'
            : 'cursor-not-allowed opacity-90'
        }
      `}
      title={`Row ${seat.row}, Seat ${seat.number} - ${
        TIER_COLORS[seat.ticketType].label
      } - $${seat.price}`}
      aria-label={`Seat ${seat.row}${seat.number}, ${
        isSelected ? 'selected' : seat.status
      }, $${seat.price}`}
    >
      {/* Union shape - main seat body */}
      <div
        className="absolute w-[30px] h-[20px] left-0 top-[2px] rounded-b-md transition-colors"
        style={{
          backgroundColor: color,
          borderRadius: '0 0 6px 6px',
        }}
      />
      {/* Rectangle - backrest */}
      <div
        className="absolute w-[16px] h-[14px] left-[7px] top-[1px] transition-colors"
        style={{
          backgroundColor: color,
          borderRadius: '3px 3px 1px 1px',
        }}
      />
    </button>
  );
}
