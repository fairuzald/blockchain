'use client';

import { Button } from '@/components/ui/button';
import { H1, H4, Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import {
  Activity,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Hash,
  Info,
  MapPin,
  Send,
  Shield,
  Sparkles,
  Ticket as TicketIcon,
  User,
  Wallet,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

// ============================================================================
// TYPES & MOCK DATA (Full Schema Match)
// ============================================================================

// Enum Types from Schema
type TicketStatus = 'VALID' | 'USED' | 'EXPIRED' | 'CANCELLED';
type EventStatus = 'DRAFT' | 'ACTIVE' | 'SOLD_OUT' | 'CANCELLED' | 'COMPLETED';
type TransactionType = 'PURCHASE' | 'REFUND' | 'TRANSFER_IN' | 'TRANSFER_OUT';
type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
type VenueEntryStatus = 'ADMITTED' | 'REJECTED';

// Comprehensive Ticket Data Structure matching constraints in schema.sql
const MOCK_TICKET = {
  // --- TABLE: tickets ---
  id: 'ticket-1',
  tokenId: 1234,
  eventId: 'event-1',
  tierId: 'tier-1',
  ownerId: 'user-1',
  purchasePrice: 399000000, // stored as BigInt in DB (wei/smallest unit), mocking as number here
  seatNumber: '105',
  seatRow: 'D',
  seatSection: 'Section 1',
  qrCodeUrl:
    'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=TICKET-1234',
  metadataUri: 'ipfs://QmHashToMetadataJSON',
  isUsed: false,
  usedAt: null, // TIMESTAMP
  txHash: 'REDACTED',
  status: 'VALID' as TicketStatus,
  createdAt: new Date('2026-01-01T10:00:00'),
  updatedAt: new Date('2026-01-01T10:00:00'),

  // --- TABLE: events ---
  event: {
    id: 'event-1',
    blockchainEventId: 1,
    name: 'Taylor Swift: The Eras Tour',
    description:
      "Experience the magic of Taylor Swift live in concert. The Eras Tour celebrates all of Taylor's musical eras, from her country beginnings to her pop superstardom.",
    venue: 'Royal Albert Hall', // Matches 'venue' column
    city: 'London',
    address: 'Kensington Gore, South Kensington, London SW7 2AP, UK',
    categoryId: 'cat-1',
    eventStartDateTime: new Date('2026-06-04T20:00:00'),
    eventEndDateTime: new Date('2026-06-04T23:30:00'),
    taxRate: 10.0,
    organizerId: 'org-1',
    ipfsMetadataHash: 'QmHashToEventMetadata',
    status: 'ACTIVE' as EventStatus,
    isFeatured: true,
  },

  // --- TABLE: ticket_tiers ---
  tier: {
    id: 'tier-1',
    tierName: 'VIP',
    description:
      'VIP access with premium seating, exclusive merchandise, and meet & greet opportunity.',
    price: 399000000,
    maxCapacity: 500,
    requiresSeat: true,
    isActive: true,
    saleStartDate: new Date('2025-12-01T00:00:00'),
    saleEndDate: new Date('2026-06-04T19:00:00'),
  },

  // --- TABLE: users (Owner) ---
  owner: {
    id: 'user-1',
    walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f8fE21',
    fullName: 'John Doe',
    displayName: 'johndoe',
    email: 'john@example.com',
    ensName: 'johndoe.eth',
    avatarUrl: 'https://github.com/shadcn.png',
  },

  // --- TABLE: users (Organizer) ---
  organizer: {
    id: 'org-1',
    walletAddress: '0xOrganizerAddress...',
    displayName: 'Live Nation Entertainment',
    email: 'contact@livenation.com',
    avatarUrl: null,
  },

  // --- TABLE: transactions (Buying this ticket) ---
  transaction: {
    id: 'tx-1',
    txHash:
      'REDACTED', // Unique constraint
    userId: 'user-1',
    eventId: 'event-1',
    ticketId: 'ticket-1',
    tokenId: 1234,
    type: 'PURCHASE' as TransactionType,
    amount: 399000000,
    status: 'COMPLETED' as TransactionStatus,
    fromAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f8fE21',
    toAddress: '0xContractAddress...',
    blockNumber: 12345678,
    gasUsed: 150000,
    gasFee: 3000000000000000, // wei
    createdAt: new Date('2026-01-01T10:00:00'),
  },

  // --- TABLE: venue_entries (Latest entry scan) ---
  lastVenueEntry: null as null | {
    status: VenueEntryStatus;
    scannedAt: Date;
    scannedBy: string;
    reason?: string;
  },

  // --- TABLE: categories ---
  category: {
    id: 'cat-1',
    name: 'Music',
    iconUrl: '/icons/music.svg',
  },

  // --- TABLE: event_images ---
  eventImage:
    'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
};

const STATUS_CONFIG: Record<
  string,
  { gradient: string; label: string; bg: string; text: string }
> = {
  VALID: {
    gradient: 'from-green-400 to-emerald-500',
    label: '✓ Valid',
    bg: 'bg-green-100',
    text: 'text-green-700',
  },
  USED: {
    gradient: 'from-gray-400 to-gray-500',
    label: 'Used',
    bg: 'bg-gray-100',
    text: 'text-gray-700',
  },
  EXPIRED: {
    gradient: 'from-red-400 to-red-500',
    label: 'Expired',
    bg: 'bg-red-100',
    text: 'text-red-700',
  },
  CANCELLED: {
    gradient: 'from-orange-400 to-orange-500',
    label: 'Cancelled',
    bg: 'bg-orange-100',
    text: 'text-orange-700',
  },
};

// Helper for currency formatting (assuming 1 unit = 1,000,000 for simplicity or USD)
// In real app, handle Wei conversion properly (18 decimals)
function formatCurrency(amount: number): string {
  // Mocking: dividing by 1e6 to simulate
  return `$${(amount / 1000000).toFixed(2)}`;
}

function formatGasFee(wei: number): string {
  return `${(wei / 1e18).toFixed(6)} ETH`;
}

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function truncateHash(hash: string): string {
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}

// ============================================================================
// MAIN PAGE
// ============================================================================

export default function TicketDetailPage() {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const ticket = MOCK_TICKET;
  const statusConfig = STATUS_CONFIG[ticket.status];

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <main className="min-h-screen bg-gray-50 font-sans relative overflow-hidden">
      {/* Subtle Light Background Effects */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-purple-50/80 to-transparent pointer-events-none z-0" />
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
              <div className="relative h-[280px]">
                <Image
                  src={ticket.eventImage}
                  alt={ticket.event.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Category Badge */}
                <div className="absolute top-4 left-4 px-3 py-1 bg-white/20 backdrop-blur-md border border-white/30 rounded-full">
                  <Typography level="xs" weight="bold" className="text-white">
                    {ticket.category.name}
                  </Typography>
                </div>

                {/* Status Badge */}
                <div
                  className={`absolute top-4 right-4 px-4 py-1.5 bg-gradient-to-r ${statusConfig.gradient} rounded-full shadow-lg`}
                >
                  <Typography level="sm" weight="bold" className="text-white">
                    {statusConfig.label}
                  </Typography>
                </div>

                {/* Event Title on Image */}
                <div className="absolute bottom-4 left-4 right-4">
                  <Typography level="xs" className="text-white/80 mb-1">
                    {ticket.organizer.displayName}
                  </Typography>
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
                  <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-[#3337BF]" />
                      <Typography
                        level="xs"
                        className="text-purple-600 font-semibold"
                      >
                        Date
                      </Typography>
                    </div>
                    <Typography level="base" weight="bold" color="primary">
                      {format(ticket.event.eventStartDateTime, 'MMM d, yyyy')}
                    </Typography>
                  </div>
                  <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <Typography
                        level="xs"
                        className="text-blue-600 font-semibold"
                      >
                        Time
                      </Typography>
                    </div>
                    <Typography level="base" weight="bold" color="primary">
                      {format(ticket.event.eventStartDateTime, 'h:mm a')}
                    </Typography>
                    <Typography level="xs" colorStyle="muted">
                      Until {format(ticket.event.eventEndDateTime, 'h:mm a')}
                    </Typography>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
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
                  <Typography level="sm" colorStyle="muted">
                    {ticket.event.address}
                  </Typography>
                  <Typography level="sm" colorStyle="muted">
                    {ticket.event.city}
                  </Typography>
                </div>

                {/* Seat Info */}
                <div className="bg-gradient-to-r from-[#3337BF] to-[#5522CC] rounded-2xl p-5 text-white shadow-lg shadow-purple-500/20">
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
                    {ticket.tier.requiresSeat && (
                      <div className="text-right">
                        <Typography level="xs" className="text-white/80">
                          Seat
                        </Typography>
                        <Typography
                          level="lg"
                          weight="bold"
                          className="text-white"
                        >
                          Row {ticket.seatRow} • Seat {ticket.seatNumber}
                        </Typography>
                        <Typography level="xs" className="text-white/70">
                          {ticket.seatSection}
                        </Typography>
                      </div>
                    )}
                  </div>
                </div>

                {/* Token ID & Price */}
                <div className="flex justify-between items-center py-4 border-t border-gray-100">
                  <div>
                    <Typography level="xs" colorStyle="muted">
                      Token ID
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
                      Purchase Price
                    </Typography>
                    <Typography level="lg" weight="bold" color="primary">
                      {formatCurrency(ticket.purchasePrice)}
                    </Typography>
                  </div>
                </div>

                {/* Tier Description */}
                <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
                  <div className="flex items-center gap-2 mb-1">
                    <StarIcon className="w-4 h-4 text-yellow-600" />
                    <Typography
                      level="xs"
                      className="text-yellow-700 font-bold uppercase"
                    >
                      Includes
                    </Typography>
                  </div>
                  <Typography level="sm" className="text-yellow-800">
                    {ticket.tier.description}
                  </Typography>
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-[#3337BF] to-purple-600 rounded-full flex items-center justify-center shadow-xl rotate-12 ring-4 ring-white">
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

            {/* Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="h-14 rounded-xl bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-sm"
              >
                <Download className="w-5 h-5 mr-2" />
                Download PDF
              </Button>
              <Button
                variant="outline"
                className="h-14 rounded-xl bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-sm"
              >
                <Wallet className="w-5 h-5 mr-2" />
                Add to Wallet
              </Button>
            </div>

            {ticket.status === 'VALID' && (
              <Button
                variant="purple"
                className="w-full h-14 rounded-xl text-lg shadow-lg shadow-purple-500/20"
              >
                <Send className="w-5 h-5 mr-2" />
                Transfer Ticket
              </Button>
            )}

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

                <div className="space-y-3">
                  {/* Owner */}
                  <div className="flex items-center justify-between p-3 bg-white/50 border border-white/60 rounded-xl shadow-sm">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-purple-600" />
                      <div>
                        <Typography level="xs" colorStyle="muted">
                          Owner
                        </Typography>
                        <Typography
                          level="sm"
                          className="text-gray-900 font-mono font-medium"
                        >
                          {ticket.owner.ensName ||
                            truncateAddress(ticket.owner.walletAddress)}
                        </Typography>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        handleCopy(ticket.owner.walletAddress, 'owner')
                      }
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      {copiedField === 'owner' ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>

                  {/* Transaction Hash */}
                  <div className="flex items-center justify-between p-3 bg-white/50 border border-white/60 rounded-xl shadow-sm">
                    <div className="flex items-center gap-3">
                      <Hash className="w-4 h-4 text-blue-600" />
                      <div>
                        <Typography level="xs" colorStyle="muted">
                          Tx Hash
                        </Typography>
                        <Typography
                          level="sm"
                          className="text-gray-900 font-mono font-medium"
                        >
                          {truncateHash(ticket.transaction.txHash)}
                        </Typography>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          handleCopy(ticket.transaction.txHash, 'tx')
                        }
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        {copiedField === 'tx' ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      <a
                        href={`https://etherscan.io/tx/${ticket.transaction.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 text-gray-400" />
                      </a>
                    </div>
                  </div>

                  {/* Metadata URI */}
                  <div className="flex items-center justify-between p-3 bg-white/50 border border-white/60 rounded-xl shadow-sm">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-orange-500" />
                      <div>
                        <Typography level="xs" colorStyle="muted">
                          Metadata URI
                        </Typography>
                        <Typography
                          level="sm"
                          className="text-gray-900 font-mono font-medium truncate w-[150px]"
                        >
                          {ticket.metadataUri}
                        </Typography>
                      </div>
                    </div>
                    <button
                      onClick={() => handleCopy(ticket.metadataUri, 'uri')}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      {copiedField === 'uri' ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-3 pt-3">
                    <div className="text-center p-3 bg-white/50 border border-white/60 rounded-xl shadow-sm">
                      <Typography level="xs" colorStyle="muted">
                        Block
                      </Typography>
                      <Typography
                        level="sm"
                        weight="bold"
                        className="text-gray-900"
                      >
                        #{ticket.transaction.blockNumber}
                      </Typography>
                    </div>
                    <div className="text-center p-3 bg-white/50 border border-white/60 rounded-xl shadow-sm">
                      <Typography level="xs" colorStyle="muted">
                        Gas Fee
                      </Typography>
                      <Typography
                        level="sm"
                        weight="bold"
                        className="text-gray-900"
                      >
                        {formatGasFee(ticket.transaction.gasFee)}
                      </Typography>
                    </div>
                    <div className="text-center p-3 bg-white/50 border border-white/60 rounded-xl shadow-sm">
                      <Typography level="xs" colorStyle="muted">
                        Status
                      </Typography>
                      <Typography
                        level="sm"
                        weight="bold"
                        className="text-green-600"
                      >
                        {ticket.transaction.status}
                      </Typography>
                    </div>
                  </div>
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
                    Purchase Details
                  </Typography>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Date</span>
                    <span className="font-medium">
                      {format(ticket.transaction.createdAt, 'PPpp')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Amount Paid</span>
                    <span className="font-medium">
                      {formatCurrency(ticket.transaction.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tax/Fee Rate</span>
                    <span className="font-medium">{ticket.event.taxRate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">From</span>
                    <span className="font-mono text-xs">
                      {truncateAddress(ticket.transaction.fromAddress)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Venue Entry Log (if exists) */}
              {ticket.lastVenueEntry && (
                <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-lg shadow-gray-100/50">
                  <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-5 h-5 text-red-500" />
                    <Typography
                      level="sm"
                      weight="semibold"
                      className="text-gray-900"
                    >
                      Venue Entry Log
                    </Typography>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status</span>
                      <span
                        className={`font-bold ${
                          ticket.lastVenueEntry.status === 'ADMITTED'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {ticket.lastVenueEntry.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Scanned At</span>
                      <span>
                        {format(ticket.lastVenueEntry.scannedAt, 'PPpp')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Scanned By</span>
                      <span className="font-mono">
                        {truncateAddress(ticket.lastVenueEntry.scannedBy)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path
        fillRule="evenodd"
        d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
        clipRule="evenodd"
      />
    </svg>
  );
}
