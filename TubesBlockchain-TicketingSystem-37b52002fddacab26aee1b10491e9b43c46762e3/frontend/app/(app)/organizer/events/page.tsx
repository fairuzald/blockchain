'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { H1, H3, H4, P, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import {
  ArrowUpDown,
  Ban,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Edit,
  Eye,
  Filter,
  MapPin,
  MoreVertical,
  Plus,
  Search,
  Ticket,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

// ============================================================================
// MOCK DATA
// ============================================================================

const MY_EVENTS = [
  {
    id: '1',
    name: 'Taylor Swift: The Eras Tour',
    date: new Date('2026-06-15T19:00:00'),
    venue: 'Gelora Bung Karno',
    city: 'Jakarta',
    image:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80',
    ticketsSold: 45000,
    capacity: 50000,
    revenue: 12500000000, // IDR
    status: 'ACTIVE',
  },
  {
    id: '2',
    name: 'TechCrunch Disrupt 2026',
    date: new Date('2026-08-20T09:00:00'),
    venue: 'ICE BSD',
    city: 'Tangerang',
    image:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80',
    ticketsSold: 1200,
    capacity: 5000,
    revenue: 600000000,
    status: 'ACTIVE',
  },
  {
    id: '3',
    name: 'Coldplay: Music of the Spheres',
    date: new Date('2025-11-15T19:00:00'),
    venue: 'Stadion Utama',
    city: 'Jakarta',
    image:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80',
    ticketsSold: 60000,
    capacity: 60000,
    revenue: 18000000000,
    status: 'SOLD_OUT',
  },
  {
    id: '4',
    name: 'Blockchain Summit 2025',
    date: new Date('2025-12-05T09:00:00'),
    venue: 'Ritz Carlton',
    city: 'Bali',
    image:
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80',
    ticketsSold: 500,
    capacity: 500,
    revenue: 250000000,
    status: 'PAST',
  },
  {
    id: '5',
    name: 'Local Indie Fest',
    date: new Date('2026-09-01T16:00:00'),
    venue: 'Lapangan Parkir Timur',
    city: 'Jakarta',
    image:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80',
    ticketsSold: 0,
    capacity: 2000,
    revenue: 0,
    status: 'CANCELLED',
  },
];

const CITIES = Array.from(new Set(MY_EVENTS.map(e => e.city)));

// ============================================================================
// COMPONENTS
// ============================================================================

