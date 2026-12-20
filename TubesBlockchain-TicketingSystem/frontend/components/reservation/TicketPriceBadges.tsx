import { Badge } from '@/components/ui/badge';
import { Tag } from 'lucide-react';
import { TicketTierResponse } from './types';

interface TicketPriceBadgesProps {
  tiers?: TicketTierResponse[];
}

export function TicketPriceBadges({ tiers = [] }: TicketPriceBadgesProps) {
  if (!tiers || tiers.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-4 items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
      <div className="flex items-center gap-2 text-gray-500 mr-2">
        <Tag className="w-4 h-4" />
        <span className="text-sm font-medium">Pricing</span>
      </div>
      {tiers.map(tier => (
        <Badge
          key={tier.id}
          variant="outline"
          className="bg-white hover:bg-gray-50 px-3 py-1.5 h-auto text-sm font-medium text-gray-700 border-gray-200"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>{tier.tierName}</span>
            <span className="font-bold text-gray-900 ml-1">
              {Number(tier.price).toLocaleString()} ETH
            </span>
          </div>
        </Badge>
      ))}
    </div>
  );
}
