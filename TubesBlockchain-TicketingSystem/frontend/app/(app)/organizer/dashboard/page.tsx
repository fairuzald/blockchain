'use client';

import { Button } from '@/components/ui/button';
import { H1, H4, Typography } from '@/components/ui/typography';
import { useUser } from '@/contexts/UserContext';
import { safeApiCall } from '@/lib/api';
import { getApiEvents } from '@/sdk/output/sdk.gen';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  DollarSign,
  Eye,
  MoreHorizontal,
  Plus,
  Settings,
  Ticket,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

type EventStatus = 'ACTIVE' | 'SOLD_OUT' | 'PAST' | 'CANCELLED' | 'DRAFT';

interface EventDisplay {
  id: string;
  name: string;
  date: Date;
  sold: number;
  total: number;
  revenue: number;
  status: EventStatus;
  image: string;
}

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ElementType;
  isLoading?: boolean;
}

function StatCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
  isLoading,
}: StatCardProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl bg-white border border-gray-100 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 rounded-2xl bg-gray-50">
          <Icon className="w-6 h-6 text-gray-900" />
        </div>
        <div
          className={`flex items-center gap-1 font-bold px-2.5 py-1 rounded-full ${
            trend === 'up'
              ? 'bg-green-100 text-green-700'
              : trend === 'down'
              ? 'bg-red-100 text-red-700'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          <Typography level="xs">{change}</Typography>
          {trend !== 'neutral' && <ArrowUpRight className="w-3 h-3" />}
        </div>
      </div>

      <div>
        <Typography level="sm" className="mb-1 text-gray-500">
          {title}
        </Typography>
        {isLoading ? (
          <div className="h-9 w-24 bg-gray-100 rounded animate-pulse" />
        ) : (
          <H4 className="text-3xl font-bold tracking-tight text-gray-900">
            {value}
          </H4>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  );
}

function formatCurrency(value: number): string {
  if (value >= 1000000000) {
    return `Rp ${(value / 1000000000).toFixed(1)}B`;
  }
  if (value >= 1000000) {
    return `Rp ${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `Rp ${(value / 1000).toFixed(0)}K`;
  }
  return `Rp ${value.toLocaleString('id-ID')}`;
}

function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString('id-ID');
}

