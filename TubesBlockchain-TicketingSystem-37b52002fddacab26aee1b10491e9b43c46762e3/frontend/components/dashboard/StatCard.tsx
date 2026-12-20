import { H4, Typography } from '@/components/ui/typography';
import { ArrowUpRight, LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: LucideIcon;
}

export function StatCard({
  title,
  value,
  change,
  trend,
  icon: Icon,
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
