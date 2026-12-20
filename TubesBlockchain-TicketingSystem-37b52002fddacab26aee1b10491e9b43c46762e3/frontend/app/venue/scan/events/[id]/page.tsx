'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { H2, H3, Typography } from '@/components/ui/typography';
import { Scanner } from '@yudiel/react-qr-scanner';
import { format } from 'date-fns';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Hash,
  History,
  Maximize2,
  Minimize2,
  Ticket,
  User,
  XCircle,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

// ============================================================================
// MOCK DATA (Schema Aligned)
// ============================================================================

const EVENTS = [
  { id: 'ev_1', name: 'Taylor Swift: The Eras Tour' },
  { id: 'ev_2', name: 'Coldplay: Music of the Spheres' },
];

type VenueEntryLog = {
  id: string; // uuid
  token_id: number;
  event_id: string;
  buyer_address: string;
  status: 'ADMITTED' | 'REJECTED';
  reason?: string;
  scanned_by: string;
  scanned_at: Date;
  // Joins
  ticket_tier?: string;
  seat_number?: string;
  seat_row?: string;
  seat_section?: string;
  owner_name?: string;
  purchase_price?: string;
};

const INITIAL_LOGS: VenueEntryLog[] = [
  {
    id: 'entry_1',
    token_id: 88219,
    event_id: 'ev_1',
    buyer_address: '0x71C...9A21',
    status: 'ADMITTED',
    scanned_by: 'Staff_01',
    scanned_at: new Date(Date.now() - 1000 * 60 * 2),
    ticket_tier: 'VIP Package',
    seat_section: 'A',
    seat_row: '1',
    seat_number: '12',
    owner_name: 'Alex Johnson',
  },
  {
    id: 'entry_2',
    token_id: 99120,
    event_id: 'ev_1',
    buyer_address: '0xB2A...119C',
    status: 'ADMITTED',
    scanned_by: 'Staff_01',
    scanned_at: new Date(Date.now() - 1000 * 60 * 5),
    ticket_tier: 'General Admission',
    owner_name: 'Sarah Connor',
  },
];