export default function OrganizerDashboard() {
  const { user, isLoading: isUserLoading } = useUser();

  const { data: eventsData, isLoading: isEventsLoading } = useQuery({
    queryKey: ['organizer-dashboard-events', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const result = await safeApiCall(
        getApiEvents({ query: { organizerId: user.id, limit: '10' } }),
        { silent: true }
      );

      return result;
    },
    enabled: !!user?.id,
    staleTime: 30000,
  });

  const upcomingEvents: EventDisplay[] =
    eventsData?.events
      ?.filter(event => {
        return event.status !== 'CANCELLED';
      })
      .slice(0, 5)
      .map(event => {
        const startDate = new Date(event.eventStartDateTime);
        const endDate = new Date(event.eventEndDateTime);
        const now = new Date();

        let status: EventStatus = 'ACTIVE';
        if (event.status === 'CANCELLED') status = 'CANCELLED';
        else if (event.status === 'DRAFT') status = 'DRAFT';
        else if (endDate < now) status = 'PAST';
        else if (
          event.ticketsSold >=
          event.ticketsAvailable + event.ticketsSold
        )
          status = 'SOLD_OUT';

        const ticketsSold = event.ticketsSold || 0;
        const totalCapacity = ticketsSold + (event.ticketsAvailable || 0);

        const minPrice = Number(event.minPrice || 0);
        const estimatedRevenue = ticketsSold * minPrice;

        return {
          id: event.id,
          name: event.name,
          date: startDate,
          sold: ticketsSold,
          total: totalCapacity,
          revenue: estimatedRevenue,
          status,
          image:
            event.images?.[0]?.url ||
            'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=200',
        };
      }) || [];

  const totalEvents = eventsData?.events?.length || 0;
  const activeEvents =
    eventsData?.events?.filter(e => e.status === 'ACTIVE').length || 0;
  const totalTicketsSold =
    eventsData?.events?.reduce((sum, e) => sum + (e.ticketsSold || 0), 0) || 0;
  const totalRevenue =
    eventsData?.events?.reduce((sum, e) => {
      const minPrice = Number(e.minPrice || 0);
      return sum + (e.ticketsSold || 0) * minPrice;
    }, 0) || 0;

  const isLoading = isUserLoading || isEventsLoading;

  const coverImage =
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="bg-gray-50/50 font-sans relative min-h-screen">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-purple-200/30 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] left-[-10%] w-[600px] h-[600px] bg-blue-200/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative h-48 md:h-64 z-10 py-20 mx-4 md:mx-8 rounded-[3rem] overflow-hidden mt-4 shadow-2xl shadow-purple-900/10 bg-slate-900">
        <Image
          src={user?.avatarUrl ? coverImage : coverImage}
          alt="Cover"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-between">
          <div className="flex items-end gap-6">
            <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl overflow-hidden relative translate-y-4">
              <Image
                src={user?.avatarUrl || 'https://github.com/shadcn.png'}
                alt="Avatar"
                fill
                className="object-cover"
              />
            </div>
            <div className="mb-2 hidden md:block">
              <H1 className="text-white text-3xl font-bold mb-1">
                {user?.displayName || user?.fullName || 'My Organization'}
              </H1>
              <div className="flex items-center gap-2 text-white/80 font-mono">
                <Typography level="sm">
                  {user?.walletAddress
                    ? `${user.walletAddress.slice(
                        0,
                        6
                      )}...${user.walletAddress.slice(-4)}`
                    : 'No wallet connected'}
                </Typography>
                <div className="w-1 h-1 bg-white/50 rounded-full" />
                <Typography level="sm" className="text-green-400 font-bold">
                  {user?.role === 'ORGANIZER'
                    ? 'Verified Organizer'
                    : user?.role}
                </Typography>
              </div>
            </div>
          </div>
          <div className="flex gap-3 mb-2">
            <Link href="/profile">
              <Button className="bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 rounded-xl h-12 px-6">
                <Settings className="w-5 h-5 mr-2" />
                Settings
              </Button>
            </Link>
            <Link href="/organizer/events/create">
              <Button className="bg-white text-slate-900 hover:bg-gray-100 rounded-xl h-12 px-6 shadow-lg shadow-white/10 font-bold">
                <Plus className="w-5 h-5 mr-2" />
                Create Event
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="relative z-10 container mx-auto px-4 md:px-8 py-12 space-y-8">
        <div className="md:hidden mt-12 mb-6">
          <H1 className="text-2xl font-bold text-gray-900">
            {user?.displayName || user?.fullName || 'My Organization'}
          </H1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(totalRevenue)}
            change={totalRevenue > 0 ? '+' : '0%'}
            trend={totalRevenue > 0 ? 'up' : 'neutral'}
            icon={DollarSign}
            isLoading={isLoading}
          />
          <StatCard
            title="Tickets Sold"
            value={formatNumber(totalTicketsSold)}
            change={totalTicketsSold > 0 ? '+' : '0%'}
            trend={totalTicketsSold > 0 ? 'up' : 'neutral'}
            icon={Ticket}
            isLoading={isLoading}
          />
          <StatCard
            title="Total Events"
            value={String(totalEvents)}
            change="—"
            trend="neutral"
            icon={Eye}
            isLoading={isLoading}
          />
          <StatCard
            title="Active Events"
            value={String(activeEvents)}
            change="—"
            trend="neutral"
            icon={Calendar}
            isLoading={isLoading}
          />
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-4xl p-8 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <H4 className="text-xl font-bold text-gray-900">Recent Events</H4>
              <Link href="/organizer/events">
                <Button
                  variant="ghost"
                  className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                >
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-4 animate-pulse"
                  >
                    <div className="w-16 h-16 bg-gray-200 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : upcomingEvents.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <Typography level="base" className="text-gray-500 font-medium">
                  No events found
                </Typography>
                <Link href="/organizer/events/create">
                  <Button className="mt-4 bg-purple-600 hover:bg-purple-700 text-white">
                    <Plus className="w-4 h-4 mr-2" /> Create Your First Event
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.map(event => (
                  <Link
                    key={event.id}
                    href={`/organizer/events/${event.id}`}
                    className="group flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
                  >
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shadow-sm shrink-0">
                      <Image
                        src={event.image}
                        alt={event.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <Typography
                          level="base"
                          weight="bold"
                          className="text-gray-900 truncate pr-4"
                        >
                          {event.name}
                        </Typography>
                        <div
                          className={`px-3 py-1 rounded-full font-bold ${
                            event.status === 'SOLD_OUT'
                              ? 'bg-orange-100 text-orange-700'
                              : event.status === 'DRAFT'
                              ? 'bg-gray-100 text-gray-600'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          <Typography level="xs">
                            {event.status.replace('_', ' ')}
                          </Typography>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-gray-500 mb-2">
                        <Typography
                          level="sm"
                          className="flex items-center gap-1"
                        >
                          <Calendar className="w-3 h-3" />{' '}
                          {format(event.date, 'MMM dd, yyyy')}
                        </Typography>
                        <Typography
                          level="sm"
                          className="flex items-center gap-1"
                        >
                          <Ticket className="w-3 h-3" /> {event.sold}/
                          {event.total} sold
                        </Typography>
                      </div>

                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            event.status === 'SOLD_OUT'
                              ? 'bg-orange-500'
                              : 'bg-purple-500'
                          }`}
                          style={{
                            width: `${
                              event.total > 0
                                ? (event.sold / event.total) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="hidden md:flex flex-col items-end justify-center pl-4 border-l border-gray-100">
                      <Typography level="sm" className="text-gray-500">
                        Revenue
                      </Typography>
                      <Typography
                        level="lg"
                        weight="bold"
                        className="text-gray-900"
                      >
                        {formatCurrency(event.revenue)}
                      </Typography>
                    </div>

                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
