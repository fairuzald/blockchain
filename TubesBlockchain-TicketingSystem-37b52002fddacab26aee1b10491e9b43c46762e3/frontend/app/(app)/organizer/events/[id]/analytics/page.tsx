'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { H1, H3, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  DollarSign,
  Download,
  Ticket,
  Users,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

// ============================================================================
// MOCK DATA
// ============================================================================

const EVENT_DETAILS = {
  name: 'Taylor Swift: The Eras Tour',
  date: new Date('2026-06-15T19:00:00'),
  status: 'ACTIVE',
  location: 'Gelora Bung Karno, Jakarta',
};

const KEY_METRICS = {
  totalRevenue: 8500000000,
  ticketsSold: 2500,
  ticketsAvailable: 50000,
  visitorsAdmitted: 1200,
  previousPeriodRevenue: 7200000000,
};

const SALES_TIMELINE = [
  { date: '2026-01-01', revenue: 500000000 },
  { date: '2026-01-02', revenue: 750000000 },
  { date: '2026-01-03', revenue: 1200000000 },
  { date: '2026-01-04', revenue: 900000000 },
  { date: '2026-01-05', revenue: 1500000000 },
  { date: '2026-01-06', revenue: 2100000000 },
  { date: '2026-01-07', revenue: 1550000000 },
];

const REVENUE_BY_TIER = [
  { name: 'VIP', value: 3500000000, color: '#3D37F1' },
  { name: 'Cat 1', value: 3000000000, color: '#F5167E' },
  { name: 'Cat 2', value: 2000000000, color: '#242565' },
];

const HOURLY_HEATMAP = Array.from({ length: 24 }, (_, i) => ({
  hour: i,
  sales: Math.floor(Math.random() * 100) + (i > 18 && i < 22 ? 80 : 20),
}));

const RECENT_TRANSACTIONS = [
  {
    id: 'tx_1',
    user: '0x123...abc',
    tier: 'VIP Package',
    amount: 5000000,
    date: '2m ago',
  },
  {
    id: 'tx_2',
    user: '0x456...def',
    tier: 'Cat 1 Standing',
    amount: 2500000,
    date: '15m ago',
  },
  {
    id: 'tx_3',
    user: '0x789...ghi',
    tier: 'Cat 1 Standing',
    amount: 2500000,
    date: '1h ago',
  },
  {
    id: 'tx_4',
    user: '0xabc...jkl',
    tier: 'Cat 2 Seated',
    amount: 1500000,
    date: '3h ago',
  },
];

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val);
};

const formatNumber = (val: number) => {
  return new Intl.NumberFormat('id-ID').format(val);
};

