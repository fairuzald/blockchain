import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Typography } from '@/components/ui/typography';
import { format } from 'date-fns';
import { ethers } from 'ethers';
import { Calendar, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { EventResponse, TicketTierResponse } from './types';

interface BookingSummaryProps {
  // New props for quantity-based selection
  selectedQuantities: Record<string, number>;
  tiers: TicketTierResponse[];
  onRemoveTier: (tierId: string) => void;
  // Common props
  onProceed: () => void;
  eventData: EventResponse | null;
}

export function BookingSummary({
  selectedQuantities,
  tiers,
  onRemoveTier,
  onProceed,
  eventData,
}: BookingSummaryProps) {
  const selectedItems = useMemo(() => {
    return Object.entries(selectedQuantities)
      .map(([tierId, qty]) => {
        const tier = tiers.find(t => t.id === tierId);
        // Convert WEI to ETH for calculations
        const priceInEth = parseFloat(ethers.formatEther(tier?.price || '0'));
        return {
          tierId,
          tierName: tier?.tierName || 'Unknown Tier',
          price: priceInEth,
          quantity: qty,
        };
      })
      .filter(item => item.quantity > 0);
  }, [selectedQuantities, tiers]);

  const subtotal = useMemo(() => {
    return selectedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }, [selectedItems]);

  const tax = subtotal * (eventData ? Number(eventData.taxRate) / 10000 : 0); // taxRate in basis points
  const total = subtotal + tax;
  const totalTickets = selectedItems.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  if (!eventData) return null;

  return (
    <Card className="sticky top-24 border-gray-200 shadow-sm">
      <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-4">
        <CardTitle className="text-lg font-semibold text-gray-900">
          Booking Summary
        </CardTitle>
        <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
          <Calendar className="w-4 h-4" />
          <span>
            {format(
              new Date(eventData.eventStartDateTime),
              'MMM d, yyyy • h:mm a'
            )}
          </span>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        {/* Selected Items List */}
        <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
          {selectedItems.length === 0 ? (
            <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
              <Typography level="base">No tickets selected</Typography>
              <Typography level="sm" className="mt-1">
                Select tickets to proceed
              </Typography>
            </div>
          ) : (
            selectedItems.map(item => (
              <div
                key={item.tierId}
                className="flex items-start justify-between group p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-colors"
              >
                <div>
                  <div className="font-medium text-gray-900">
                    {item.tierName}
                  </div>
                  <div className="text-sm text-gray-500">
                    {item.quantity} x {item.price.toFixed(4)} ETH
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="font-medium text-gray-900">
                    {(item.price * item.quantity).toFixed(4)} ETH
                  </span>
                  <button
                    onClick={() => onRemoveTier(item.tierId)}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <Separator className="my-6" />

        {/* Totals */}
        <div className="space-y-3">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal ({totalTickets} tickets)</span>
            <span>{subtotal.toFixed(4)} ETH</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Tax ({(Number(eventData.taxRate) / 100).toFixed(2)}%)</span>
            <span>{tax.toFixed(4)} ETH</span>
          </div>
          <Separator />
          <div className="flex justify-between text-lg font-bold text-gray-900 pt-2">
            <span>Total</span>
            <span className="text-primary">{total.toFixed(4)} ETH</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-2 pb-6">
        <Button
          className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20"
          disabled={selectedItems.length === 0}
          onClick={onProceed}
        >
          Proceed to Checkout
        </Button>
      </CardFooter>
    </Card>
  );
}
