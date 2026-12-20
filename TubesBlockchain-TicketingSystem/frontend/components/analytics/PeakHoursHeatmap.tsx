import { H3, Typography } from '@/components/ui/typography';
import { Clock } from 'lucide-react';

interface HourData {
  hour: number;
  sales: number;
}

interface PeakHoursHeatmapProps {
  data: HourData[];
  title?: string;
  subtitle?: string;
  peakInfo?: {
    time: string;
    description: string;
  };
}

export function PeakHoursHeatmap({
  data,
  title = 'Peak Hours',
  subtitle = 'Purchase activity (24h)',
  peakInfo = {
    time: '8 PM',
    description: 'Sales volume creates highest traction during evening hours.',
  },
}: PeakHoursHeatmapProps) {
  // Show every other hour for cleaner display
  const displayData = data.filter((_, i) => i % 2 === 0);

  return (
    <div className="lg:col-span-5 bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/40 border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <div>
          <H3 className="font-bold text-slate-900">{title}</H3>
          <Typography level="sm" className="text-gray-400">
            {subtitle}
          </Typography>
        </div>
        <Clock className="w-5 h-5 text-gray-300" />
      </div>

      <div className="grid grid-cols-12 gap-2 h-[200px] items-end">
        {displayData.map(d => (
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

            {/* Tooltip */}
            <div className="absolute bottom-full mb-3 bg-slate-900 text-white font-bold px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100 whitespace-nowrap z-20">
              <Typography level="xs">{d.sales} Sales</Typography>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 flex items-start gap-3">
        <div className="p-1.5 bg-[#3D37F1] rounded-full mt-0.5" />
        <div>
          <Typography level="sm" className="font-bold text-slate-800">
            Peak Activity: {peakInfo.time}
          </Typography>
          <Typography level="xs" className="text-slate-500">
            {peakInfo.description}
          </Typography>
        </div>
      </div>
    </div>
  );
}
