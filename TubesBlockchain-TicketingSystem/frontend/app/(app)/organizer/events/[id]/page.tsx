'use client';

import { EventForm, EventFormValues } from '@/components/organizer/EventForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { safeApiCall } from '@/lib/api';
import { getApiCategories, getApiEventsByEventId } from '@/sdk/output/sdk.gen';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { formatEther } from 'viem';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Edit,
  Loader2,
  Lock,
  MapPin,
  Share2,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';

type EventStatus = 'DRAFT' | 'ACTIVE' | 'SOLD_OUT' | 'CANCELLED' | 'COMPLETED';

const STATUS_CONFIG: Record<
  EventStatus,
  { label: string; className: string; canEdit: boolean }
> = {
  DRAFT: {
    label: 'Draft',
    className: 'bg-yellow-500 hover:bg-yellow-600',
    canEdit: true,
  },
  ACTIVE: {
    label: 'Active',
    className: 'bg-green-500 hover:bg-green-600',
    canEdit: false,
  },
  SOLD_OUT: {
    label: 'Sold Out',
    className: 'bg-red-500 hover:bg-red-600',
    canEdit: false,
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'bg-gray-500 hover:bg-gray-600',
    canEdit: false,
  },
  COMPLETED: {
    label: 'Completed',
    className: 'bg-blue-500 hover:bg-blue-600',
    canEdit: false,
  },
};

export default function EventDetailPage() {
  const params = useParams();
  const idValue = Array.isArray(params.id) ? params.id[0] : params.id;
  const id = idValue as string;

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const result = await safeApiCall(getApiCategories(), { silent: true });
      return result?.categories || [];
    },
    staleTime: 300000,
  });

  const {
    data: event,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['organizer-event-detail', id],
    queryFn: async () => {
      if (!id) throw new Error('Event ID is required');

      const result = await safeApiCall(
        getApiEventsByEventId({ path: { eventId: id } }),
        { silent: true }
      );

      if (!result) return null;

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
            price: Number(formatEther(BigInt(t.price))), // Convert from WEI
            maxCapacity: t.maxCapacity,
            requiresSeat: t.requiresSeat,
            isActive: t.isActive,
          })) || [],
        status: result.status,
      } as EventFormValues & { id: string; status?: string };
    },
    enabled: !!id,
  });

  const getCategoryName = (categoryId: string) => {
    const category = categoriesData?.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  };

  const handleEditClick = () => {
    toast.error('Event is Locked', {
      description:
        'You cannot edit an event that is already active or completed.',
    });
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
        <p className="text-gray-500">
          The event you are looking for does not exist or has been removed.
        </p>
        <Link href="/organizer/events">
          <Button variant="outline">Back to Events</Button>
        </Link>
      </div>
    );
  }

  const statusKey = (event.status as EventStatus) || 'DRAFT';
  const statusConfig = STATUS_CONFIG[statusKey] || STATUS_CONFIG.DRAFT;
  const canEdit = statusConfig.canEdit;

  return (
    <>
      <div className="relative h-[300px] w-full bg-slate-900 overflow-hidden">
        {event.images && event.images.length > 0 && (
          <Image
            src={event.images[0]}
            alt={event.name}
            fill
            className="object-cover opacity-60 mix-blend-overlay"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-transparent to-black/30" />

        <div className="container mx-auto px-6 h-full flex flex-col justify-end pb-12 relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Link
              href="/organizer/events"
              className="text-white/80 hover:text-white transition-colors flex items-center bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
            </Link>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge className={statusConfig.className}>
                  {statusConfig.label}
                </Badge>
                <span className="text-white/80 text-sm font-medium bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm">
                  {getCategoryName(event.categoryId)}
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white mb-2 drop-shadow-lg">
                {event.name}
              </h1>
              <div className="flex items-center gap-6 text-white/90 text-sm md:text-base">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-400" />
                  {format(event.startDateTime, 'PPP')}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-pink-400" />
                  {event.venue}, {event.city}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20"
              >
                <Share2 className="w-4 h-4 mr-2" /> Share
              </Button>

              {canEdit ? (
                <Link href={`/organizer/events/${id}/edit`}>
                  <Button className="bg-white text-purple-900 hover:bg-purple-50 font-bold shadow-lg shadow-purple-900/20">
                    <Edit className="w-4 h-4 mr-2" /> Edit Event
                  </Button>
                </Link>
              ) : (
                <Button
                  className="bg-gray-500/50 text-white cursor-not-allowed border border-white/10"
                  onClick={handleEditClick}
                >
                  <Lock className="w-4 h-4 mr-2" /> Edit Locked
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 -mt-8 relative z-20 pb-20">
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-purple-900/10 border border-gray-100 p-8 md:p-12">
          <EventForm initialData={event} isView={true} hideHeader={true} />
        </div>
      </div>
    </>
  );
}
