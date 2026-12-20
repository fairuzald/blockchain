'use client';

import { CountdownTimer } from '@/components/checkout';
import { EventResponse } from '@/components/reservation/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { H3, H4, Typography } from '@/components/ui/typography';
import { ConnectWalletButton } from '@/components/wallet/ConnectWalletButton';
import { WalletStatus } from '@/components/wallet/WalletStatus';
import { useUser } from '@/contexts/UserContext';
import { useTicketPurchase } from '@/hooks/useTicketPurchase';
import { getApiEventsByEventId } from '@/sdk/output/sdk.gen';
import { format } from 'date-fns';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Ticket,
  Wallet,
} from 'lucide-react';
import Image from 'next/image';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { formatEther } from 'viem';
import { useAccount } from 'wagmi';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const { user } = useUser();
  const { isConnected } = useAccount();
  const { purchaseTickets, isPurchasing, purchaseStep } = useTicketPurchase();

  const eventId = params.id as string;
  const selectionString = searchParams.get('selection') || '';

  const [event, setEvent] = useState<EventResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Parse selection string "tierId:qty,tierId:qty"
  const selectedItems = useMemo(() => {
    if (!selectionString) return [];

    return selectionString
      .split(',')
      .map(item => {
        const [tierId, qtyStr] = item.split(':');
        return {
          tierId,
          quantity: Number(qtyStr),
        };
      })
      .filter(i => i.quantity > 0);
  }, [selectionString]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setIsLoading(true);
        const response = await getApiEventsByEventId({
          path: { eventId: String(eventId) },
        });
        if (response.data?.success && response.data.data) {
          setEvent(response.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch event', err);
        toast.error('Failed to load event details');
      } finally {
        setIsLoading(false);
      }
    };

    if (eventId) {
      fetchEvent();
    }
  }, [eventId]);

  const cartSummary = useMemo(() => {
    let totalWei = 0n;
    const items = selectedItems.map(item => {
      const tier = event?.tiers?.find(t => t.id === item.tierId);
      const basePriceWei = BigInt(tier?.price || 0);

      // Add tax to base price (tax rate is in basis points, e.g., 1000 = 10%)
      const taxRate = BigInt(event?.taxRate || 0);
      const taxAmount = (basePriceWei * taxRate) / 10000n;
      const priceWei = basePriceWei + taxAmount;

      const priceEth = parseFloat(formatEther(priceWei));
      const subtotalWei = priceWei * BigInt(item.quantity);
      const subtotalEth = priceEth * item.quantity;
      totalWei += subtotalWei;

      return {
        ...item,
        name: tier?.tierName || 'Unknown Tier',
        price: priceEth,
        priceWei,
        subtotal: subtotalEth,
      };
    });

    const totalEth = parseFloat(formatEther(totalWei));
    return { items, total: totalEth, totalWei };
  }, [selectedItems, event]);

  const handlePurchase = async () => {
    if (
      !isConnected ||
      !user?.walletAddress ||
      selectedItems.length === 0 ||
      !event
    ) {
      return;
    }

    if (
      event.blockchainEventId === null ||
      event.blockchainEventId === undefined
    ) {
      toast.error('Event not ready', {
        description: 'This event has not been deployed to the blockchain yet.',
      });
      return;
    }

    let allSucceeded = true;

    for (const item of selectedItems) {
      const tierIndex = event.tiers?.findIndex(t => t.id === item.tierId);
      const cartItem = cartSummary.items.find(i => i.tierId === item.tierId);

      if (!cartItem || tierIndex === undefined || tierIndex === -1) {
        toast.error('Invalid tier', {
          description: `Tier ${item.tierId} not found`,
        });
        allSucceeded = false;
        continue;
      }

      const result = await purchaseTickets({
        databaseEventId: eventId,
        blockchainEventId: event.blockchainEventId,
        blockchainTierId: tierIndex,
        databaseTierId: item.tierId,
        quantity: item.quantity,
        pricePerTicket: cartItem.priceWei,
      });

      if (!result.success) {
        allSucceeded = false;
        break;
      }

      if (selectedItems.length > 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    if (allSucceeded) {
      router.push(`/tickets?purchase=success`);
    }
  };

  const hasItems = selectedItems.length > 0;
  const canPurchase =
    isConnected &&
    !!user?.walletAddress &&
    !isLoading &&
    hasItems &&
    cartSummary.total > 0;

  const handleTimeout = () => {
    toast.error('Reservation timed out', {
      description: 'Your session has expired. Please try again.',
    });
    router.push(`/events/${eventId}`);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <Typography color="muted">Preparing checkout...</Typography>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50/50 pb-20 font-sans">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 py-6 mb-8 shadow-sm">
        <div className="container mx-auto px-4 md:px-16">
          <div className="flex flex-col gap-2">
            <Typography
              level="sm"
              className="text-primary font-bold uppercase tracking-wider"
            >
              Checkout
            </Typography>
            <H3 className="text-3xl font-bold text-gray-900">
              Complete Your Purchase
            </H3>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT COLUMN: Event & Order Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Event Summary Card */}
            {event && (
              <Card className="border-none shadow-lg shadow-gray-100 overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500" />
                <CardContent className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="relative w-full md:w-32 aspect-video md:aspect-square rounded-xl overflow-hidden bg-gray-200 shrink-0 shadow-inner">
                      {event.images?.[0] ? (
                        <Image
                          src={event.images[0].url}
                          alt={event.name}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <Ticket className="w-12 h-12 text-gray-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                      )}
                    </div>
                    <div>
                      <H4 className="text-xl font-bold text-gray-900 mb-3">
                        {event.name}
                      </H4>
                      <div className="space-y-2 text-gray-500">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-primary" />
                          <span>
                            {format(
                              new Date(event.eventStartDateTime),
                              'EEEE, MMMM d, yyyy • h:mm a'
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4 text-pink-500" />
                          <span>
                            {event.venue}, {event.city}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Order Details */}
            <Card className="border-none shadow-lg shadow-gray-100">
              <CardHeader className="border-b border-gray-50 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-primary" />
                  Order Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-6">
                <div className="space-y-6">
                  {cartSummary.items.map(item => (
                    <div
                      key={item.tierId}
                      className="flex flex-col gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <Typography
                            weight="bold"
                            className="text-gray-900 text-lg"
                          >
                            {item.name}
                            {'   '}
                          </Typography>
                          <Typography level="sm" className="text-gray-500">
                            Quantity: {item.quantity} ticket
                            {item.quantity > 1 ? 's' : ''}
                          </Typography>
                        </div>
                        <div className="text-right flex flex-wrap gap-1 items-center">
                          <Typography level="xs" className="text-gray-400">
                            {item.price.toFixed(4)} ETH each
                          </Typography>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded-lg w-fit">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="font-medium">
                          Automatically Assigned Seats
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="flex justify-between items-center text-xl font-bold text-gray-900">
                  <span>Total Due</span>
                  <span className="text-3xl text-primary">
                    {cartSummary.total.toFixed(4)} ETH
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN: Payment & Timer */}
          <div className="space-y-6">
            {/* Timer Card */}
            <Card className="border-none shadow-lg shadow-gray-100 bg-gray-900 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary-400" />
                    <span className="font-semibold text-lg">
                      Time Remaining
                    </span>
                  </div>
                </div>
                <div className="w-full">
                  <CountdownTimer
                    initialMinutes={10}
                    onExpire={handleTimeout}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-4 text-center">
                  Please complete your purchase before the timer expires.
                </p>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card className="border-none shadow-lg shadow-gray-100">
              <CardHeader className="border-b border-gray-50 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Method Selection (Visual Only for now) */}
                <div className="p-4 border-2 border-primary bg-primary/5 rounded-xl flex items-center gap-4 cursor-pointer transition-all">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">Cryptocurrency</p>
                    <p className="text-xs text-gray-500">ETH (Sepolia/Local)</p>
                  </div>
                  <div className="w-5 h-5 rounded-full border-4 border-primary bg-white" />
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Wallet Status</span>
                    <WalletStatus />
                  </div>

                  {!user?.walletAddress && (
                    <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg text-sm flex gap-2">
                      <AlertCircle className="w-8 h-8 shrink-0" />
                      <div>
                        <p className="font-bold">Wallet not linked</p>
                        <p>Go to profile to link your wallet first.</p>
                      </div>
                    </div>
                  )}

                  {!isConnected && !!user?.walletAddress && (
                    <div className="flex justify-center">
                      <ConnectWalletButton />
                    </div>
                  )}

                  {canPurchase && (
                    <Button
                      onClick={handlePurchase}
                      disabled={isPurchasing}
                      className="w-full h-14 text-lg font-bold shadow-xl shadow-primary/20 rounded-xl"
                      variant="purple"
                    >
                      {isPurchasing ? (
                        <>
                          <Loader2 className="animate-spin mr-2" />
                          Processing...
                        </>
                      ) : (
                        'Confirm Payment'
                      )}
                    </Button>
                  )}

                  {isPurchasing && (
                    <div className="text-center text-sm text-gray-500 bg-gray-50 p-3 rounded-lg animate-pulse">
                      {purchaseStep === 'signing' && 'Please sign in wallet...'}
                      {purchaseStep === 'confirming' &&
                        'Confirming on blockchain...'}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Secure Blockchain Transaction</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
