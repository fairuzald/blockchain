'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { H4, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import { CalendarClock, MapPin, Users, X } from 'lucide-react';
import { STATUS_COLORS } from './constants';
import { EventData, Seat } from './types';

interface BookingSummaryProps {
  selectedSeats: Map<string, Seat>;
  onRemoveSeat: (seatId: string) => void;
  onProceed: () => void;
  eventData: EventData;
}

/**
 * Formats ticket type to display format (e.g., 'vip' -> 'VIP', 'standard' -> 'Standard')
 */
function formatTicketType(ticketType: string | undefined): string {
  if (!ticketType) return 'Standard';
  if (ticketType === 'vip') return 'VIP';
  return ticketType.charAt(0).toUpperCase() + ticketType.slice(1);
}

export function BookingSummary({
  selectedSeats,
  onRemoveSeat,
  onProceed,
  eventData,
}: BookingSummaryProps) {
  const totalPrice = Array.from(selectedSeats.values()).reduce(
    (sum, seat) => sum + seat.price,
    0
  );
  const seatsArray = Array.from(selectedSeats.values());

  return (
    <Card className="sticky top-24 bg-white border-2 border-gray-100">
      <CardContent className="p-6">
        {/* Event Info */}
        <div className="mb-6 pb-4 border-b border-gray-100">
          <H4 color="primary" className="mb-2 line-clamp-2">
            {eventData.name}
          </H4>
          <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
            <CalendarClock className="w-4 h-4" />
            <span>
              {format(eventData.startDate, 'EEE, MMM d, yyyy • h:mm a')}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <MapPin className="w-4 h-4" />
            <span>{eventData.venue}</span>
          </div>
        </div>

        {/* Selected Seats */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <Typography level="sm" weight="semibold" color="primary">
              Selected Seats
            </Typography>
            <Typography level="sm" color="muted">
              {selectedSeats.size} seat{selectedSeats.size !== 1 ? 's' : ''}
            </Typography>
          </div>

          {seatsArray.length === 0 ? (
            <div className="py-8 text-center bg-gray-50 rounded-lg">
              <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <Typography level="sm" color="muted">
                Select seats from the map
              </Typography>
            </div>
          ) : (
            <div className="space-y-2 max-h-[200px] overflow-y-auto">
              {seatsArray.map(seat => (
                <div
                  key={seat.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg group hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-6 h-5 rounded"
                      style={{ backgroundColor: STATUS_COLORS.selected }}
                    />
                    <div>
                      <Typography level="sm" weight="medium" color="primary">
                        Row {seat.row}, Seat {seat.number}
                      </Typography>
                      <Typography level="xs" color="muted">
                        {formatTicketType(seat.ticketType)} Ticket
                      </Typography>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Typography level="sm" weight="bold" color="primary">
                      ${seat.price}
                    </Typography>
                    <button
                      onClick={() => onRemoveSeat(seat.id)}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      aria-label={`Remove seat ${seat.row}${seat.number}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Price Summary */}
        <div className="space-y-2 mb-6 pt-4 border-t border-gray-100">
          <div className="flex justify-between">
            <Typography level="sm" color="muted">
              Subtotal
            </Typography>
            <Typography level="sm" color="primary">
              ${totalPrice.toFixed(2)}
            </Typography>
          </div>
          <div className="flex justify-between">
            <Typography level="sm" color="muted">
              Service Fee
            </Typography>
            <Typography level="sm" color="primary">
              ${(totalPrice * 0.1).toFixed(2)}
            </Typography>
          </div>
          <div className="flex justify-between pt-2 border-t border-gray-200">
            <Typography level="base" weight="bold" color="primary">
              Total
            </Typography>
            <Typography level="lg" weight="bold" className="text-[#3D37F1]">
              ${(totalPrice * 1.1).toFixed(2)}
            </Typography>
          </div>
        </div>

        {/* Proceed Button */}
        <Button
          variant="purple"
          className="w-full"
          size="lg"
          disabled={selectedSeats.size === 0}
          onClick={onProceed}
        >
          Proceed to Checkout
        </Button>
      </CardContent>
    </Card>
  );
}