export default function EventAnalyticsPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <div className="bg-[#F8F9FE] flex flex-col font-sans text-slate-800 selection:bg-[#3D37F1] selection:text-white">
      {/* GRADIENT BLOB BACKGROUNDS */}
      <div className="fixed top-0 left-0 w-full h-[800px] overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#3D37F1]/5 rounded-full blur-[120px]" />
        <div className="absolute top-[10%] right-[-10%] w-[500px] h-[500px] bg-[#F5167E]/5 rounded-full blur-[100px]" />
      </div>

      {/* HERO HEADER */}
      <div className="bg-slate-900 text-white relative overflow-hidden pb-32 pt-10">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#3D37F1]/30 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#F5167E]/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="container mx-auto px-4 md:px-8 relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Link
                href={`/organizer/events/${id}`}
                className="text-white/60 hover:text-white transition-colors flex items-center bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-md"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Event
              </Link>
              <Badge className="bg-green-500 text-white border-0 px-3 py-1.5 font-bold tracking-wide shadow-lg shadow-green-900/20">
                LIVE ANALYTICS
              </Badge>
            </div>
            <H1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">
              {EVENT_DETAILS.name}
            </H1>
            <Typography level="lg" className="text-white/60 font-medium max-w-2xl">
              Real-time performance metrics, revenue analysis, and audience
              insights.
            </Typography>
          </div>

          <div className="flex gap-3">
            <Button className="h-12 px-6 rounded-xl bg-white/10 text-white border border-white/10 hover:bg-white/20 font-semibold backdrop-blur-md">
              <Download className="w-4 h-4 mr-2" /> Export Report
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 -mt-20 max-w-7xl space-y-8 relative z-20 pb-20">
        {/* 1. KEY METRICS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* CARD 1: REVENUE */}
          <div className="bg-white rounded-3xl p-6 shadow-xl shadow-indigo-100/50 border border-indigo-50 relative group overflow-hidden">
            <div className="absolute top-0 right-0 p-16 bg-gradient-to-bl from-[#3D37F1]/5 to-transparent rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
            <div className="flex justify-between items-start mb-6 relative">
              <div className="p-3.5 bg-[#3D37F1]/10 rounded-2xl text-[#3D37F1]">
                <DollarSign className="w-7 h-7" />
              </div>
              <Badge className="bg-green-50 text-green-600 border-0 font-bold px-2.5">
                <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> 12%
              </Badge>
            </div>
            <div className="relative">
              <Typography level="sm" className="font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Total Revenue
              </Typography>
              <H3 className="text-3xl font-black text-slate-900">
                {formatCurrency(KEY_METRICS.totalRevenue)}
              </H3>
            </div>
          </div>

          {/* CARD 2: TICKETS */}
          <div className="bg-white rounded-3xl p-6 shadow-xl shadow-pink-100/50 border border-pink-50 relative group overflow-hidden">
            <div className="absolute top-0 right-0 p-16 bg-gradient-to-bl from-[#F5167E]/5 to-transparent rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
            <div className="flex justify-between items-start mb-6 relative">
              <div className="p-3.5 bg-[#F5167E]/10 rounded-2xl text-[#F5167E]">
                <Ticket className="w-7 h-7" />
              </div>
              <Badge className="bg-green-50 text-green-600 border-0 font-bold px-2.5">
                <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> 5%
              </Badge>
            </div>
            <div className="relative">
              <Typography level="sm" className="font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Tickets Sold
              </Typography>
              <H3 className="text-3xl font-black text-slate-900">
                {formatNumber(KEY_METRICS.ticketsSold)}{' '}
                <Typography level="lg" className="text-gray-400 font-medium">/ 50K</Typography>
              </H3>
              <div className="w-full bg-gray-100 h-2 mt-4 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#F5167E] to-[#FF8F70] rounded-full"
                  style={{ width: '65%' }}
                />
              </div>
            </div>
          </div>

          {/* CARD 3: ATTENDANCE */}
          <div className="bg-white rounded-3xl p-6 shadow-xl shadow-blue-100/50 border border-blue-50 relative group overflow-hidden">
            <div className="flex justify-between items-start mb-6 relative">
              <div className="p-3.5 bg-blue-50/80 rounded-2xl text-blue-600">
                <Users className="w-7 h-7" />
              </div>
            </div>
            <div className="relative">
              <Typography level="sm" className="font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Admitted
              </Typography>
              <H3 className="text-3xl font-black text-slate-900">1,200</H3>
              <Typography level="sm" className="font-medium text-gray-400 mt-1">
                45% Check-in Rate
              </Typography>
            </div>
          </div>

          {/* CARD 4: AVG PRICE */}
          <div className="bg-white rounded-3xl p-6 shadow-xl shadow-orange-100/50 border border-orange-50 relative group overflow-hidden">
            <div className="flex justify-between items-start mb-6 relative">
              <div className="p-3.5 bg-orange-50/80 rounded-2xl text-orange-600">
                <Wallet className="w-7 h-7" />
              </div>
            </div>
            <div className="relative">
              <Typography level="sm" className="font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Avg Price
              </Typography>
              <H3 className="text-3xl font-black text-slate-900">Rp 3.4M</H3>
              <Typography level="sm" className="font-medium text-gray-400 mt-1">
                Per Ticket
              </Typography>
            </div>
          </div>
        </div>

        {/* 2. CHARTS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* MAIN CHART */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/40 border border-gray-100">
            <div className="flex justify-between items-center mb-8">
              <div>
                <H3 className="text-xl font-bold text-slate-900">
                  Revenue Growth
                </H3>
                <Typography level="sm" className="text-gray-400">
                  Income performance over last 7 days
                </Typography>
              </div>
              <SelectTimeframe />
            </div>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={SALES_TIMELINE}>
                  <defs>
                    <linearGradient
                      id="colorRevenuePremium"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#3D37F1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3D37F1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#F1F5F9"
                  />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }}
                    dy={10}
                    tickFormatter={str => format(new Date(str), 'dd MMM')}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }}
                    tickFormatter={val => `${(val / 1000000000).toFixed(1)}B`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '16px',
                      border: 'none',
                      boxShadow: '0 20px 40px -10px rgba(0,0,0,0.1)',
                      padding: '12px',
                    }}
                    cursor={{
                      stroke: '#3D37F1',
                      strokeWidth: 2,
                      strokeDasharray: '5 5',
                    }}
                    formatter={val => [
                      <Typography level="lg" className="font-bold text-[#3D37F1]">
                        {formatCurrency(typeof val === 'number' ? val : 0)}
                      </Typography>,
                      'Revenue',
                    ]}
                    labelStyle={{
                      color: '#94A3B8',
                      marginBottom: '4px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3D37F1"
                    strokeWidth={4}
                    fill="url(#colorRevenuePremium)"
                    activeDot={{
                      r: 8,
                      stroke: 'white',
                      strokeWidth: 4,
                      fill: '#3D37F1',
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* BREAKDOWN CHART */}
          <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/40 border border-gray-100 flex flex-col">
            <div className="mb-8">
              <H3 className="text-xl font-bold text-slate-900">Revenue Mix</H3>
              <Typography level="sm" className="text-gray-400">By ticket tier</Typography>
            </div>
            <div className="flex-1 min-h-[250px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REVENUE_BY_TIER} layout="vertical" barSize={12}>
                  <CartesianGrid horizontal={false} stroke="#F1F5F9" />
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={80}
                    tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 10px 30px -5px rgba(0,0,0,0.1)',
                    }}
                    cursor={{ fill: '#F8FAFC' }}
                    formatter={(val: any) => `${formatCurrency(val)} Revenue`}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {REVENUE_BY_TIER.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 3. ROW: HEATMAP AND TRANSACTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ACTIVITY HEATMAP (Span 5) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/40 border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <div>
                <H3 className="text-xl font-bold text-slate-900">Peak Hours</H3>
                <Typography level="sm" className="text-gray-400">Purchase activity (24h)</Typography>
              </div>
              <Clock className="w-5 h-5 text-gray-300" />
            </div>

            <div className="grid grid-cols-12 gap-2 h-[200px] items-end">
              {HOURLY_HEATMAP.filter((_, i) => i % 2 === 0).map(
                (
                  d // Show fewer bars for cleaner look
                ) => (
                  <div
                    key={d.hour}
                    className="group relative w-full flex flex-col items-center gap-2"
                  >
                    <div
                      className="w-full rounded-full bg-[#3D37F1] transition-all duration-500 hover:scale-110 hover:shadow-lg hover:shadow-indigo-500/30"
                      style={{
                        height: `${Math.max(10, d.sales)}%`,
                        opacity: Math.max(0.3, d.sales / 100),
                      }}
                    />
                    <Typography level="xs" className="text-gray-400 font-medium">
                      {d.hour}
                    </Typography>

                    {/* Pill Tooltip */}
                    <div className="absolute bottom-full mb-3 bg-slate-900 text-white font-bold px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 whitespace-nowrap z-20">
                      <Typography level="xs">{d.sales} Sales</Typography>
                    </div>
                  </div>
                )
              )}
            </div>
            <div className="mt-8 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 flex items-start gap-3">
              <div className="p-1.5 bg-[#3D37F1] rounded-full mt-0.5" />
              <div>
                <Typography level="sm" className="font-bold text-slate-800">
                  Peak Activity: 8 PM
                </Typography>
                <Typography level="xs" className="text-slate-500">
                  Sales volume creates highest traction during evening hours.
                </Typography>
              </div>
            </div>
          </div>

          {/* LIVE TRANSACTIONS (Span 7) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/40 border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <div>
                <H3 className="text-xl font-bold text-slate-900">
                  Recent Buyers
                </H3>
                <Typography level="sm" className="text-gray-400">Live purchase feed</Typography>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-[#3D37F1] font-bold hover:bg-indigo-50"
              >
                View All
              </Button>
            </div>

            <div className="space-y-2">
              {RECENT_TRANSACTIONS.map((tx, idx) => (
                <div
                  key={tx.id}
                  className="group flex items-center justify-between p-4 hover:bg-[#F8F9FE] rounded-2xl transition-all border border-transparent hover:border-indigo-100"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold
                              ${
                                idx === 0
                                  ? 'bg-[#3D37F1]/10 text-[#3D37F1]'
                                  : 'bg-gray-100 text-gray-500'
                              }
                           `}
                    >
                      {tx.tier.charAt(0)}
                    </div>
                    <div>
                      <Typography level="sm" className="font-bold text-slate-900 font-mono tracking-tight">
                        {tx.user}
                      </Typography>
                      <Typography level="xs" className="font-medium text-gray-500">
                        {tx.tier}
                      </Typography>
                    </div>
                  </div>
                  <div className="text-right">
                    <Typography level="sm" className="font-black text-slate-900">
                      {formatCurrency(tx.amount)}
                    </Typography>
                    <Typography level="xs" className="font-semibold text-gray-400">
                      {tx.date}
                    </Typography>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Simple Helper Component
function SelectTimeframe() {
  return (
    <div className="flex bg-gray-100 p-1 rounded-xl">
      {['1D', '7D', '1M', 'All'].map((t, i) => (
        <button
          key={t}
          className={`px-3 py-1 font-bold rounded-lg transition-all ${
            i === 1
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
