'use client';

import { Button } from '@/components/ui/button';
import { H1, H4, Typography } from '@/components/ui/typography';
import { safeApiCall } from '@/lib/api';
import { getApiTicketsByTokenId } from '@/sdk/output/sdk.gen';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Info,
  MapPin,
  Shield,
  Sparkles,
  Ticket as TicketIcon,
  XCircle,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { formatEther } from 'viem';

type TicketStatus = 'VALID' | 'USED' | 'EXPIRED' | 'CANCELLED';

const STATUS_CONFIG: Record<
  string,
  {
    gradient: string;
    label: string;
    bg: string;
    text: string;
    icon: typeof CheckCircle2;
  }
> = {
  VALID: {
    gradient: 'from-green-400 to-emerald-500',
    label: 'Valid Ticket',
    bg: 'bg-green-100',
    text: 'text-green-700',
    icon: CheckCircle2,
  },
  USED: {
    gradient: 'from-gray-400 to-gray-500',
    label: 'Used Ticket',
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    icon: CheckCircle2,
  },
  EXPIRED: {
    gradient: 'from-red-400 to-red-500',
    label: 'Expired',
    bg: 'bg-red-100',
    text: 'text-red-700',
    icon: XCircle,
  },
  CANCELLED: {
    gradient: 'from-orange-400 to-orange-500',
    label: 'Cancelled',
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    icon: XCircle,
  },
};

function formatCurrency(amount: string | number): string {
  try {
    const weiAmount =
      typeof amount === 'string' ? BigInt(amount) : BigInt(amount);
    const ethAmount = formatEther(weiAmount);
    return `${parseFloat(ethAmount).toLocaleString('en-US', {
      maximumFractionDigits: 6,
    })} ETH`;
  } catch (e) {
    console.error('Error formatting currency:', e);
    return '0 ETH';
  }
}

