'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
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
  Loader2,
  Maximize2,
  Minimize2,
  Ticket,
  User,
  XCircle,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { postApiTicketsByTokenIdVerify, postApiTicketsByTokenIdMarkUsed, getApiEventsByEventId } from '@/sdk/output/sdk.gen';
import { useAccount, useWalletClient, useDisconnect, useConnect } from 'wagmi';
import { eventTicketContract } from '@/lib/contracts/config';
import { injected } from 'wagmi/connectors';

interface QRCodeData {
  tokenId: number;
  contractAddress: string;
}

type VenueEntryLog = {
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

export default function VenueEventScannerPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const { disconnect } = useDisconnect();
  const { connect } = useConnect();

  const [scanLogs, setScanLogs] = useState<VenueEntryLog[]>([]);
  const [isScanning, setIsScanning] = useState(true);
  const [result, setResult] = useState<VenueEntryLog | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [isLogExpanded, setIsLogExpanded] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [eventName, setEventName] = useState('Loading...');
  const [eventCapacity, setEventCapacity] = useState(0);
  const [venueStaffWallet, setVenueStaffWallet] = useState<string | null>(null);
  const [expectedOwner, setExpectedOwner] = useState<string | null>(null);
  const [verificationStep, setVerificationStep] = useState<'scan' | 'verify_ownership' | 'admit'>('scan');

  const totalEntries = scanLogs.filter(l => l.status === 'ADMITTED').length;
  const rejected = scanLogs.filter(l => l.status === 'REJECTED').length;

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await getApiEventsByEventId({
          path: { eventId: eventId },
        });

        if (response.data?.data) {
          const event = response.data.data;
          setEventName(event.name || 'Unknown Event');

          const totalCapacity = event.tiers?.reduce((sum, tier) => sum + (tier.maxCapacity || 0), 0) || 0;
          setEventCapacity(totalCapacity);
        }
      } catch (error) {
        console.error('Error loading event:', error);
        setEventName('Unknown Event');
      }
    };

    loadEvent();
  }, [eventId]);

  useEffect(() => {
    if (address && !venueStaffWallet && verificationStep === 'scan') {
      setVenueStaffWallet(address);
      toast.success('Venue staff wallet connected');
    }
  }, [address, venueStaffWallet, verificationStep]);

  const handleScan = (rawValue: string) => {
    if (!isScanning || isProcessing) return;
    processCode(rawValue);
  };

  const processCode = async (code: string) => {
    setIsScanning(false);
    setIsProcessing(true);

    try {
      let qrData: QRCodeData;

      try {
        qrData = JSON.parse(code);
      } catch {
        qrData = {
          tokenId: parseInt(code.replace(/\D/g, '') || '0'),
          contractAddress: eventTicketContract.address,
        };
      }

      if (!qrData.tokenId) {
        toast.error('Invalid QR code format');
        setIsProcessing(false);
        setIsScanning(true);
        return;
      }

      if (!venueStaffWallet) {
        toast.error('Venue staff wallet not connected');
        setIsProcessing(false);
        setIsScanning(true);
        return;
      }

      toast.loading('Checking ticket on blockchain...');

      const response = await postApiTicketsByTokenIdVerify({
        path: { tokenId: qrData.tokenId.toString() },
        body: {
          eventId: eventId,
        },
      });

      toast.dismiss();

      if (!response.data?.data) {
        toast.error('Failed to verify ticket');
        setIsProcessing(false);
        setIsScanning(true);
        return;
      }

      const verificationResult = response.data.data;

      if (!verificationResult.valid) {
        const newEntry: VenueEntryLog = {
          id: Math.random().toString(36).substr(2, 9),
          token_id: qrData.tokenId,
          event_id: eventId,
          buyer_address: verificationResult.owner || 'Unknown',
          status: 'REJECTED',
          reason: verificationResult.message,
          scanned_at: new Date(),
          scanned_by: venueStaffWallet,
          ticket_tier: verificationResult.tier,
          owner_name: verificationResult.owner || 'Unknown',
        };

        setScanLogs(prev => [newEntry, ...prev]);
        setResult(newEntry);
        toast.error(verificationResult.message || 'Entry Denied');
        setIsProcessing(false);
        return;
      }

      setExpectedOwner(verificationResult.owner || null);
      setResult({
        id: Math.random().toString(36).substr(2, 9),
        token_id: qrData.tokenId,
        event_id: eventId,
        buyer_address: verificationResult.owner || 'Unknown',
        status: 'ADMITTED',
        reason: verificationResult.message,
        scanned_at: new Date(),
        scanned_by: venueStaffWallet,
        ticket_tier: verificationResult.tier,
        seat_number: verificationResult.seat?.split(' ')[1],
        seat_row: verificationResult.seat?.split(',')[0],
        owner_name: verificationResult.owner || 'Unknown',
      });

      setVerificationStep('verify_ownership');
      toast.success('Ticket valid! Now attendee must connect wallet to prove ownership');

      if (address && address !== venueStaffWallet) {
        handleOwnershipVerification();
      }
    } catch (error) {
      console.error('Error verifying ticket:', error);
      toast.error('Failed to verify ticket');
      setIsScanning(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOwnershipVerification = async () => {
    if (!address || !expectedOwner) return;

    if (address.toLowerCase() === venueStaffWallet?.toLowerCase()) {
      toast.error('This is the venue staff wallet. Attendee must connect their wallet!');
      return;
    }

    if (address.toLowerCase() !== expectedOwner.toLowerCase()) {
      toast.error('Ownership verification failed! This wallet does not own the ticket.');

      const rejectedEntry: VenueEntryLog = {
        ...result!,
        status: 'REJECTED',
        reason: `Ownership mismatch: Expected ${expectedOwner}, got ${address}`,
      };

      setScanLogs(prev => [rejectedEntry, ...prev]);
      setResult(rejectedEntry);
      setVerificationStep('scan');
      setExpectedOwner(null);

      disconnect();
      setTimeout(() => {
        if (venueStaffWallet) {
          connect({ connector: injected() });
        }
      }, 500);

      return;
    }

    toast.success('Ownership verified! Attendee owns this ticket.');
    setVerificationStep('admit');
  };

  useEffect(() => {
    if (verificationStep === 'verify_ownership' && address && address !== venueStaffWallet) {
      handleOwnershipVerification();
    }
  }, [address, verificationStep, expectedOwner, venueStaffWallet]);

  const admitAttendee = async () => {
    if (!result || !venueStaffWallet) {
      toast.error('Cannot admit attendee');
      return;
    }

    if (verificationStep !== 'admit') {
      toast.error('Please verify attendee ownership first');
      return;
    }

    try {
      setIsProcessing(true);

      disconnect();
      toast.loading('Switching to venue staff wallet...');

      await new Promise(resolve => setTimeout(resolve, 1000));

      connect({ connector: injected() });

      await new Promise(resolve => setTimeout(resolve, 2000));

      if (!walletClient) {
        toast.error('Venue staff wallet not connected');
        setIsProcessing(false);
        return;
      }

      toast.loading('Marking ticket as used on blockchain...');

      const tx = await walletClient.writeContract({
        ...eventTicketContract,
        functionName: 'markAsUsed',
        args: [BigInt(result.token_id), BigInt(0)],
        account: venueStaffWallet as `0x${string}`,
      });

      toast.loading('Confirming transaction...');

      await postApiTicketsByTokenIdMarkUsed({
        path: { tokenId: result.token_id.toString() },
        body: {
          eventId: eventId,
          txHash: tx,
          scannedBy: venueStaffWallet,
        },
      });

      const admittedEntry: VenueEntryLog = {
        ...result,
        status: 'ADMITTED',
      };

      setScanLogs(prev => [admittedEntry, ...prev]);

      toast.dismiss();
      toast.success('Attendee admitted successfully!');
      resetScanner();
    } catch (error: unknown) {
      console.error('Error admitting attendee:', error);
      toast.dismiss();
      if (error && typeof error === 'object' && 'message' in error) {
        const errorMessage = (error as { message: string }).message;
        if (errorMessage.includes('TicketAlreadyUsed')) {
          toast.error('Ticket has already been used');
        } else if (errorMessage.includes('Unauthorized')) {
          toast.error('You are not authorized to mark tickets');
        } else {
          toast.error('Failed to admit attendee');
        }
      } else {
        toast.error('Failed to admit attendee');
      }

      disconnect();
      setTimeout(() => {
        if (venueStaffWallet) {
          connect({ connector: injected() });
        }
      }, 500);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetScanner = () => {
    setResult(null);
    setIsScanning(true);
    setManualCode('');
    setExpectedOwner(null);
    setVerificationStep('scan');

    if (address !== venueStaffWallet) {
      disconnect();
      setTimeout(() => {
        if (venueStaffWallet) {
          connect({ connector: injected() });
        }
      }, 500);
    }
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
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />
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
                  title={eventName}
                >
                  {eventName}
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
                <p className="text-2xl font-black text-gray-800">{eventCapacity || '—'}</p>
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
                {scanLogs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                      <Ticket className="w-5 h-5 text-gray-400" />
                    </div>
                    <p className="text-xs font-bold text-gray-500">No logs yet</p>
                    <p className="text-[10px] text-gray-400">
                      Scan a ticket to see activity
                    </p>
                  </div>
                ) : (
                  scanLogs.map(log => (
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
                  ))
                )}
              </div>
            )}
            <div className={`p-2 bg-gray-50 text-[10px] text-center text-gray-400 border-t border-gray-100 ${!isLogExpanded && 'hidden'}`}>
              Live updates via WebSocket
            </div>
          </div>
        </div>

        {/* CENTER: RESULT MODAL - WITH OWNERSHIP VERIFICATION */}
        {result && (
          <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-auto bg-black/70 backdrop-blur-sm animate-in fade-in duration-200 px-4">
            <div className="w-full max-w-[400px] bg-white rounded-3xl overflow-hidden shadow-2xl transform transition-all animate-in zoom-in-95 duration-300">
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
                {/* Ownership Verification Step */}
                {verificationStep === 'verify_ownership' && result.status === 'ADMITTED' && (
                  <div className="mb-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                      <p className="text-sm font-bold text-blue-900">Step 2: Verify Ownership</p>
                    </div>
                    <p className="text-xs text-blue-700 mb-3">
                      Blockchain shows this ticket is owned by:
                    </p>
                    <p className="text-xs font-mono bg-white px-3 py-2 rounded-lg border border-blue-200 break-all mb-3">
                      {expectedOwner}
                    </p>
                    <p className="text-xs text-blue-700 font-bold">
                      → Ask attendee to connect their wallet to prove ownership
                    </p>
                  </div>
                )}

                {/* Ownership Verified */}
                {verificationStep === 'admit' && result.status === 'ADMITTED' && (
                  <div className="mb-4 p-4 bg-green-50 border-2 border-green-200 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <p className="text-sm font-bold text-green-900">Ownership Verified!</p>
                    </div>
                    <p className="text-xs text-green-700">
                      Connected wallet matches blockchain owner. Ready to admit.
                    </p>
                  </div>
                )}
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
                {result?.status === 'ADMITTED' ? (
                  <>
                    {verificationStep === 'verify_ownership' && (
                      <Button
                        disabled
                        className="w-full h-12 rounded-xl bg-blue-100 text-blue-700 font-bold shadow-xl cursor-not-allowed"
                      >
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse mr-2" />
                        Waiting for Attendee Wallet...
                      </Button>
                    )}
                    {verificationStep === 'admit' && (
                      <Button
                        onClick={admitAttendee}
                        disabled={isProcessing}
                        className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          'Admit & Scan Next'
                        )}
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    onClick={resetScanner}
                    className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-xl transition-all hover:scale-[1.02] active:scale-95"
                  >
                    Scan Next
                  </Button>
                )}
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

          {!venueStaffWallet && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
              <p className="text-xs text-yellow-800 text-center font-medium">
                Venue staff: Please connect your wallet to start scanning
              </p>
            </div>
          )}
          {venueStaffWallet && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-xs text-green-800 text-center font-medium">
                ✓ Venue Staff: {venueStaffWallet.slice(0, 6)}...{venueStaffWallet.slice(-4)}
              </p>
            </div>
          )}
          {isProcessing && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <p className="text-xs text-blue-800 font-medium">
                Processing ticket verification...
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
