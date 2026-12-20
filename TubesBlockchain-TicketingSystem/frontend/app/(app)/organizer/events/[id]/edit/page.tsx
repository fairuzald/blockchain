'use client';

import {
  EventForm,
  EventFormValues,
  TicketTier,
} from '@/components/organizer/EventForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { safeApiCall } from '@/lib/api';
import {
  deleteApiEventsTiersByTierId,
  getApiEventsByEventId,
  patchApiEventsByEventId,
  patchApiEventsTiersByTierId,
  postApiEventsByEventIdTiers,
} from '@/sdk/output/sdk.gen';
import type { PatchApiEventsByEventIdData } from '@/sdk/output/types.gen';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const idValue = Array.isArray(params.id) ? params.id[0] : params.id;
  const eventId = idValue as string;

  const {
    data: event,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['organizer-event-detail', eventId],
    queryFn: async () => {
      if (!eventId) throw new Error('Event ID is required');

      const result = await safeApiCall(
        getApiEventsByEventId({ path: { eventId } }),
        { silent: true }
      );

      if (!result) return null;

      if (result.status !== 'DRAFT') {
        const title = 'Editing Restricted';
        const msg =
          'Only draft events can be edited. This event is currently ' +
          result.status;
        toast.error(title, { description: msg });
        throw new Error(msg);
      }

      return {
        id: result.id,
        name: result.name,
        description: result.description || '',
        categoryId: result.categoryId,
        venue: result.venue,
        city: result.city,
        address: result.address || '',
        startDateTime: new Date(result.eventStartDateTime),
        endDateTime: new Date(result.eventEndDateTime),
        taxRate: result.taxRate ? Number(result.taxRate) / 100 : 0,
        isPublished: result.status === 'ACTIVE',
        images:
          result.images
            ?.sort((a, b) => a.displayOrder - b.displayOrder)
            .map(i => i.url) || [],
        ticketTiers:
          result.tiers?.map(t => ({
            id: t.id,
            tierName: t.tierName,
            description: t.description || undefined,
            price: Number(t.price) / 1e18,
            maxCapacity: t.maxCapacity,
            requiresSeat: t.requiresSeat,
            isActive: t.isActive,
          })) || [],
        status: result.status,
      } as EventFormValues & { id: string; status?: string };
    },
    enabled: !!eventId,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: EventFormValues) => {
      const payload: PatchApiEventsByEventIdData['body'] = {
        name: data.name,
        description: data.description,
        venue: data.venue,
        city: data.city,
        address: data.address,
        categoryId: data.categoryId,
        eventStartDateTime: data.startDateTime.toISOString(),
        eventEndDateTime: data.endDateTime.toISOString(),
        taxRate: String(Math.round(data.taxRate * 100)),
      };

      const eventResult = await safeApiCall(
        patchApiEventsByEventId({
          path: { eventId },
          body: payload,
        }),
        { silent: true }
      );

      if (!eventResult) {
        throw new Error('Failed to update event details');
      }

      const tiers = data.ticketTiers as TicketTier[];

      for (const tier of tiers) {
        if (tier._isDeleted && tier.id) {
          await safeApiCall(
            deleteApiEventsTiersByTierId({
              path: { tierId: tier.id },
            }),
            { silent: true }
          );
        } else if (tier._isNew) {
          await safeApiCall(
            postApiEventsByEventIdTiers({
              path: { eventId },
              body: {
                tierName: tier.tierName,
                description: tier.description,
                price: String(Math.round(tier.price * 1e18)),
                maxCapacity: tier.maxCapacity,
                requiresSeat: tier.requiresSeat,
              },
            }),
            { silent: true }
          );
        } else if (tier.id) {
          await safeApiCall(
            patchApiEventsTiersByTierId({
              path: { tierId: tier.id },
              body: {
                tierName: tier.tierName,
                description: tier.description,
                price: String(Math.round(tier.price * 1e18)),
                maxCapacity: tier.maxCapacity,
                requiresSeat: tier.requiresSeat,
              },
            }),
            { silent: true }
          );
        }
      }

      return eventResult;
    },
    onSuccess: () => {
      toast.success('Event updated successfully!');
      queryClient.invalidateQueries({
        queryKey: ['organizer-event-detail', eventId],
      });
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
      router.push(`/organizer/events/${eventId}`);
    },
    onError: err => {
      toast.error('Failed to update event');
      console.error('Update failed:', err);
    },
  });

  const handleSubmit = (data: EventFormValues) => {
    updateMutation.mutate(data);
  };

  const handleCancel = () => {
    router.push(`/organizer/events/${eventId}`);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin text-purple-600" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-gray-50 text-center">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h1 className="text-2xl font-bold text-gray-900">Event Not Found</h1>
        <p className="text-gray-500 max-w-md mx-auto">
          {(error as Error)?.message ===
          'Only draft events can be edited. This event is currently ACTIVE'
            ? 'This event is already active and cannot be edited.'
            : 'The event you are looking for does not exist or you do not have permission to edit it.'}
        </p>
        <Link href="/organizer/events">
          <Button variant="outline">Back to Events</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="relative h-[250px] w-full bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#3D37F1] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#F5167E] rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="container mx-auto px-6 h-full flex flex-col justify-center relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-4">
              <Link
                href={`/organizer/events/${eventId}`}
                className="inline-flex items-center text-white/60 hover:text-white transition-colors mb-2"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Event
              </Link>
              <div className="flex items-center gap-4">
                <h1 className="text-4xl md:text-5xl font-black text-white">
                  Edit Event
                </h1>
                <Badge
                  variant="outline"
                  className="border-white/30 text-white bg-white/10 px-3 py-1"
                >
                  {event.isPublished ? 'Published' : 'Draft'}
                </Badge>
              </div>
              <p className="text-white/60 max-w-lg">
                Update your event details, ticket tiers, and more. Changes will
                be saved to the database.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 -mt-10 relative z-20 pb-20">
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-purple-900/10 border border-gray-100 p-8 md:p-12">
          <EventForm
            initialData={event}
            isEdit={true}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={updateMutation.isPending}
            hideHeader={true}
          />
        </div>
      </div>
    </>
  );
}