export default function TicketDetailPage() {
  const params = useParams();
  const tokenId = parseInt(params.id as string, 10);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const {
    data: ticket,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['ticket', tokenId],
    queryFn: async () => {
      return await safeApiCall(
        getApiTicketsByTokenId({ path: { tokenId: tokenId.toString() } }),
        { silent: true }
      );
    },
    enabled: !isNaN(tokenId),
  });

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Typography level="lg" colorStyle="muted">
          Loading ticket details...
        </Typography>
      </main>
    );
  }

  if (error || !ticket) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Typography level="lg" colorStyle="muted" className="mb-4">
            Ticket not found
          </Typography>
          <Link href="/tickets">
            <Button variant="purple">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to My Tickets
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  const statusConfig = STATUS_CONFIG[ticket.status];

  return (
    <main className="min-h-screen bg-gray-50 font-sans relative overflow-hidden">
      {/* Subtle Light Background Effects */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-linear-to-b from-purple-50/80 to-transparent pointer-events-none z-0" />
      <div className="absolute top-20 right-[-100px] w-[500px] h-[500px] bg-blue-100/40 rounded-full blur-[100px] pointer-events-none z-0" />
      <div className="absolute top-40 left-[-100px] w-[400px] h-[400px] bg-purple-100/40 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Header */}
      <section className="relative pt-10 pb-8 px-4 md:px-16 z-10">
        <div className="container mx-auto">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-[#3337BF] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to My Tickets
          </Link>
        </div>
      </section>

      {/* Main Content */}
      <section className="relative container mx-auto px-4 md:px-16 pb-16 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left: Ticket Visual */}
          <div className="relative">
            {/* Ticket Card Design */}
            <div className="relative bg-white rounded-3xl overflow-hidden shadow-2xl shadow-gray-200/50 border border-white/50">
              {/* Event Image Header */}
              <div className="relative h-[280px] bg-linear-to-br from-purple-600 to-blue-600">
                {ticket.event.images && ticket.event.images.length > 0 && (
                  <Image
                    src={ticket.event.images[0].url}
                    alt={ticket.event.name}
                    fill
                    className="object-cover"
                    priority
                    unoptimized
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

                {/* Status Badge */}
                <div
                  className={`absolute top-4 right-4 px-4 py-2 bg-white/90 backdrop-blur-md rounded-full shadow-lg z-10 flex items-center gap-2`}
                >
                  <statusConfig.icon
                    className={`w-4 h-4 ${statusConfig.text}`}
                  />
                  <span className={`text-sm font-bold ${statusConfig.text}`}>
                    {statusConfig.label}
                  </span>
                </div>

                {/* Event Title on Image */}
                <div className="absolute bottom-4 left-4 right-4 z-10">
                  <H1 className="text-white text-2xl md:text-3xl leading-tight font-bold drop-shadow-md">
                    {ticket.event.name}
                  </H1>
                </div>
              </div>

              {/* Ticket Tear Line */}
              <div className="relative flex items-center bg-white">
                <div className="w-6 h-6 bg-gray-50 rounded-full -ml-3 shadow-inner" />
                <div className="flex-1 border-t-2 border-dashed border-gray-200 mx-2" />
                <div className="w-6 h-6 bg-gray-50 rounded-full -mr-3 shadow-inner" />
              </div>

              {/* Ticket Details */}
              <div className="p-6 space-y-6 bg-white">
                {/* Date, Time, Venue */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100 flex flex-col justify-between h-full">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="w-4 h-4 text-[#3337BF]" />
                      <Typography
                        level="xs"
                        className="text-purple-600 font-semibold"
                      >
                        Date
                      </Typography>
                    </div>
                    <Typography level="base" weight="bold" color="primary">
                      {format(
                        new Date(ticket.event.eventStartDateTime),
                        'MMM d, yyyy'
                      )}
                    </Typography>
                  </div>
                  <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100 flex flex-col justify-between h-full">
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <Typography
                        level="xs"
                        className="text-blue-600 font-semibold"
                      >
                        Time
                      </Typography>
                    </div>
                    <div>
                      <Typography
                        level="base"
                        weight="bold"
                        color="primary"
                        className="mb-1"
                      >
                        {format(
                          new Date(ticket.event.eventStartDateTime),
                          'h:mm a'
                        )}
                      </Typography>
                      <Typography level="xs" colorStyle="muted">
                        {' '}
                        Until{' '}
                        {format(
                          new Date(ticket.event.eventEndDateTime),
                          'h:mm a'
                        )}
                      </Typography>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-4 h-4 text-gray-600" />
                    <Typography
                      level="xs"
                      className="text-gray-600 font-semibold"
                    >
                      Venue
                    </Typography>
                  </div>
                  <Typography level="base" weight="bold" color="primary">
                    {ticket.event.venue}
                  </Typography>
                </div>

                {/* Seat Info */}
                <div className="bg-linear-to-r from-[#3337BF] to-[#5522CC] rounded-2xl p-5 text-white shadow-lg shadow-purple-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <Typography level="xs" className="text-white/80">
                        Ticket Tier
                      </Typography>
                      <Typography
                        level="lg"
                        weight="bold"
                        className="text-white flex items-center gap-2"
                      >
                        <Sparkles className="w-4 h-4" />
                        {ticket.tier.tierName}
                      </Typography>
                    </div>
                    {ticket.seat && (
                      <div className="text-right">
                        <Typography level="xs" className="text-white/80">
                          Seat
                        </Typography>
                        <Typography
                          level="lg"
                          weight="bold"
                          className="text-white"
                        >
                          {ticket.seatRow && `Row ${ticket.seatRow} • `}Seat{' '}
                          {ticket.seat}
                        </Typography>
                      </div>
                    )}
                  </div>
                </div>

                {/* Token ID \u0026 Price */}
                <div className="flex justify-between items-center py-4 border-t border-gray-100">
                  <div>
                    <Typography level="xs" colorStyle="muted">
                      Token ID{' '}
                    </Typography>
                    <Typography
                      level="lg"
                      weight="bold"
                      color="primary"
                      className="font-mono text-gray-700"
                    >
                      #{ticket.tokenId}
                    </Typography>
                  </div>
                  <div className="text-right">
                    <Typography level="xs" colorStyle="muted">
                      Purchase Price{' '}
                    </Typography>
                    <Typography level="base" weight="bold" color="primary">
                      {formatCurrency(ticket.purchasePrice)}
                    </Typography>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <div className="absolute -top-4 -right-4 w-20 h-20 bg-linear-to-br from-[#3337BF] to-purple-600 rounded-full flex items-center justify-center shadow-xl rotate-12 ring-4 ring-white">
              <TicketIcon className="w-9 h-9 text-white" />
            </div>
          </div>

          {/* Right: QR Code & Actions */}
          <div className="space-y-6">
            {/* QR Code Section */}
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-white/60 shadow-xl shadow-gray-100/50">
              <div className="text-center mb-6">
                <Typography
                  level="xs"
                  className="text-gray-500 uppercase tracking-wider mb-2 font-bold"
                >
                  Scan for Entry
                </Typography>
                <H4 color="primary">Your Ticket QR Code</H4>
                {ticket.isUsed && (
                  <div className="mt-2 inline-flex items-center px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-bold">
                    Already Scanned
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-4 mx-auto w-fit shadow-lg border border-gray-100 relative">
                <Image
                  src={ticket.qrCodeUrl}
                  alt="Ticket QR Code"
                  width={200}
                  height={200}
                  className={`rounded-lg ${
                    ticket.status !== 'VALID' ? 'opacity-30' : ''
                  }`}
                />
                {ticket.status !== 'VALID' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="bg-gray-900/80 text-white px-3 py-1 rounded-md text-sm font-bold skew-y-[-10deg]">
                      {ticket.status}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6 p-4 bg-blue-50/80 rounded-xl border border-blue-100">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <Typography level="sm" className="text-blue-800">
                    Present this QR code at the venue entrance. Make sure your
                    screen brightness is at maximum for easy scanning.
                  </Typography>
                </div>
              </div>
            </div>

            {/* Detailed Info Accordion / Blocks */}
            <div className="space-y-4">
              {/* 1. Blockchain Details */}
              <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-lg shadow-gray-100/50">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-purple-600" />
                  <Typography
                    level="sm"
                    weight="semibold"
                    className="text-gray-900"
                  >
                    Blockchain Metadata
                  </Typography>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-500 font-medium">
                        Owner Address
                      </span>
                      <button
                        onClick={() =>
                          ticket.owner.walletAddress &&
                          handleCopy(
                            ticket.owner.walletAddress,
                            'Owner Address'
                          )
                        }
                        className="text-gray-400 hover:text-purple-600"
                      >
                        {copiedField === 'Owner Address' ? (
                          <Check className="w-3 h-3 text-green-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                    <div className="font-mono text-xs text-gray-700 break-all bg-white/50 p-2 rounded-lg border border-gray-100">
                      {ticket.owner.walletAddress || 'Unknown'}
                    </div>
                  </div>

                  {ticket.metadataUri && (
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-gray-500 font-medium">
                          Metadata URI
                        </span>
                        <button
                          onClick={() =>
                            handleCopy(ticket.metadataUri!, 'Metadata URI')
                          }
                          className="text-gray-400 hover:text-purple-600"
                        >
                          {copiedField === 'Metadata URI' ? (
                            <Check className="w-3 h-3 text-green-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                      <div className="font-mono text-xs text-gray-700 truncate bg-white/50 p-2 rounded-lg border border-gray-100">
                        {ticket.metadataUri}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Purchase Details */}
              <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-lg shadow-gray-100/50">
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="w-5 h-5 text-green-600" />
                  <Typography
                    level="sm"
                    weight="semibold"
                    className="text-gray-900"
                  >
                    Ticket Information
                  </Typography>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Created</span>
                    <span className="font-medium">
                      {format(new Date(ticket.createdAt), 'MMM d, yyyy h:mm a')}
                    </span>
                  </div>
                  {ticket.usedAt && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Used At</span>
                      <span className="font-medium">
                        {format(new Date(ticket.usedAt), 'MMM d, yyyy h:mm a')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
