import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import {
  Activity,
  Clock,
  History,
  Maximize2,
  Minimize2,
  Ticket,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

export type VenueEntryLog = {
  id: string;
  token_id: number;
  event_id: string;
  buyer_address: string;
  status: 'ADMITTED' | 'REJECTED';
  reason?: string;
  scanned_by: string;
  scanned_at: Date;
  ticket_tier?: string;
  seat_number?: string;
  seat_row?: string;
  seat_section?: string;
  owner_name?: string;
  purchase_price?: string;
};

interface ScannerLiveFeedProps {
  logs: VenueEntryLog[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  eventId?: string;
  showHistory?: boolean;
}

export function ScannerLiveFeed({
  logs,
  isExpanded,
  onToggleExpand,
  eventId,
  showHistory = false,
}: ScannerLiveFeedProps) {
  return (
    <div
      className={`
        bg-white/95 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl transition-all duration-300 overflow-hidden flex flex-col pointer-events-auto
        ${isExpanded ? 'w-[400px] h-[550px]' : 'w-[200px] h-[60px]'}
      `}
    >
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#3D37F1]" />
          {isExpanded ? (
            <>
              <Typography level="sm" className="font-bold text-gray-800">
                Live Feed
              </Typography>
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            </>
          ) : (
            <Zap className="w-4 h-4 text-[#3D37F1]" />
          )}
        </div>
        <div className="flex gap-1">
          {showHistory && eventId && (
            <Link href={`/venue/events/${eventId}/history`}>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full hover:bg-white text-gray-500 hover:text-[#3D37F1]"
                title="View Full History"
              >
                <History className="w-3.5 h-3.5" />
              </Button>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded-full hover:bg-white"
            onClick={onToggleExpand}
          >
            {isExpanded ? (
              <Minimize2 className="w-3.5 h-3.5 text-gray-500" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 text-gray-500" />
            )}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className="overflow-y-auto flex-1 p-2 space-y-2 bg-gray-50/30">
          {logs.map(log => (
            <div
              key={log.id}
              className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <Typography level="xs" className="font-bold text-gray-900">
                    {log.owner_name}
                  </Typography>
                  <Typography level="xs" className="text-gray-400 font-mono">
                    ID: {log.token_id}
                  </Typography>
                </div>
                <Badge
                  className={`
                    border-0 h-5 px-1.5 font-bold shadow-none
                    ${
                      log.status === 'ADMITTED'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }
                  `}
                >
                  {log.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-gray-500 bg-gray-50 rounded-lg p-2">
                <div className="flex items-center gap-1">
                  <Ticket className="w-3 h-3 text-gray-400" />
                  <Typography level="xs" className="truncate">
                    {log.ticket_tier}
                  </Typography>
                </div>
                <div className="flex items-center gap-1 justify-end">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <Typography level="xs">{format(log.scanned_at, 'HH:mm:ss')}</Typography>
                </div>
                {log.status === 'REJECTED' && (
                  <div className="col-span-2 text-red-500 font-medium truncate">
                    <Typography level="xs">{log.reason}</Typography>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
