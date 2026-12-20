'use client';

import { Button } from '@/components/ui/button';
import { H1, H4, Typography } from '@/components/ui/typography';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Calendar,
  ChevronRight,
  DollarSign,
  Download,
  Eye,
  Filter,
  MoreHorizontal,
  Plus,
  Settings,
  Ticket,
  TrendingUp,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

// ============================================================================
// MOCK DATA
// ============================================================================

const ORGANIZER = {
  name: 'Live Nation Ent.',
  address: '0x71C...9A21',
  avatar: 'https://github.com/shadcn.png',
  // Using a simpler Unsplash URL to avoid redirects/errors
  coverImage:
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80',
};

const SALES_DATA = [
  { date: 'Mon', sales: 4000, visitors: 2400 },
  { date: 'Tue', sales: 3000, visitors: 1398 },
  { date: 'Wed', sales: 2000, visitors: 9800 },
  { date: 'Thu', sales: 2780, visitors: 3908 },
  { date: 'Fri', sales: 1890, visitors: 4800 },
  { date: 'Sat', sales: 2390, visitors: 3800 },
  { date: 'Sun', sales: 3490, visitors: 4300 },
];

const UPCOMING_EVENTS = [
  {
    id: 1,
    name: 'Taylor Swift: The Eras Tour',
    date: 'Jun 04, 2026',
    sold: 450,
    total: 500,
    revenue: 179550,
    status: 'Selling Fast',
    image:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=200',
  },
  {
    id: 2,
    name: 'Coldplay: Music of the Spheres',
    date: 'Jul 15, 2026',
    sold: 120,
    total: 800,
    revenue: 35880,
    status: 'On Sale',
    image:
      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=200',
  },
  {
    id: 3,
    name: 'Neon Lights Festival 2026',
    date: 'Aug 20, 2026',
    sold: 0,
    total: 1000,
    revenue: 0,
    status: 'Draft',
    image:
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=200',
  },
];

const RECENT_ACTIVITY = [
  {
    id: 1,
    user: 'Alice Cooper',
    userAvatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d',
    action: 'bought 2 tickets',
    event: 'The Eras Tour',
    time: '2m ago',
    amount: '+$798',
  },
  {
    id: 2,
    user: 'Bob Smith',
    userAvatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
    action: 'bought 1 ticket',
    event: 'Music of the Spheres',
    time: '15m ago',
    amount: '+$299',
  },
  {
    id: 3,
    user: 'System',
    userAvatar: null,
    action: 'Payout processed',
    event: 'Withdrawal to 0x71...9A21',
    time: '1h ago',
    amount: '-$12,500',
  },
  {
    id: 4,
    user: 'Charlie',
    userAvatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024e',
    action: 'listed ticket for resale',
    event: 'The Eras Tour',
    time: '2h ago',
    amount: null,
  },
];

// ============================================================================
// COMPONENTS
// ============================================================================

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ElementType;
}

