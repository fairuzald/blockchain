'use client';

import {
  BookingSummary,
  EventBanner,
  EventResponse,
  TicketTierResponse,
  TierSelectionList,
} from '@/components/reservation';
import { CHECKOUT_STEPS, StepBar } from '@/components/ui/step-bar';
import {
  getApiCategories,
  getApiEventsByEventId,
  getApiEventsByEventIdTiers,
} from '@/sdk/output/sdk.gen';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

// MAIN PAGE COMPONENT

export default function ReservationPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  const [event, setEvent] = useState<EventResponse | null>(null);
  const [tiers, setTiers] = useState<TicketTierResponse[]>([]);
  const [categoryName, setCategoryName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // State for quantity-based selection: Tier ID -> Quantity
  const [selectedQuantities, setSelectedQuantities] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch event, tiers, and categories in parallel
        const [eventRes, tiersRes, categoriesRes] = await Promise.all([
          getApiEventsByEventId({ path: { eventId } }),
          getApiEventsByEventIdTiers({ path: { eventId } }),
          getApiCategories(),
        ]);

        console.log(categoriesRes.data?.data.categories);

        if (eventRes.data?.success && eventRes.data.data) {
          const loadedEvent = eventRes.data.data;

          if (new Date(loadedEvent.eventStartDateTime) <= new Date()) {
            toast.error('This event has already started');
            router.push(`/events/${eventId}`);
            return;
          }

          setEvent(loadedEvent);

          // Find category name
          if (categoriesRes.data?.data.categories) {
            const foundCat = categoriesRes.data.data.categories.find(
              c => c.id === loadedEvent.categoryId
            );
            if (foundCat) {
              setCategoryName(foundCat.name);
            }
          }
        }

        if (tiersRes.data?.success && tiersRes.data.data) {
          setTiers(tiersRes.data.data.tiers);
        }
      } catch (error) {
        console.error('Failed to fetch event data:', error);
        toast.error('Failed to load event details');
      } finally {
        setLoading(false);
      }
    };

    if (eventId) {
      fetchData();
    }
  }, [eventId, router]);

  const handleQuantityChange = useCallback(
    (tierId: string, quantity: number) => {
      if (quantity < 0) return;

      // Find the tier to check availability
      const tier = tiers.find(t => t.id === tierId);
      if (!tier) return;

      if (quantity > tier.available) {
        toast.error(`Only ${tier.available} tickets available for this tier`);
        return;
      }

      setSelectedQuantities(prev => {
        const newState = { ...prev };
        if (quantity === 0) {
          delete newState[tierId];
        } else {
          newState[tierId] = quantity;
        }
        return newState;
      });
    },
    [tiers]
  );

  const handleProceed = () => {
    // Format: tierId:quantity,tierId:quantity
    const selectionString = Object.entries(selectedQuantities)
      .map(([tierId, qty]) => `${tierId}:${qty}`)
      .join(',');

    if (!selectionString) {
      toast.error('Please select at least one ticket');
      return;
    }

    console.log('Proceeding to checkout with selection:', selectionString);
    router.push(`/events/${eventId}/checkout?selection=${selectionString}`);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-white font-sans flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-gray-500">Loading reservation details...</p>
        </div>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="min-h-screen bg-white font-sans flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Event not found</h1>
          <p className="text-gray-500 mt-2">
            The event you are looking for does not exist.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50/50 font-sans">
      {/* Step Bar */}
      <section className="pt-10 pb-4 bg-white border-b border-gray-100 mb-8 shadow-sm">
        <div className="container mx-auto px-4 md:px-16">
          <div className="flex justify-center">
            <StepBar steps={CHECKOUT_STEPS} currentStep={1} />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 md:px-16 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Ticket List - Takes up 3 columns */}
          <div className="lg:col-span-3 space-y-8">
            {/* Event Banner */}
            <EventBanner event={event} categoryName={categoryName} />

            {/* Tier Selection List (New Component) */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4 px-1">
                Select Tickets
              </h2>
              <TierSelectionList
                tiers={tiers}
                selectedQuantities={selectedQuantities}
                onQuantityChange={handleQuantityChange}
              />
            </div>
          </div>

          {/* Booking Summary - Takes up 1 column */}
          <div className="lg:col-span-1">
            <BookingSummary
              selectedQuantities={selectedQuantities}
              tiers={tiers}
              onRemoveTier={tierId => handleQuantityChange(tierId, 0)}
              onProceed={handleProceed}
              eventData={event}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
