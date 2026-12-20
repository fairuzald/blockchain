'use client';
import { EventForm, EventFormValues } from '@/components/organizer/EventForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Ban, Eye } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';

// Mock Data
const MOCK_EVENT: EventFormValues = {
  name: 'Taylor Swift: The Eras Tour',
  description:
    'The Eras Tour is the ongoing sixth headlining concert tour by American singer-songwriter Taylor Swift...',
  categoryId: 'music',
  venue: 'Gelora Bung Karno',
  city: 'Jakarta',
  address:
    'Jl. Pintu Satu Senayan, Gelora, Kecamatan Tanah Abang, Kota Jakarta Pusat',
  startDateTime: new Date('2026-06-15T19:00:00'),
  endDateTime: new Date('2026-06-15T22:30:00'),
  taxRate: 11,
  isPublished: true,
  images: [
    'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80',
  ],
  ticketTiers: [
    {
      tierName: 'VIP Package',
      price: 5000000,
      maxCapacity: 500,
      requiresSeat: true,
    },
    {
      tierName: 'Cat 1 - Standing',
      price: 2500000,
      maxCapacity: 2000,
      requiresSeat: false,
    },
    {
      tierName: 'Cat 2 - Seated',
      price: 1500000,
      maxCapacity: 5000,
      requiresSeat: true,
    },
  ],
};

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const handleSubmit = (data: EventFormValues) => {
    console.log('Updating event:', data);
    toast.success('Event updated successfully!');
    router.push(`/organizer/events/${id}`);
  };

  return (
    <>
      {/* EDIT MODE HERO */}
      <div className="relative h-[400px] w-full bg-slate-900 overflow-hidden bg-gray-50">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#3D37F1] rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#F5167E] rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="container mx-auto px-6 h-full flex flex-col justify-center relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="space-y-4">
              <Link
                href={`/organizer/events/${id}`}
                className="inline-flex items-center text-white/60 hover:text-white transition-colors mb-2"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Discard Changes
              </Link>
              <div className="flex items-center gap-4">
                <h1 className="text-4xl md:text-5xl font-black text-white">
                  Edit Event
                </h1>
                <Badge
                  variant="outline"
                  className="border-white/30 text-white bg-white/10 px-3 py-1"
                >
                  Draft Mode
                </Badge>
              </div>
              <p className="text-white/70 max-w-xl text-lg">
                Update your event details, ticket tiers, and media. Changes will
                be reflected immediately after saving.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                className="text-white hover:bg-white/10 h-12 px-6 rounded-xl"
              >
                <Eye className="w-5 h-5 mr-2" /> Preview
              </Button>
              <Button
                variant="destructive"
                className="bg-red-500/10 text-red-200 hover:bg-red-500/20 border border-red-500/20 h-12 px-6 rounded-xl"
              >
                <Ban className="w-5 h-5 mr-2" /> Cancel Event
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* FORM CONTAINER */}
      <div className="container mx-auto px-6 -mt-24 relative z-20 pb-20">
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-purple-900/10 border border-gray-100 p-8 md:p-12">
          <EventForm
            initialData={MOCK_EVENT}
            isEdit={true}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </>
  );
}
