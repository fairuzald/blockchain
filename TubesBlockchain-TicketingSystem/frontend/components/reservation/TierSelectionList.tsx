import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';
import { ethers } from 'ethers';
import { Minus, Plus, Ticket } from 'lucide-react';
import { TicketTierResponse } from './types';

interface TierSelectionListProps {
  tiers: TicketTierResponse[];
  selectedQuantities: Record<string, number>;
  onQuantityChange: (tierId: string, quantity: number) => void;
}

export function TierSelectionList({
  tiers,
  selectedQuantities,
  onQuantityChange,
}: TierSelectionListProps) {
  return (
    <div className="space-y-4">
      {tiers.map(tier => {
        const quantity = selectedQuantities[tier.id] || 0;
        const isSoldOut = tier.available <= 0;
        const maxQuantity = Math.min(tier.available, 10); // Limit max purchase per transaction

        return (
          <Card
            key={tier.id}
            className={`border transition-all ${
              quantity > 0
                ? 'border-primary ring-1 ring-primary/10 shadow-md'
                : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
            }`}
          >
            <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Typography level="lg" className="font-bold text-gray-900">
                    {tier.tierName}
                  </Typography>
                  {isSoldOut && (
                    <span className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded-full font-medium">
                      Sold Out
                    </span>
                  )}
                  {quantity > 0 && !isSoldOut && (
                    <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-full font-medium">
                      {quantity} Selected
                    </span>
                  )}
                </div>

                <Typography
                  level="base"
                  className="text-gray-500 mb-3 line-clamp-2"
                >
                  {/* Description placeholder if API adds description later */}
                  Access to {tier.tierName} area. Includes general admission
                  benefits.
                </Typography>

                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Ticket className="w-4 h-4" />
                  <span>{tier.available} tickets remaining</span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-4 min-w-[140px]">
                <Typography level="xl" className="font-bold text-primary">
                  {parseFloat(ethers.formatEther(tier.price)).toFixed(4)} ETH
                </Typography>

                {!isSoldOut && (
                  <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1 border border-gray-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-md hover:bg-white hover:shadow-sm"
                      disabled={quantity <= 0}
                      onClick={() => onQuantityChange(tier.id, quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-8 text-center font-semibold text-gray-900">
                      {quantity}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-md hover:bg-white hover:shadow-sm text-primary"
                      disabled={quantity >= maxQuantity}
                      onClick={() => onQuantityChange(tier.id, quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
