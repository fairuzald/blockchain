'use client';

import {
  BookingSummary,
  EVENT_DATA,
  EventBanner,
  Seat,
  SeatingChart,
  TicketPriceBadges,
} from '@/components/reservation';
import { CHECKOUT_STEPS, StepBar } from '@/components/ui/step-bar';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

export default function ReservationPage() {
  const params = useParams();
  const router = useRouter();

  const [selectedSeats, setSelectedSeats] = useState<Map<string, Seat>>(
    new Map()
  );

  const handleSeatSelect = useCallback((seat: Seat) => {
    setSelectedSeats(prev => {
      const newSelection = new Map(prev);
      if (newSelection.has(seat.id)) {
        newSelection.delete(seat.id);
      } else {
        newSelection.set(seat.id, seat);
      }
      return newSelection;
    });
  }, []);

  const handleRemoveSeat = useCallback((seatId: string) => {
    setSelectedSeats(prev => {
      const newSelection = new Map(prev);
      newSelection.delete(seatId);
      return newSelection;
    });
  }, []);

  const handleProceed = () => {
    const seatIds = Array.from(selectedSeats.keys());
    console.log('Proceeding to checkout with seats:', seatIds);
    router.push(`/events/${params.id}/checkout?seats=${seatIds.join(',')}`);
  };

  const selectedSeatSet = useMemo(
    () => new Set(selectedSeats.keys()),
    [selectedSeats]
  );

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* Step Bar */}
      <section className="pt-28 pb-4">
        <div className="container mx-auto px-4 md:px-16">
          <div className="flex justify-center">
            <StepBar steps={CHECKOUT_STEPS} currentStep={1} />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 md:px-16 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Seat Map - Takes up 3 columns */}
          <div className="lg:col-span-3">
            {/* Event Banner */}
            <div className="mb-12">
              <EventBanner event={EVENT_DATA} />
            </div>

            {/* Ticket Prices */}
            <div className="mb-12">
              <TicketPriceBadges />
            </div>

            {/* Seating Chart (single component) */}
            <SeatingChart
              selectedSeats={selectedSeatSet}
              onSeatSelect={handleSeatSelect}
            />
          </div>

          {/* Booking Summary - Takes up 1 column */}
          <div className="lg:col-span-1">
            <BookingSummary
              selectedSeats={selectedSeats}
              onRemoveSeat={handleRemoveSeat}
              onProceed={handleProceed}
              eventData={EVENT_DATA}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