export default function ManageEventsPage() {
  const [activeTab, setActiveTab] = useState<
    'ALL' | 'UPCOMING' | 'PAST' | 'CANCELLED'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('date_desc');
  const [cityFilter, setCityFilter] = useState('ALL');

  // Filtering Logic
  let filtered = MY_EVENTS.filter(event => {
    // Tab Filter
    if (
      activeTab === 'UPCOMING' &&
      (event.status === 'PAST' || event.status === 'CANCELLED')
    )
      return false;
    if (activeTab === 'PAST' && event.status !== 'PAST') return false;
    if (activeTab === 'CANCELLED' && event.status !== 'CANCELLED') return false;

    // Search Filter
    if (
      searchQuery &&
      !event.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;

    // City Filter
    if (cityFilter !== 'ALL' && event.city !== cityFilter) return false;

    return true;
  });

  // Sorting Logic
  filtered = filtered.sort((a, b) => {
    switch (sortOption) {
      case 'date_asc':
        return a.date.getTime() - b.date.getTime();
      case 'date_desc':
        return b.date.getTime() - a.date.getTime();
      case 'revenue_desc':
        return b.revenue - a.revenue;
      case 'sales_desc':
        return b.ticketsSold - a.ticketsSold;
      case 'alpha_asc':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  return (
    <div className="bg-gray-50/10 font-sans relative pb-20">
      {/* Decorative BG */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-[#3D37F1]/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] bg-[#F5167E]/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 container mx-auto px-4 md:px-8 py-10 max-w-7xl">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/50 border border-purple-200 text-[#3D37F1] text-xs font-bold uppercase tracking-wider mb-3">
              <Ticket className="w-3 h-3" /> Organizer Dashboard
            </div>
            <H1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
              Manage Events
            </H1>
            <Typography level="base" className="text-gray-500 mt-2 max-w-lg">
              Track your portfolio performance.{' '}
              <span className="text-[#3D37F1] font-semibold">
                Real-time sales data
              </span>{' '}
              from the blockchain.
            </Typography>
          </div>
          <Link href="/organizer/events/create">
            <Button className="bg-[#3D37F1] hover:bg-[#322DC2] text-white rounded-2xl px-6 h-12 shadow-xl shadow-purple-500/20 font-bold transition-all hover:scale-105 active:scale-95">
              <Plus className="w-5 h-5 mr-2" /> Create New Event
            </Button>
          </Link>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-4 mb-8 bg-white/70 backdrop-blur-xl p-2 rounded-3xl border border-white shadow-xl shadow-purple-900/5 sticky top-24 z-30 transition-all">
          {/* Tabs */}
          <div className="flex p-1.5 bg-gray-100/50 rounded-2xl w-full lg:w-auto overflow-x-auto">
            {['ALL', 'UPCOMING', 'PAST', 'CANCELLED'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`flex-1 lg:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-white text-[#3D37F1] shadow-lg shadow-purple-900/10 scale-100'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
                }`}
              >
                {tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search events..."
                className="pl-10 h-11 bg-white/50 border-gray-200 focus:bg-white focus:border-[#3D37F1] transition-all rounded-xl"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className={`h-11 px-4 rounded-xl border-gray-200 text-gray-600 hover:text-[#3D37F1] hover:bg-purple-50 bg-white/50 ${
                    cityFilter !== 'ALL'
                      ? 'text-[#3D37F1] border-[#3D37F1]/30 bg-purple-50'
                      : ''
                  }`}
                >
                  <Filter className="w-4 h-4 mr-2" /> Filter
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl">
                <DropdownMenuLabel>Filter by City</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={cityFilter}
                  onValueChange={setCityFilter}
                >
                  <DropdownMenuRadioItem value="ALL">
                    All Cities
                  </DropdownMenuRadioItem>
                  {CITIES.map(city => (
                    <DropdownMenuRadioItem key={city} value={city}>
                      {city}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Sort Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-11 px-4 rounded-xl border-gray-200 text-gray-600 hover:text-[#3D37F1] hover:bg-purple-50 bg-white/50"
                >
                  <ArrowUpDown className="w-4 h-4 mr-2" /> Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl">
                <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={sortOption}
                  onValueChange={setSortOption}
                >
                  <DropdownMenuRadioItem value="date_desc">
                    Newest First
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="date_asc">
                    Oldest First
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="revenue_desc">
                    Highest Revenue
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="sales_desc">
                    Most Tickets Sold
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="alpha_asc">
                    Name (A-Z)
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 gap-6">
          {filtered.map(event => (
            <OrganizerEventCard key={event.id} event={event} />
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-24 bg-white/50 rounded-3xl border border-dashed border-gray-200/50 backdrop-blur-sm">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Calendar className="w-10 h-10 text-gray-300" />
              </div>
              <H3 className="text-gray-900 font-bold mb-2 text-xl">
                No Events Found
              </H3>
              <P className="text-gray-500">
                Try adjusting your filters or search query.
              </P>
            </div>
          )}
        </div>

        {/* Pagination Mock */}
        {filtered.length > 0 && (
          <div className="flex justify-center mt-12 gap-2">
            <Button
              variant="outline"
              className="w-10 h-10 p-0 rounded-xl"
              disabled
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button className="w-10 h-10 p-0 rounded-xl bg-[#3D37F1] text-white hover:bg-[#3D37F1] shadow-lg shadow-purple-500/30">
              1
            </Button>
            <Button variant="outline" className="w-10 h-10 p-0 rounded-xl">
              2
            </Button>
            <Button variant="outline" className="w-10 h-10 p-0 rounded-xl">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function OrganizerEventCard({ event }: { event: (typeof MY_EVENTS)[0] }) {
  const salesPercentage = Math.round(
    (event.ticketsSold / event.capacity) * 100
  );

  // Status Styling
  const statusStyles = {
    ACTIVE: 'bg-green-100 text-green-700 border-green-200',
    SOLD_OUT: 'bg-red-100 text-red-700 border-red-200',
    PAST: 'bg-gray-100 text-gray-600 border-gray-200',
    CANCELLED: 'bg-orange-100 text-orange-700 border-orange-200',
  };

  return (
    <div className="group relative bg-gray-50 backdrop-blur-md rounded-3xl p-5 border border-white shadow-lg shadow-purple-900/5 hover:shadow-2xl hover:shadow-purple-900/10 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Top Gradient Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#3D37F1] via-[#F5167E] to-[#3D37F1] opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
        {/* Image Thumbnail */}
        <div className="relative w-full lg:w-48 h-32 rounded-2xl overflow-hidden flex-shrink-0 shadow-md">
          <Image
            src={event.image}
            alt={event.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent lg:hidden" />
          <Badge
            className={`absolute bottom-2 left-2 ${
              statusStyles[event.status as keyof typeof statusStyles]
            } border-0 shadow-lg backdrop-blur-md`}
          >
            {event.status.replace('_', ' ')}
          </Badge>
        </div>

        {/* Content info */}
        <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          {/* Metadata */}
          <div className="lg:col-span-2 space-y-2">
            <div className="hidden lg:flex mb-2">
              <Badge
                className={`${
                  statusStyles[event.status as keyof typeof statusStyles]
                } border-0`}
              >
                {event.status.replace('_', ' ')}
              </Badge>
            </div>
            <H4 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-[#3D37F1] transition-colors cursor-pointer">
              {event.name}
            </H4>
            <div className="flex flex-col gap-1 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#F5167E]" />
                <span>
                  {format(event.date, 'PPP')} • {format(event.date, 'p')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#3D37F1]" />
                <span className="truncate">
                  {event.venue}, {event.city}
                </span>
              </div>
            </div>
          </div>

          {/* Stats: Sales */}
          <div className="flex flex-col justify-center">
            <div className="flex justify-between items-end mb-2">
              <span className="text-xs font-bold text-gray-400 uppercase">
                Sales
              </span>
              <span className="text-sm font-bold text-gray-900">
                {salesPercentage}%
              </span>
            </div>
            <Progress value={salesPercentage} className="h-2 bg-gray-100" />
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>
                {event.ticketsSold.toLocaleString()} /{' '}
                {event.capacity.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Stats: Revenue */}
          <div className="flex flex-col justify-center pl-0 lg:pl-6 border-l-0 lg:border-l border-gray-100">
            <span className="text-xs font-bold text-gray-400 uppercase mb-1">
              Total Revenue
            </span>
            <div className="flex items-center gap-2 p-2 bg-gradient-to-r from-green-50 to-transparent rounded-lg -ml-2">
              <div className="p-1 bg-white rounded-full shadow-sm text-green-600">
                <DollarSign className="w-4 h-4" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                {(event.revenue / 1000000).toLocaleString()}M
              </span>
            </div>
            <span className="text-xs text-gray-400 mt-1 pl-1">IDR (Gross)</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex lg:flex-col gap-2 w-full lg:w-auto mt-4 lg:mt-0 lg:ml-auto border-t lg:border-t-0 border-gray-100 pt-4 lg:pt-0">
          <Link href={`/organizer/events/${event.id}`} className="flex-1">
            <Button
              variant="outline"
              className="w-full justify-start lg:justify-center rounded-xl border-gray-200 hover:bg-purple-50 hover:text-[#3D37F1] hover:border-purple-200 transition-colors"
            >
              <Eye className="w-4 h-4 mr-2" /> Details
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-10 w-10 p-0 rounded-xl hover:bg-white hover:shadow-md transition-all"
              >
                <MoreVertical className="w-5 h-5 text-gray-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 rounded-xl shadow-xl shadow-purple-900/10 border-gray-100"
            >
              <DropdownMenuItem className="cursor-pointer py-2.5">
                <Edit className="w-4 h-4 mr-2 text-gray-500" /> Edit Event
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer py-2.5">
                <BarChart3 className="w-4 h-4 mr-2 text-gray-500" /> View
                Analytics
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer py-2.5 text-red-600 focus:text-red-600 focus:bg-red-50">
                <Ban className="w-4 h-4 mr-2" /> Cancel Event
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
