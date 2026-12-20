import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Typography } from '@/components/ui/typography';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  User,
  Zap,
} from 'lucide-react';

interface ScannerStatsCardProps {
  eventName: string;
  totalEntries: number;
  capacity: number;
  rejected: number;
  onBack?: () => void;
}

export function ScannerStatsCard({
  eventName,
  totalEntries,
  capacity,
  rejected,
  onBack,
}: ScannerStatsCardProps) {
  return (
    <div className="bg-white/95 backdrop-blur-xl p-5 rounded-3xl shadow-2xl w-[340px] border border-white/20 animate-in slide-in-from-top-4 fade-in duration-500">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        {onBack && (
          <Button
            onClick={onBack}
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-full hover:bg-gray-100 -ml-2 shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Button>
        )}
        <div className="h-10 w-10 bg-black rounded-full flex items-center justify-center text-white shadow-lg">
          <Zap className="w-5 h-5" />
        </div>
        <div className="overflow-hidden">
          <Typography level="xs" className="uppercase font-bold text-gray-400 tracking-wider">
            {onBack ? 'Scanning For' : 'Active Event'}
          </Typography>
          <Typography
            level="sm"
            className="font-black text-slate-900 truncate"
            title={eventName}
          >
            {eventName}
          </Typography>
        </div>
      </div>

      <Separator className="bg-gray-100 mb-4" />

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-green-50/50 p-3 rounded-2xl border border-green-100">
          <div className="flex items-center gap-1.5 mb-1 text-green-600">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <Typography level="xs" className="font-bold uppercase">
              Admitted
            </Typography>
          </div>
          <Typography level="2xl" className="font-black text-gray-800">
            {totalEntries}
          </Typography>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-2xl border border-gray-100">
          <div className="flex items-center gap-1.5 mb-1 text-gray-400">
            <User className="w-3.5 h-3.5" />
            <Typography level="xs" className="font-bold uppercase">
              Capacity
            </Typography>
          </div>
          <Typography level="2xl" className="font-black text-gray-800">
            {capacity}
          </Typography>
        </div>
      </div>

      {/* Rejections Bar */}
      {rejected > 0 && (
        <div className="bg-red-50 p-2.5 rounded-xl flex items-center justify-between border border-red-100 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <Typography level="xs" className="font-bold text-red-700">
              {onBack ? 'Flagged Attempts' : 'Issues Flagged'}
            </Typography>
          </div>
          <Badge className="bg-white text-red-600 border-0 shadow-sm">
            {rejected}
          </Badge>
        </div>
      )}
    </div>
  );
}
