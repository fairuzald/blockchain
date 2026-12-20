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
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Progress } from '@/components/ui/progress';
import { H1, H3, H4, P, Typography } from '@/components/ui/typography';
import { useUser } from '@/contexts/UserContext';
import { safeApiCall } from '@/lib/api';
import {
  deleteApiEventsByEventId,
  getApiCategories,
  getApiEvents,
} from '@/sdk/output/sdk.gen';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { formatEther } from 'viem';
import {
  ArrowUpDown,
  Ban,
  Calendar,
  DollarSign,
  Edit,
  Eye,
  Filter,
  Loader2,
  MapPin,
  MoreVertical,
  Plus,
  Search,
  Tag,
  Ticket,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

// ============================================================================
// TYPES
// ============================================================================

type EventStatus = 'ACTIVE' | 'SOLD_OUT' | 'PAST' | 'CANCELLED';

interface EventDisplay {
  id: string;
  name: string;
  date: Date;
  venue: string;
  city: string;
  image: string;
  ticketsSold: number;
  capacity: number;
  revenue: number;
  status: EventStatus;
  categoryId: string;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ITEMS_PER_PAGE = 10;

// ============================================================================
// COMPONENTS
// ============================================================================

export default function ManageEventsPage() {
  const { user, isLoading: isUserLoading } = useUser();
  const queryClient = useQueryClient();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Filter/Sort state
  const [activeTab, setActiveTab] = useState<
    'ALL' | 'UPCOMING' | 'PAST' | 'CANCELLED'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('date_desc');
  const [cityFilter, setCityFilter] = useState('ALL');

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const result = await safeApiCall(getApiCategories(), {
        silent: true,
      });
      return result?.categories || [];
    },
    staleTime: 300000, // 5 minutes
  });

  // Map sort option to API parameters
  const getSortParams = () => {
    switch (sortOption) {
      case 'date_asc':
        return { sortBy: 'eventStartDateTime', sortOrder: 'asc' as const };
      case 'date_desc':
        return { sortBy: 'eventStartDateTime', sortOrder: 'desc' as const };
      case 'alpha_asc':
        return { sortBy: 'name', sortOrder: 'asc' as const };
      default:
        return { sortBy: 'eventStartDateTime', sortOrder: 'desc' as const };
    }
  };

  // Fetch events using React Query with server-side pagination
  const {
    data: eventsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      'organizer-events',
      user?.id,
      currentPage,
      sortOption,
      searchQuery,
    ],
    queryFn: async () => {
      if (!user?.id) return null;

      const sortParams = getSortParams();

      const result = await safeApiCall(
        getApiEvents({
          query: {
            organizerId: user.id,
            page: String(currentPage),
            limit: String(ITEMS_PER_PAGE),
            sortBy: sortParams.sortBy,
            sortOrder: sortParams.sortOrder,
            search: searchQuery || undefined,
          },
        }),
        {
          silent: true,
          errorMessage: 'Failed to load events',
        }
      );

      if (!result) return null;

      // Transform backend data to display format
      const transformedEvents: EventDisplay[] = (result.events || []).map(
        event => {
          const startDate = new Date(event.eventStartDateTime);
          const endDate = new Date(event.eventEndDateTime);
          const now = new Date();

          // Determine status based on dates and event data
          let status: EventStatus = 'ACTIVE';
          if (event.status === 'CANCELLED') {
            status = 'CANCELLED';
          } else if (endDate < now) {
            status = 'PAST';
          } else if (
            event.ticketsSold >=
            event.ticketsAvailable + event.ticketsSold
          ) {
            status = 'SOLD_OUT';
          }

          // Use ticketsSold from the event object directly
          const ticketsSold = event.ticketsSold || 0;
          const totalCapacity = ticketsSold + (event.ticketsAvailable || 0);

          // Calculate estimated revenue based on minimum price
          const minPrice = event.minPrice
            ? parseFloat(formatEther(BigInt(event.minPrice)))
            : 0;
          const revenue = ticketsSold * minPrice;

          return {
            id: event.id,
            name: event.name,
            date: startDate,
            venue: event.venue,
            city: event.city,
            image:
              event.images?.[0]?.url ||
              'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80',
            ticketsSold,
            capacity: totalCapacity,
            revenue,
            status,
            categoryId: event.categoryId,
          };
        }
      );

      return {
        events: transformedEvents,
        pagination: result.pagination as PaginationInfo,
      };
    },
    enabled: !!user?.id,
    staleTime: 30000,
    gcTime: 300000,
  });

  const events = eventsResponse?.events || [];
  const pagination = eventsResponse?.pagination || {
    page: 1,
    limit: ITEMS_PER_PAGE,
    total: 0,
    totalPages: 0,
  };

  // Delete event mutation
  const deleteMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return await safeApiCall(
        deleteApiEventsByEventId({ path: { eventId } }),
        {
          successMessage: 'Event cancelled successfully',
          errorMessage: 'Failed to cancel event',
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
    },
  });

  // Handle event cancellation
  const handleCancelEvent = (eventId: string, eventName: string) => {
    if (
      !confirm(
        `Are you sure you want to cancel "${eventName}"? This action cannot be undone.`
      )
    ) {
      return;
    }
    deleteMutation.mutate(eventId);
  };

  // Extract cities from fetched events for filter
  const cities = Array.from(new Set(events.map(e => e.city)));

  // Client-side filtering for tabs and city (since API doesn't support status filtering for our custom statuses)
  const filtered = events.filter(event => {
    // Tab Filter
    if (
      activeTab === 'UPCOMING' &&
      (event.status === 'PAST' || event.status === 'CANCELLED')
    )
      return false;
    if (activeTab === 'PAST' && event.status !== 'PAST') return false;
    if (activeTab === 'CANCELLED' && event.status !== 'CANCELLED') return false;

    // City Filter
    if (cityFilter !== 'ALL' && event.city !== cityFilter) return false;

    return true;
  });

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle search with debounce effect via state reset
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to first page on search
  };

  // Generate pagination items
  const renderPaginationItems = () => {
    const items: React.ReactNode[] = [];
    const { totalPages } = pagination;
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              href="#"
              onClick={e => {
                e.preventDefault();
                handlePageChange(i);
              }}
              isActive={currentPage === i}
              className={
                currentPage === i
                  ? 'bg-[#3D37F1] text-white hover:bg-[#3D37F1] border-[#3D37F1]'
                  : ''
              }
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }
    } else {
      // Show first page
      items.push(
        <PaginationItem key={1}>
          <PaginationLink
            href="#"
            onClick={e => {
              e.preventDefault();
              handlePageChange(1);
            }}
            isActive={currentPage === 1}
            className={
              currentPage === 1
                ? 'bg-[#3D37F1] text-white hover:bg-[#3D37F1] border-[#3D37F1]'
                : ''
            }
          >
            1
          </PaginationLink>
        </PaginationItem>
      );

      // Show ellipsis if needed
      if (currentPage > 3) {
        items.push(
          <PaginationItem key="ellipsis-start">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }

      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              href="#"
              onClick={e => {
                e.preventDefault();
                handlePageChange(i);
              }}
              isActive={currentPage === i}
              className={
                currentPage === i
                  ? 'bg-[#3D37F1] text-white hover:bg-[#3D37F1] border-[#3D37F1]'
                  : ''
              }
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }

      // Show ellipsis if needed
      if (currentPage < totalPages - 2) {
        items.push(
          <PaginationItem key="ellipsis-end">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }

      // Show last page
      items.push(
        <PaginationItem key={totalPages}>
          <PaginationLink
            href="#"
            onClick={e => {
              e.preventDefault();
              handlePageChange(totalPages);
            }}
            isActive={currentPage === totalPages}
            className={
              currentPage === totalPages
                ? 'bg-[#3D37F1] text-white hover:bg-[#3D37F1] border-[#3D37F1]'
                : ''
            }
          >
            {totalPages}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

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
                onClick={() => {
                  setActiveTab(tab as typeof activeTab);
                  setCurrentPage(1);
                }}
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
                onChange={e => handleSearchChange(e.target.value)}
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
                  onValueChange={val => {
                    setCityFilter(val);
                    setCurrentPage(1);
                  }}
                >
                  <DropdownMenuRadioItem value="ALL">
                    All Cities
                  </DropdownMenuRadioItem>
                  {cities.map((city: string) => (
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
                  onValueChange={val => {
                    setSortOption(val);
                    setCurrentPage(1);
                  }}
                >
                  <DropdownMenuRadioItem value="date_desc">
                    Newest First
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="date_asc">
                    Oldest First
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
        {isLoading || isUserLoading ? (
          <div className="grid grid-cols-1 gap-6">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="bg-white/50 rounded-3xl p-5 border border-gray-200 animate-pulse"
              >
                <div className="flex flex-col lg:flex-row gap-6">
                  <div className="w-full lg:w-48 h-32 bg-gray-200 rounded-2xl"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-24 bg-red-50 rounded-3xl border border-red-200">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-10 h-10 text-red-500" />
            </div>
            <H3 className="text-red-900 font-bold mb-2 text-xl">
              Error Loading Events
            </H3>
            <P className="text-red-600">
              {error instanceof Error ? error.message : 'Failed to load events'}
            </P>
            <Button
              onClick={() => refetch()}
              className="mt-4 bg-red-600 hover:bg-red-700 text-white"
            >
              Retry
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6">
              {filtered.map(event => (
                <OrganizerEventCard
                  key={event.id}
                  event={event}
                  categoryName={
                    categoriesData?.find(
                      (c: { id: string; name: string }) =>
                        c.id === event.categoryId
                    )?.name
                  }
                  onCancel={handleCancelEvent}
                  isDeleting={
                    deleteMutation.isPending &&
                    deleteMutation.variables === event.id
                  }
                />
              ))}

              {filtered.length === 0 && (
                <div className="text-center py-24 bg-white/50 rounded-3xl border border-dashed border-gray-200/50 backdrop-blur-sm">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <Calendar className="w-10 h-10 text-gray-300" />
                  </div>
                  <H3 className="text-gray-900 font-bold mb-2" align={'center'}>
                    No Events Found
                  </H3>
                  <P className="text-gray-500" align={'center'}>
                    Try adjusting your filters or search query.
                  </P>
                </div>
              )}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-12">
                <Pagination>
                  <PaginationContent className="gap-2">
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={e => {
                          e.preventDefault();
                          if (currentPage > 1)
                            handlePageChange(currentPage - 1);
                        }}
                        className={
                          currentPage === 1
                            ? 'pointer-events-none opacity-50'
                            : 'cursor-pointer'
                        }
                      />
                    </PaginationItem>

                    {renderPaginationItems()}

                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={e => {
                          e.preventDefault();
                          if (currentPage < pagination.totalPages)
                            handlePageChange(currentPage + 1);
                        }}
                        className={
                          currentPage === pagination.totalPages
                            ? 'pointer-events-none opacity-50'
                            : 'cursor-pointer'
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>

                {/* Pagination Info */}
                <div className="text-center mt-4">
                  <Typography level="sm" className="text-gray-500">
                    Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} -{' '}
                    {Math.min(currentPage * ITEMS_PER_PAGE, pagination.total)}{' '}
                    of {pagination.total} events
                  </Typography>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function OrganizerEventCard({
  event,
  categoryName,
  onCancel,
  isDeleting,
}: {
  event: EventDisplay;
  categoryName?: string;
  onCancel?: (eventId: string, eventName: string) => void;
  isDeleting?: boolean;
}) {
  const salesPercentage =
    event.capacity > 0
      ? Math.round((event.ticketsSold / event.capacity) * 100)
      : 0;

  // Status Styling
  const statusStyles = {
    ACTIVE: 'bg-green-100 text-green-700 border-green-200',
    SOLD_OUT: 'bg-red-100 text-red-700 border-red-200',
    PAST: 'bg-gray-100 text-gray-600 border-gray-200',
    CANCELLED: 'bg-orange-100 text-orange-700 border-orange-200',
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}K`;
    }
    return value.toLocaleString('id-ID');
  };

  return (
    <div className="group relative bg-gray-50 backdrop-blur-md rounded-3xl p-5 border border-white shadow-lg shadow-purple-900/5 hover:shadow-2xl hover:shadow-purple-900/10 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Top Gradient Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-[#3D37F1] via-[#F5167E] to-[#3D37F1] opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
        {/* Image Thumbnail */}
        <div className="relative w-full lg:w-48 h-32 rounded-2xl overflow-hidden shrink-0 shadow-md">
          <Image
            src={event.image}
            alt={event.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent lg:hidden" />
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
              {categoryName && (
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-purple-500" />
                  <span className="truncate">{categoryName}</span>
                </div>
              )}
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
            <div className="flex items-center gap-2 p-2 bg-linear-to-r from-green-50 to-transparent rounded-lg -ml-2">
              <div className="p-1 bg-white rounded-full shadow-sm text-green-600">
                <DollarSign className="w-4 h-4" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                {formatCurrency(event.revenue)}
              </span>
            </div>
            <span className="text-xs text-gray-400 mt-1 pl-1">ETH (Gross)</span>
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
              <Link href={`/organizer/events/${event.id}/edit`}>
                <DropdownMenuItem className="cursor-pointer py-2.5">
                  <Edit className="w-4 h-4 mr-2 text-gray-500" /> Edit Event
                </DropdownMenuItem>
              </Link>

              <DropdownMenuItem
                onClick={() => onCancel?.(event.id, event.name)}
                disabled={isDeleting}
                className="cursor-pointer py-2.5 text-red-600 focus:text-red-600 focus:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Ban className="w-4 h-4 mr-2" />
                )}
                {isDeleting ? 'Cancelling...' : 'Cancel Event'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
