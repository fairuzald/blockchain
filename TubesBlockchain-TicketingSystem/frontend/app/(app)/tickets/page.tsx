'use client';

import {
  EmptyTicketsState,
  Ticket,
  TicketCard,
  TicketFilter,
} from '@/components/tickets';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { H1, P, Typography } from '@/components/ui/typography';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Loader2,
  Search,
  SlidersHorizontal,
  Sparkles,
  Ticket as TicketIcon,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getApiTicketsUserByUserId } from '@/sdk/output/sdk.gen';
import { safeApiCall } from '@/lib/api';
import { useUser } from '@/contexts/UserContext';

// Status tabs config
const STATUS_TABS: { value: TicketFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'refunded', label: 'Refunded' },
];

// ============================================================================
// MAIN PAGE
// ============================================================================

export default function MyTicketsPage() {
  const { user, isLoading: isUserLoading } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketFilter>('all');
  const [ticketTypeFilter, setTicketTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date-desc');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Fetch tickets using React Query
  const {
    data: tickets = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['user-tickets', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const result = await safeApiCall(
        getApiTicketsUserByUserId({ path: { userId: user.id } }),
        {
          silent: true,
          errorMessage: 'Failed to load tickets',
        }
      );

      if (!result || !result.tickets) return [];

      // Transform backend data to Ticket format
      type ApiTicket = typeof result.tickets[number];
      const transformedTickets: Ticket[] = result.tickets.map((ticket: ApiTicket) => ({
        id: ticket.tokenId.toString(), // Use tokenId as id since there's no id field
        tokenId: ticket.tokenId.toString(),
        eventId: ticket.event.id,
        eventName: ticket.event.name,
        eventImage: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&q=80',
        eventDate: new Date(ticket.event.eventStartDateTime),
        venue: ticket.event.venue,
        section: ticket.tier?.tierName || 'General',
        row: '', // No row info in API response
        seat: ticket.seat ? parseInt(ticket.seat) : 0, // Change to 0 when null
        ticketType: ticket.tier?.tierName?.toLowerCase().includes('vip') ? 'vip' : 
                    ticket.tier?.tierName?.toLowerCase().includes('economic') ? 'economic' : 'standard',
        status: ticket.status === 'VALID' ? 'valid' : 
                ticket.status === 'USED' ? 'used' : 
                ticket.status === 'EXPIRED' ? 'expired' :
                ticket.status === 'CANCELLED' ? 'refunded' : 'expired',
        purchaseDate: new Date(ticket.createdAt), // Use createdAt as purchase date
        price: 0, // No price info in API response
        transferable: !ticket.isUsed, // Infer transferability from usage
        transactionHash: '', // No tx hash in API response
      }));

      return transformedTickets;
    },
    enabled: !!user?.id,
    staleTime: 30000,
    gcTime: 300000,
  });

  // Calculate counts from fetched tickets
  const ticketCounts = useMemo(() => {
    const now = new Date();
    return {
      all: tickets.length,
      upcoming: tickets.filter(
        t => t.eventDate > now && t.status === 'valid'
      ).length,
      past: tickets.filter(
        t =>
          (t.eventDate < now ||
            t.status === 'used' ||
            t.status === 'expired') &&
          t.status !== 'refunded'
      ).length,
      refunded: tickets.filter(t => t.status === 'refunded').length,
    };
  }, [tickets]);

  // Filter and sort tickets
  const filteredTickets = useMemo(() => {
    const now = new Date();

    return tickets.filter((ticket: Ticket) => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        ticket.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.tokenId.includes(searchQuery);

      // Status filter
      const matchesStatus = (() => {
        switch (statusFilter) {
          case 'upcoming':
            return ticket.eventDate > now && ticket.status === 'valid';
          case 'past':
            return (
              (ticket.eventDate < now ||
                ticket.status === 'used' ||
                ticket.status === 'expired') &&
              ticket.status !== 'refunded'
            );
          case 'refunded':
            return ticket.status === 'refunded';
          default:
            return true;
        }
      })();

      // Ticket type filter
      const matchesType =
        ticketTypeFilter === 'all' || ticket.ticketType === ticketTypeFilter;

      return matchesSearch && matchesStatus && matchesType;
    }).sort((a: Ticket, b: Ticket) => {
      switch (sortBy) {
        case 'date-asc':
          return a.eventDate.getTime() - b.eventDate.getTime();
        case 'date-desc':
          return b.eventDate.getTime() - a.eventDate.getTime();
        case 'name':
          return a.eventName.localeCompare(b.eventName);
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        default:
          return 0;
      }
    });
  }, [tickets, searchQuery, statusFilter, ticketTypeFilter, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentTickets = filteredTickets.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const activeFiltersCount = [
    ticketTypeFilter !== 'all',
    searchQuery !== '',
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchQuery('');
    setTicketTypeFilter('all');
    setSortBy('date-desc');
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Hero Section with Background Image */}
      <section className="relative py-16 px-4 md:px-16 overflow-hidden bg-white">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=2000&auto=format&fit=crop"
            alt="Concert background"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#3337BF]/90 to-[#5522CC]/90" />
        </div>

        <div className="container mx-auto relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <TicketIcon className="w-6 h-6 text-white" />
                </div>
                <H1 className="text-white text-4xl md:text-5xl">My Tickets</H1>
              </div>
              <P className="text-white/80 text-lg">
                View and manage all your purchased tickets
              </P>
            </div>

            {/* Stats */}
            <div className="flex gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-6 py-4 text-center">
                <Typography level="2xl" weight="bold" className="text-white">
                  {ticketCounts.all}
                </Typography>
                <Typography level="sm" className="text-white/70">
                  Total
                </Typography>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-6 py-4 text-center">
                <Typography level="2xl" weight="bold" className="text-white">
                  {ticketCounts.upcoming}
                </Typography>
                <Typography level="sm" className="text-white/70">
                  Upcoming
                </Typography>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filters Section */}
      <section className="container mx-auto px-4 md:px-16 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 -mt-12 relative z-10 border border-gray-100">
          {/* Status Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {STATUS_TABS.map(tab => (
              <Button
                key={tab.value}
                variant={statusFilter === tab.value ? 'purple' : 'outline'}
                onClick={() => {
                  setStatusFilter(tab.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg"
              >
                {tab.label}
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                    statusFilter === tab.value
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {ticketCounts[tab.value]}
                </span>
              </Button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by event name, venue, or token ID..."
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-12 h-12 text-base border-gray-300 focus:border-[#3D37F1] rounded-xl"
              />
            </div>
            <Button
              variant="outline"
              className="h-12 px-6 rounded-xl"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-5 h-5 mr-2" />
              More Filters
              {activeFiltersCount > 0 && (
                <span className="ml-2 bg-[#3D37F1] text-white px-2 py-0.5 rounded-full text-xs font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div className="flex flex-wrap items-end gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200 mb-6">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ticket Type
                </label>
                <Select
                  value={ticketTypeFilter}
                  onValueChange={value => {
                    setTicketTypeFilter(value);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-full h-10 rounded-lg">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="economic">Economic</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="outline"
                className="h-10 rounded-lg"
                onClick={clearFilters}
              >
                <X className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>
          )}

          {/* Results Bar */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-4 border-t border-gray-200">
            <Typography level="sm" colorStyle="muted">
              {filteredTickets.length} ticket
              {filteredTickets.length !== 1 ? 's' : ''} found
            </Typography>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px] h-10 rounded-lg">
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date-desc">Date (Latest)</SelectItem>
                <SelectItem value="date-asc">Date (Earliest)</SelectItem>
                <SelectItem value="name">Name (A-Z)</SelectItem>
                <SelectItem value="price-asc">Price (Low to High)</SelectItem>
                <SelectItem value="price-desc">Price (High to Low)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Tickets Grid */}
      <section className="container mx-auto px-4 md:px-16 py-8">
        {isLoading || isUserLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-200 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-24 bg-red-50 rounded-3xl border border-red-200">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <TicketIcon className="w-10 h-10 text-red-500" />
            </div>
            <H1 className="text-red-900 font-bold mb-2">
              Error Loading Tickets
            </H1>
            <P className="text-red-600">{error instanceof Error ? error.message : 'Failed to load tickets'}</P>
            <Button 
              onClick={() => refetch()} 
              className="mt-4"
            >
              Retry
            </Button>
          </div>
        ) : currentTickets.length === 0 ? (
          <div className="bg-gray-50 rounded-2xl">
            <EmptyTicketsState />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {currentTickets.map((ticket: Ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-12">
            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-lg disabled:opacity-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>

            <div className="flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <Button
                  key={page}
                  variant={currentPage === page ? 'purple' : 'outline'}
                  onClick={() => handlePageChange(page)}
                  className={`w-10 h-10 rounded-lg ${
                    currentPage === page ? 'shadow-md' : 'hover:bg-gray-100'
                  }`}
                >
                  {page}
                </Button>
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-lg disabled:opacity-50"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        )}

        {/* Page Info */}
        {filteredTickets.length > 0 && (
          <div className="text-center mt-6">
            <Typography level="sm" colorStyle="muted">
              Showing {startIndex + 1}-
              {Math.min(startIndex + itemsPerPage, filteredTickets.length)} of{' '}
              {filteredTickets.length} tickets
            </Typography>
          </div>
        )}

        {/* Browse Events CTA */}
        {currentTickets.length > 0 && (
          <div className="mt-12 text-center">
            <Typography level="base" colorStyle="muted" className="mb-4">
              Looking for more events?
            </Typography>
            <Link href="/events">
              <Button variant="purple" className="rounded-lg">
                <Sparkles className="w-4 h-4 mr-2" />
                Discover Events
              </Button>
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
