import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { H2, Typography } from '@/components/ui/typography';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { VenueEntryLog } from './ScannerLiveFeed';

interface ScannerResultModalProps {
  result: VenueEntryLog;
  onReset: () => void;
}

export function ScannerResultModal({
  result,
  onReset,
}: ScannerResultModalProps) {
  const isAdmitted = result.status === 'ADMITTED';

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-auto bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
      <div className="bg-white rounded-[2.5rem] p-6 md:p-8 max-w-sm w-full shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Decorative Background Blur */}
        <div
          className={`absolute top-0 left-0 w-full h-32 opacity-20 pointer-events-none ${
            isAdmitted ? 'bg-green-500' : 'bg-red-500'
          }`}
        />

        <div className="relative text-center">
          <div
            className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-xl border-4 border-white ${
              isAdmitted
                ? 'bg-green-500 text-white'
                : 'bg-red-500 text-white'
            }`}
          >
            {isAdmitted ? (
              <CheckCircle2 className="w-10 h-10" />
            ) : (
              <XCircle className="w-10 h-10" />
            )}
          </div>

          <H2 className="font-black text-slate-900 mb-1">
            {result.status}
          </H2>
          <Typography
            level="sm"
            className={`font-bold mb-6 ${
              isAdmitted ? 'text-green-600' : 'text-red-500'
            }`}
          >
            {result.reason || 'Verification Successful'}
          </Typography>

          <div className="bg-gray-50 rounded-3xl p-5 border border-gray-100 text-left space-y-4 shadow-inner">
            {/* Ticket Info */}
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center text-gray-400 border border-gray-100 font-black shadow-sm">
                <Typography level="lg">
                  {result.token_id.toString().slice(-2)}
                </Typography>
              </div>
              <div>
                <Typography level="xs" className="uppercase font-bold text-gray-400 tracking-wider">
                  Token ID
                </Typography>
                <Typography level="lg" className="font-black text-slate-900 font-mono">
                  #{result.token_id}
                </Typography>
              </div>
            </div>

            <Separator />

            {/* Owner & Seat */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Typography level="xs" className="uppercase font-bold text-gray-400 tracking-wider mb-1">
                  Owner
                </Typography>
                <Typography level="sm" className="font-bold text-gray-800 truncate">
                  {result.owner_name}
                </Typography>
                <Typography level="xs" className="text-gray-400 truncate">
                  {result.buyer_address}
                </Typography>
              </div>
              <div>
                <Typography level="xs" className="uppercase font-bold text-gray-400 tracking-wider mb-1">
                  Seat
                </Typography>
                {result.seat_section ? (
                  <Badge
                    variant="outline"
                    className="bg-white text-gray-600 border-gray-200"
                  >
                    Sec {result.seat_section}, Row {result.seat_row}
                  </Badge>
                ) : (
                  <Typography level="sm" className="font-medium text-gray-400">
                    Standing
                  </Typography>
                )}
              </div>
            </div>

            {/* Tier */}
            <div className="bg-white p-3 rounded-2xl border border-gray-100 flex justify-between items-center">
              <Typography level="xs" className="font-bold text-gray-500">
                {result.ticket_tier}
              </Typography>
              <Badge className="bg-[#3D37F1]/10 text-[#3D37F1] border-0 hover:bg-[#3D37F1]/20">
                Standard
              </Badge>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Button
            onClick={onReset}
            size="lg"
            className={`w-full h-14 rounded-2xl font-bold shadow-xl transition-transform hover:scale-[1.02] active:scale-95 ${
              isAdmitted
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            {isAdmitted ? 'Admit & Scan Next' : 'Reject Entry'}
          </Button>
        </div>
      </div>
    </div>
  );
}
