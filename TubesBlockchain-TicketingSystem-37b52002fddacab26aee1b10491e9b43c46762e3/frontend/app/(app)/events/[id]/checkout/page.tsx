'use client';

import {
  CountdownTimer,
  PaymentForm,
  PaymentFormValues,
  TicketItem,
  TicketList,
} from '@/components/checkout';
import { CHECKOUT_STEPS, StepBar } from '@/components/ui/step-bar';
import { H4, Muted } from '@/components/ui/typography';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

// Mock ticket data based on selected seats (in production, this would come from session/API)
const MOCK_TICKETS: TicketItem[] = [
  {
    id: 'ticket-1',
    eventName: 'Taylor Swift: The Eras Tour',
    eventImage:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
    date: new Date('2026-06-04T20:00:00'),
    ticketType: 'vip',
    section: 'Section 1',
    row: 'D',
    seat: 105,
    price: 399,
  },
  {
    id: 'ticket-2',
    eventName: 'Taylor Swift: The Eras Tour',
    eventImage:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
    date: new Date('2026-06-04T20:00:00'),
    ticketType: 'vip',
    section: 'Section 1',
    row: 'D',
    seat: 106,
    price: 399,
  },
];

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);

  // In production, parse seat IDs from URL and fetch ticket details
  // const seatIds = searchParams.get('seats')?.split(',') || [];

  const handleTimerExpire = useCallback(() => {
    // Redirect back to reservation page when timer expires
    alert('Your reservation time has expired. Please select your seats again.');
    router.push(`/events/${params.id}/reservation`);
  }, [params.id, router]);

  const handleSubmit = async (formData: PaymentFormValues) => {
    setIsLoading(true);

    try {
      // In production, this would submit to your payment API
      console.log('Processing payment:', formData);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Redirect to success page
      alert('Payment successful! Redirecting to your tickets...');
      router.push(`/events/${params.id}/confirmation`);
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* Step Bar */}
      <section className="pt-28 pb-4">
        <div className="container mx-auto px-4 md:px-16">
          <div className="flex justify-center">
            <StepBar steps={CHECKOUT_STEPS} currentStep={2} />
          </div>
        </div>
      </section>

      {/* Page Header */}
      <section className="pt-8 pb-8">
        <div className="container mx-auto px-4 md:px-16">
          <div className="flex flex-col items-center gap-1 text-center">
            <H4 color="primary">Checkout</H4>
            <Muted>Fill Out Necessary Information here.</Muted>
          </div>

          {/* Countdown Timer */}
          <div className="flex justify-center mt-6">
            <CountdownTimer initialMinutes={10} onExpire={handleTimerExpire} />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 md:px-16 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Left Column - Ticket List */}
          <div>
            <TicketList tickets={MOCK_TICKETS} serviceFeePerTicket={1.0} />
          </div>

          {/* Right Column - Payment Form */}
          <div>
            <PaymentForm onSubmit={handleSubmit} isLoading={isLoading} />
          </div>
        </div>
      </section>
    </main>
  );
}
