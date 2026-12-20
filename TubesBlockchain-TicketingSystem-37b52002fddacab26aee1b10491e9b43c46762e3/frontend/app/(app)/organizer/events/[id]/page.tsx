'use client';
import { EventForm, EventFormValues } from '@/components/organizer/EventForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, Edit, MapPin, Share2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';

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

export default function EventDetailPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <>
      {/* HERO HERO HERO */}
      <div className="relative h-[500px] w-full bg-slate-900 bg-gray-50">
        <Image
          src={MOCK_EVENT.images?.[0] || ''}
          alt="Event Cover"
          fill
          className="object-cover opacity-60"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-transparent to-black/60" />

        <div className="container mx-auto px-6 h-full flex flex-col justify-end pb-32 relative z-10">
          <div className="flex justify-between items-end">
            <div className="space-y-4 max-w-3xl">
              <Link
                href="/organizer/events"
                className="inline-flex items-center text-white/80 hover:text-white transition-colors mb-2 bg-black/20 hover:bg-black/40 px-4 py-2 rounded-full backdrop-blur-sm"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
              </Link>

              <div className="flex gap-3">
                <Badge className="bg-[#3D37F1] hover:bg-[#3D37F1] border-0 text-white px-3 py-1">
                  Music
                </Badge>
                <Badge className="bg-green-500 hover:bg-green-600 border-0 text-white px-3 py-1">
                  Active
                </Badge>
              </div>

              <h1 className="text-5xl md:text-6xl font-black text-white leading-tight drop-shadow-xl">
                {MOCK_EVENT.name}
              </h1>

              <div className="flex items-center gap-6 text-white/90 text-lg font-medium">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#F5167E]" /> June 15, 2026
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#3D37F1]" /> Jakarta,
                  Indonesia
                </div>
              </div>
            </div>

            <div className="hidden md:flex flex-col gap-3">
              <div className="flex gap-3">
                <Link href={`/organizer/events/${id}/edit`}>
                  <Button className="bg-white text-slate-900 hover:bg-gray-100 rounded-xl h-12 px-6 font-bold shadow-xl">
                    <Edit className="w-4 h-4 mr-2" /> Edit Event
                  </Button>
                </Link>
                <Button className="bg-[#F5167E] text-white hover:bg-[#d6136e] rounded-xl h-12 px-6 font-bold shadow-xl border border-white/20">
                  <Share2 className="w-4 h-4 mr-2" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* OVERLAPPING CONTENT */}
      <div className="container mx-auto px-6 -mt-20 relative z-20 pb-20">
        <EventForm initialData={MOCK_EVENT} isView={true} hideHeader={true} />
      </div>
    </>
  );
}