function StatCard({ title, value, change, trend, icon: Icon }: StatCardProps) {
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
              : 'bg-red-100 text-red-700'
          }`}
        >
          <Typography level="xs">{change}</Typography>
          <ArrowUpRight className="w-3 h-3" />
        </div>
      </div>

      <div>
        <Typography level="sm" className="mb-1 text-gray-500">
          {title}
        </Typography>
        <H4 className="text-3xl font-bold tracking-tight text-gray-900">
          {value}
        </H4>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  );
}

export default function OrganizerDashboard() {
  return (
    <div className="bg-gray-50/50 font-sans relative">
      {/* Decorative Background Mesh */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-purple-200/30 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] left-[-10%] w-[600px] h-[600px] bg-blue-200/20 rounded-full blur-[120px]" />
      </div>

      {/* Header Banner */}
      <div className="relative h-48 md:h-64 z-10 py-20 mx-4 md:mx-8 rounded-[3rem] overflow-hidden mt-4 shadow-2xl shadow-purple-900/10 bg-slate-900 overflow-hidden">
        <Image
          src={ORGANIZER.coverImage}
          alt="Cover"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-between">
          <div className="flex items-end gap-6">
            <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl overflow-hidden relative translate-y-4">
              <Image
                src={ORGANIZER.avatar}
                alt="Avatar"
                fill
                className="object-cover"
              />
            </div>
            <div className="mb-2 hidden md:block">
              <H1 className="text-white text-3xl font-bold mb-1">
                {ORGANIZER.name}
              </H1>
              <div className="flex items-center gap-2 text-white/80 font-mono">
                <Typography level="sm">{ORGANIZER.address}</Typography>
                <Typography level="sm" className="w-1 h-1 bg-white/50 rounded-full" />
                <Typography level="sm" className="text-green-400 font-bold">Verified</Typography>
              </div>
            </div>
          </div>
          <div className="flex gap-3 mb-2">
            <Button className="bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 rounded-xl h-12 px-6">
              <Settings className="w-5 h-5 mr-2" />
              Settings
            </Button>
            <Button className="bg-white text-slate-900 hover:bg-gray-100 rounded-xl h-12 px-6 shadow-lg shadow-white/10 font-bold">
              <Plus className="w-5 h-5 mr-2" />
              Create Event
            </Button>
          </div>
        </div>
      </div>

      <div className="relative z-10 container mx-auto px-4 md:px-8 py-12 space-y-8">
        {/* Mobile Title */}
        <div className="md:hidden mt-12 mb-6">
          <H1 className="text-2xl font-bold text-gray-900">{ORGANIZER.name}</H1>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Revenue"
            value="$1.25M"
            change="+12.5%"
            trend="up"
            icon={DollarSign}
          />
          <StatCard
            title="Tickets Sold"
            value="45,231"
            change="+8.2%"
            trend="up"
            icon={Ticket}
          />
          <StatCard
            title="Page Views"
            value="892.4k"
            change="+18.4%"
            trend="up"
            icon={Eye}
          />
          <StatCard
            title="Active Events"
            value="12"
            change="0%"
            trend="neutral"
            icon={Calendar}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <H4 className="text-xl font-bold text-gray-900 mb-1">
                    Sales Analytics
                  </H4>
                  <Typography level="sm" className="text-gray-500">
                    Revenue stats for last 7 days
                  </Typography>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-xl">
                  {['7D', '1M', '1Y'].map(t => (
                    <button
                      key={t}
                      className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                        t === '7D'
                          ? 'bg-white shadow-sm text-gray-900'
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={SALES_DATA}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="colorSales"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#8b5cf6"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#8b5cf6"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient
                        id="colorVisitors"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#3b82f6"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#3b82f6"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f0f0f0"
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9CA3AF', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9CA3AF', fontSize: 12 }}
                      tickFormatter={value => `$${value}`}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: 'none',
                        boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)',
                      }}
                      cursor={{
                        stroke: '#8b5cf6',
                        strokeWidth: 1,
                        strokeDasharray: '4 4',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#8b5cf6"
                      strokeWidth={4}
                      fillOpacity={1}
                      fill="url(#colorSales)"
                    />
                    <Area
                      type="monotone"
                      dataKey="visitors"
                      stroke="#3b82f6"
                      strokeWidth={4}
                      fillOpacity={1}
                      fill="url(#colorVisitors)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <H4 className="text-xl font-bold text-gray-900">
                  Active Events
                </H4>
                <Button
                  variant="ghost"
                  className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                >
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>

              <div className="space-y-4">
                {UPCOMING_EVENTS.map(event => (
                  <div
                    key={event.id}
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
                            event.status === 'Selling Fast'
                              ? 'bg-orange-100 text-orange-700'
                              : event.status === 'Draft'
                              ? 'bg-gray-100 text-gray-600'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          <Typography level="xs">{event.status}</Typography>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-gray-500 mb-2">
                        <Typography level="sm" className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {event.date}
                        </Typography>
                        <Typography level="sm" className="flex items-center gap-1">
                          <Ticket className="w-3 h-3" /> {event.sold}/
                          {event.total} sold
                        </Typography>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            event.status === 'Selling Fast'
                              ? 'bg-orange-500'
                              : 'bg-purple-500'
                          }`}
                          style={{
                            width: `${(event.sold / event.total) * 100}%`,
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
                        ${event.revenue.toLocaleString()}
                      </Typography>
                    </div>

                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Activity & Quick Actions */}
          <div className="space-y-6">
            {/* Quick Actions Card */}
            <div className="bg-gradient-to-br from-[#1A1B4B] to-purple-900 rounded-[2rem] p-6 text-white shadow-xl shadow-purple-900/20 relative overflow-hidden">
              {/* Decor */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10" />

              <H4 className="text-lg font-bold mb-4 relative z-10 text-white">
                Quick Actions
              </H4>
              <div className="grid grid-cols-2 gap-3 relative z-10">
                <button className="flex flex-col items-center justify-center p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10">
                  <Plus className="w-6 h-6 mb-2" />
                  <Typography level="xs" className="font-semibold">New Event</Typography>
                </button>
                <button className="flex flex-col items-center justify-center p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10">
                  <Download className="w-6 h-6 mb-2" />
                  <Typography level="xs" className="font-semibold">Export</Typography>
                </button>
                <button className="flex flex-col items-center justify-center p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10">
                  <TrendingUp className="w-6 h-6 mb-2" />
                  <Typography level="xs" className="font-semibold">Promote</Typography>
                </button>
                <button className="flex flex-col items-center justify-center p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10">
                  <Users className="w-6 h-6 mb-2" />
                  <Typography level="xs" className="font-semibold">Team</Typography>
                </button>
              </div>
            </div>

            {/* Activity Feed */}
            <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm h-fit">
              <div className="flex justify-between items-center mb-6">
                <H4 className="text-lg font-bold text-gray-900">
                  Recent Activity
                </H4>
                <button className="text-gray-400 hover:text-gray-600">
                  <Filter className="w-4 h-4" />
                </button>
              </div>

              <div className="relative space-y-8 pl-4">
                {/* Vertical Line */}
                <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-gray-100" />

                {RECENT_ACTIVITY.map(activity => (
                  <div key={activity.id} className="relative flex gap-4">
                    <div className="relative z-10 w-11 h-11 rounded-full border-4 border-white shadow-sm overflow-hidden bg-gray-100 flex items-center justify-center shrink-0">
                      {activity.userAvatar ? (
                        <Image
                          src={activity.userAvatar}
                          alt="user"
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <Activity className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1 py-1">
                      <div className="flex justify-between items-start">
                        <Typography
                          level="sm"
                          className="text-gray-900 font-medium"
                        >
                          <span className="font-bold">{activity.user}</span>{' '}
                          {activity.action}
                        </Typography>
                        <Typography level="xs" className="text-gray-400 whitespace-nowrap ml-2">
                          {activity.time}
                        </Typography>
                      </div>
                      <Typography level="xs" className="text-gray-500 mb-1">
                        {activity.event}
                      </Typography>
                      {activity.amount && (
                        <Typography
                          level="xs"
                          className={`font-bold px-2 py-0.5 rounded ${
                            activity.amount.startsWith('+')
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {activity.amount}
                        </Typography>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <Button
                variant="ghost"
                className="w-full mt-6 text-gray-500 hover:text-gray-900"
              >
                View All
              </Button>
            </div>

            {/* Support / Help Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-[2rem] p-6 border border-blue-100">
              <div className="flex gap-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <H4 className="font-bold text-blue-900">Need Help?</H4>
                  <Typography level="xs" className="text-blue-700">
                    Check our organizer guide
                  </Typography>
                </div>
              </div>
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-200">
                Read Documentation
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
