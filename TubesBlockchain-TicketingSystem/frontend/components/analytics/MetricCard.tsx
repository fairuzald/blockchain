import { Badge } from '@/components/ui/badge';
import { H3, Typography } from '@/components/ui/typography';
import { ArrowUpRight, LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    direction: 'up' | 'down';
  };
  subtitle?: string;
  color?: 'indigo' | 'pink' | 'blue' | 'orange';
  children?: React.ReactNode;
}

const colorClasses = {
  indigo: {
    bg: 'bg-white shadow-indigo-100/50 border-indigo-50',
    iconBg: 'bg-[#3D37F1]/10',
    iconText: 'text-[#3D37F1]',
    gradient: 'from-[#3D37F1]/5',
  },
  pink: {
    bg: 'bg-white shadow-pink-100/50 border-pink-50',
    iconBg: 'bg-[#F5167E]/10',
    iconText: 'text-[#F5167E]',
    gradient: 'from-[#F5167E]/5',
  },
  blue: {
    bg: 'bg-white shadow-blue-100/50 border-blue-50',
    iconBg: 'bg-blue-50/80',
    iconText: 'text-blue-600',
    gradient: 'from-blue-50/5',
  },
  orange: {
    bg: 'bg-white shadow-orange-100/50 border-orange-50',
    iconBg: 'bg-orange-50/80',
    iconText: 'text-orange-600',
    gradient: 'from-orange-50/5',
  },
};

export function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  subtitle,
  color = 'indigo',
  children,
}: MetricCardProps) {
  const colors = colorClasses[color];

  return (
    <div
      className={`${colors.bg} rounded-3xl p-6 shadow-xl border relative group overflow-hidden`}
    >
      <div
        className={`absolute top-0 right-0 p-16 bg-linear-to-bl ${colors.gradient} to-transparent rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110`}
      />
      <div className="flex justify-between items-start mb-6 relative">
        <div
          className={`p-3.5 ${colors.iconBg} rounded-2xl ${colors.iconText}`}
        >
          <Icon className="w-7 h-7" />
        </div>
        {trend && (
          <Badge className="bg-green-50 text-green-600 border-0 font-bold px-2.5">
            <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> {trend.value}
          </Badge>
        )}
      </div>
      <div className="relative">
        <Typography
          level="sm"
          className="font-semibold text-gray-400 uppercase tracking-wider mb-1"
        >
          {title}
        </Typography>
        <H3 className="text-3xl font-black text-slate-900">{value}</H3>
        {subtitle && (
          <Typography level="sm" className="font-medium text-gray-400 mt-1">
            {subtitle}
          </Typography>
        )}
        {children}
      </div>
    </div>
  );
}