export default function VenueEventScannerPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;

  // Find Event Info
  const activeEvent = EVENTS.find(e => e.id === eventId) || {
    id: eventId,
    name: 'Unknown Event',
  };

  const [scanLogs, setScanLogs] = useState<VenueEntryLog[]>(INITIAL_LOGS);
  const [isScanning, setIsScanning] = useState(true);
  const [result, setResult] = useState<VenueEntryLog | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [isLogExpanded, setIsLogExpanded] = useState(true);

  // Stats
  const totalEntries = scanLogs.filter(l => l.status === 'ADMITTED').length;
  const rejected = scanLogs.filter(l => l.status === 'REJECTED').length;
  const CAPACITY = 200;

  // --- ACTIONS ---

  const handleScan = (rawValue: string) => {
    if (!isScanning) return;
    processCode(rawValue);
  };

  const processCode = (code: string) => {
    setIsScanning(false);

    // Simulation Logic
    let status: 'ADMITTED' | 'REJECTED' = 'ADMITTED';
    let reason = '';

    if (code === 'TEST-USED' || code.includes('USED')) {
      status = 'REJECTED';
      reason = 'Duplicate Token: Already Scanned';
    } else if (code === 'TEST-INVALID' || code.includes('INVALID')) {
      status = 'REJECTED';
      reason = 'Invalid Token Signature or Event Mismatch';
    }

    // Mock Data Generation
    const newEntry: VenueEntryLog = {
      id: Math.random().toString(36).substr(2, 9),
      token_id: parseInt(code.replace(/\D/g, '') || '12345'),
      event_id: eventId,
      buyer_address: `0x${Math.floor(Math.random() * 16777215)
        .toString(16)
        .toUpperCase()
        .substring(0, 4)}...${Math.floor(Math.random() * 16777215)
        .toString(16)
        .toUpperCase()
        .substring(0, 4)}`,
      status,
      reason,
      scanned_at: new Date(),
      scanned_by: 'You',
      ticket_tier: ['VIP Package', 'General Admission', 'Early Bird'][
        Math.floor(Math.random() * 3)
      ],
      owner_name:
        status === 'REJECTED'
          ? 'Unknown'
          : `User_${Math.floor(Math.random() * 100)}`,
      seat_section:
        status === 'ADMITTED'
          ? ['A', 'B', 'VIP'][Math.floor(Math.random() * 3)]
          : undefined,
      seat_row:
        status === 'ADMITTED'
          ? Math.floor(Math.random() * 20).toString()
          : undefined,
      seat_number:
        status === 'ADMITTED'
          ? Math.floor(Math.random() * 100).toString()
          : undefined,
      purchase_price: '0.05 ETH',
    };

    setScanLogs(prev => [newEntry, ...prev]);
    setResult(newEntry);

    if (status === 'ADMITTED') toast.success('Entry Admitted');
    else toast.error(reason || 'Entry Denied');
  };

  const resetScanner = () => {
    setResult(null);
    setIsScanning(true);
    setManualCode('');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode) handleScan(manualCode);
  };

  return (
    <main className="fixed inset-0 bg-black font-sans overflow-hidden">
      {/* 1. LAYER: FULLSCREEN CAMERA */}
      <div className="absolute inset-0 z-0 bg-gray-900">
        <div className="w-full h-full relative">
          <Scanner
            onScan={res => res && res[0] && handleScan(res[0].rawValue)}
            classNames={{ container: 'w-full h-full object-cover' }}
            components={{ finder: false }}
          />

          {/* Frame */}
          {isScanning && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] pointer-events-none opacity-50">
              <div className="w-full h-full border-2 border-white rounded-3xl" />
              <div className="absolute top-1/2 left-0 w-full h-[1px] bg-red-500 animate-pulse shadow-[0_0_15px_red]" />
            </div>
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />
      </div>

      {/* 2. LAYER: FLOATING HUD */}
      <div className="absolute inset-0 z-10 p-4 md:p-6 flex flex-col justify-between pointer-events-none">
        {/* TOP ROW */}
        <div className="flex justify-between items-start pointer-events-auto gap-4">
          {/* LEFT: SCANNER STATS (Fixed Event) */}
          <div className="bg-white/95 backdrop-blur-xl p-5 rounded-3xl shadow-2xl w-[340px] border border-white/20 animate-in slide-in-from-top-4 fade-in duration-500">
            {/* Header with Exit */}
            <div className="flex items-center gap-3 mb-4">
              <Button
                onClick={() => router.back()}
                size="icon"
                variant="ghost"
                className="h-8 w-8 rounded-full hover:bg-gray-100 -ml-2 shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-gray-600" />
              </Button>
              <div className="overflow-hidden">
                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Scannning For
                </p>
                <h3
                  className="font-black text-slate-900 truncate text-sm"
                  title={activeEvent.name}
                >
                  {activeEvent.name}
                </h3>
              </div>
            </div>

            <Separator className="bg-gray-100 mb-4" />

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-green-50/50 p-3 rounded-2xl border border-green-100">
                <div className="flex items-center gap-1.5 mb-1 text-green-600">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold uppercase">
                    Admitted
                  </span>
                </div>
                <p className="text-2xl font-black text-gray-800">
                  {totalEntries}
                </p>
              </div>
              <div className="bg-gray-50/50 p-3 rounded-2xl border border-gray-100">
                <div className="flex items-center gap-1.5 mb-1 text-gray-400">
                  <User className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold uppercase">
                    Capacity
                  </span>
                </div>
                <p className="text-2xl font-black text-gray-800">{CAPACITY}</p>
              </div>
            </div>

            {rejected > 0 && (
              <div className="bg-red-50 p-2.5 rounded-xl flex items-center justify-between border border-red-100 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span className="text-xs font-bold text-red-700">
                    Flagged Attempts
                  </span>
                </div>
                <Badge className="bg-white text-red-600 border-0 shadow-sm">
                  {rejected}
                </Badge>
              </div>
            )}
          </div>

          {/* RIGHT: LIVE LOGS */}
          <div
            className={`
                bg-white/95 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl transition-all duration-300 overflow-hidden flex flex-col pointer-events-auto
                ${isLogExpanded ? 'w-[400px] h-[550px]' : 'w-[200px] h-[60px]'}
             `}
          >
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#3D37F1]" />
                <span className="font-bold text-gray-800 text-sm">
                  Live Feed
                </span>
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              </div>
              <div className="flex gap-1">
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
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 rounded-full hover:bg-white"
                  onClick={() => setIsLogExpanded(!isLogExpanded)}
                >
                  {isLogExpanded ? (
                    <Minimize2 className="w-3.5 h-3.5 text-gray-500" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5 text-gray-500" />
                  )}
                </Button>
              </div>
            </div>

            {isLogExpanded && (
              <div className="overflow-y-auto flex-1 p-2 space-y-2 bg-gray-50/30">
                {scanLogs.map(log => (
                  <div
                    key={log.id}
                    className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-xs font-bold text-gray-900">
                          {log.owner_name}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">
                          ID: {log.token_id}
                        </p>
                      </div>
                      <Badge
                        className={`
                               border-0 text-[10px] h-5 px-1.5 font-bold shadow-none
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
                    <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-500 bg-gray-50 rounded-lg p-2">
                      <div className="flex items-center gap-1">
                        <Ticket className="w-3 h-3 text-gray-400" />
                        <span className="truncate">{log.ticket_tier}</span>
                      </div>
                      <div className="flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span>{format(log.scanned_at, 'HH:mm:ss')}</span>
                      </div>
                      {log.status === 'REJECTED' && (
                        <div className="col-span-2 text-red-500 font-medium truncate">
                          {log.reason}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CENTER: RESULT MODAL - COMPACT REDESIGN */}
        {result && (
          <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-auto bg-black/70 backdrop-blur-sm animate-in fade-in duration-200 px-4">
            <div className="w-full max-w-[320px] bg-white rounded-3xl overflow-hidden shadow-2xl transform transition-all animate-in zoom-in-95 duration-300">
              {/* TOP SECTION: STATUS COLOR BLOCK */}
              <div
                className={`
                      h-32 flex flex-col items-center justify-center relative
                      ${
                        result.status === 'ADMITTED'
                          ? 'bg-[#D1FAE5]'
                          : 'bg-[#FFE4E6]'
                      }
                  `}
              >
                <div
                  className={`
                         w-16 h-16 rounded-full flex items-center justify-center border-[4px] border-white shadow-lg mb-2 relative z-10
                         ${
                           result.status === 'ADMITTED'
                             ? 'bg-green-500 text-white'
                             : 'bg-red-500 text-white'
                         }
                      `}
                >
                  {result.status === 'ADMITTED' ? (
                    <CheckCircle2 className="w-8 h-8" />
                  ) : (
                    <XCircle className="w-8 h-8" />
                  )}
                </div>
                <h2
                  className={`
                         text-2xl font-black uppercase tracking-tight relative z-10
                         ${
                           result.status === 'ADMITTED'
                             ? 'text-green-800'
                             : 'text-red-800'
                         }
                      `}
                >
                  {result.status}
                </h2>
                <p
                  className={`
                         text-[10px] font-bold uppercase tracking-wider opacity-70 relative z-10
                         ${
                           result.status === 'ADMITTED'
                             ? 'text-green-700'
                             : 'text-red-700'
                         }
                      `}
                >
                  {result.reason || 'Verification Successful'}
                </p>

                {/* Decorative Background Pattern */}
                <div
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle, currentColor 1px, transparent 1px)',
                    backgroundSize: '10px 10px',
                    color: result.status === 'ADMITTED' ? '#065F46' : '#991B1B',
                  }}
                />
              </div>

              {/* BOTTOM SECTION: DETAILS */}
              <div className="p-6 bg-white">
                {/* Token Grid */}
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex items-center gap-4 mb-5">
                  <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center border border-gray-200 shadow-sm text-gray-400 font-bold text-sm">
                    {result.token_id.toString().slice(-2)}
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                      Token ID
                    </p>
                    <p className="text-xl font-black text-slate-900 font-mono">
                      #{result.token_id}
                    </p>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm mb-6">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-0.5">
                      Owner
                    </p>
                    <p
                      className="font-bold text-slate-900 truncate"
                      title={result.owner_name}
                    >
                      {result.owner_name}
                    </p>
                    <p className="text-[10px] text-gray-400 truncate">
                      {result.buyer_address}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-0.5">
                      Seat
                    </p>
                    {result.seat_section ? (
                      <Badge
                        variant="secondary"
                        className="bg-gray-100 text-gray-700 border-0 px-2 py-0.5 text-[10px]"
                      >
                        {result.seat_section}, Row {result.seat_row}
                      </Badge>
                    ) : (
                      <span className="font-medium text-gray-400">
                        Standing
                      </span>
                    )}
                  </div>
                  <div className="col-span-2 pt-3 border-t border-gray-100 flex justify-between items-center">
                    <span className="font-bold text-gray-500 text-xs">
                      {result.ticket_tier}
                    </span>
                    <Badge className="bg-[#3D37F1]/10 text-[#3D37F1] hover:bg-[#3D37F1]/20 border-0 h-5 text-[10px]">
                      Standard
                    </Badge>
                  </div>
                </div>

                {/* Action Button */}
                <Button
                  onClick={resetScanner}
                  className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-xl transition-all hover:scale-[1.02] active:scale-95"
                >
                  Admit & Scan Next
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* BOTTOM: MANUAL INPUT */}
        <div className="pointer-events-auto max-w-xl mx-auto w-full mb-6">
          <div className="bg-white/90 backdrop-blur-xl border border-white/20 p-2 pl-3 rounded-full shadow-2xl flex gap-3 items-center group focus-within:ring-2 ring-[#3D37F1]/50 transition-all">
            <Hash className="w-5 h-5 text-gray-400 group-focus-within:text-[#3D37F1]" />
            <Input
              value={manualCode}
              onChange={e => setManualCode(e.target.value)}
              type="text"
              placeholder="Enter Token ID manually..."
              className="h-12 border-0 bg-transparent rounded-none focus-visible:ring-0 text-lg text-gray-900 font-mono placeholder:text-gray-400 p-0"
            />
            <Button
              onClick={handleManualSubmit}
              size="icon"
              className="h-10 w-10 rounded-full bg-[#3D37F1] hover:bg-[#2b25c5] shadow-lg shrink-0"
            >
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>

          {/* SIMULATION TOOLS */}
          <div className="mt-4 flex justify-center gap-3">
            <Button
              onClick={() => handleScan('TEST-VALID')}
              variant="secondary"
              className="h-8 rounded-full text-xs font-bold bg-white/80 backdrop-blur shadow-sm hover:bg-white text-green-600"
            >
              Sim Valid
            </Button>
            <Button
              onClick={() => handleScan('TEST-USED')}
              variant="secondary"
              className="h-8 rounded-full text-xs font-bold bg-white/80 backdrop-blur shadow-sm hover:bg-white text-orange-600"
            >
              Sim Used
            </Button>
            <Button
              onClick={() => handleScan('TEST-INVALID')}
              variant="secondary"
              className="h-8 rounded-full text-xs font-bold bg-white/80 backdrop-blur shadow-sm hover:bg-white text-red-600"
            >
              Sim Invalid
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
