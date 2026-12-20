import { H3, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TimeframeSelector } from './TimeframeSelector';

interface RevenueDataPoint {
  date: string;
  revenue: number;
}

interface RevenueChartProps {
  data: RevenueDataPoint[];
  title?: string;
  subtitle?: string;
  formatValue?: (value: number) => string;
  onTimeframeChange?: (timeframe: string) => void;
  selectedTimeframe?: string;
}

export function RevenueChart({
  data,
  title = 'Revenue Growth',
  subtitle = 'Income performance over last 7 days',
  formatValue = val => `$${val}`,
  onTimeframeChange,
  selectedTimeframe = '7D',
}: RevenueChartProps) {
  return (
    <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/40 border border-gray-100">
      <div className="flex justify-between items-center mb-8">
        <div>
          <H3 className="font-bold text-slate-900">{title}</H3>
          <Typography level="sm" className="text-gray-400">
            {subtitle}
          </Typography>
        </div>
        <TimeframeSelector
          selected={selectedTimeframe}
          onChange={onTimeframeChange}
        />
      </div>
      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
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
              tickFormatter={val => formatValue(val as number)}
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
                <Typography
                  key="value"
                  level="lg"
                  className="font-bold text-[#3D37F1]"
                >
                  {formatValue(typeof val === 'number' ? val : 0)}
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
  );
}
