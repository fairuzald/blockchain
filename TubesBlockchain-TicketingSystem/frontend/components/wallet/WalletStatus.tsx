'use client';

import { useAccount } from 'wagmi';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';

export function WalletStatus() {
  const { address, isConnected } = useAccount();

  if (!isConnected) {
    return (
      <Card className="border-yellow-200 bg-yellow-50">
        <CardContent className="flex items-center gap-3 p-4">
          <AlertCircle className="text-yellow-600" size={20} />
          <Typography level="sm" color="muted">
            No wallet connected
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-green-200 bg-green-50">
      <CardContent className="flex items-center gap-3 p-4">
        <CheckCircle2 className="text-green-600" size={20} />
        <div className="flex flex-col">
          <Typography level="sm" weight="medium">
            Wallet Connected
          </Typography>
          <Typography level="xs" color="muted" className="font-mono">
            {address?.slice(0, 6)}...{address?.slice(-4)}
          </Typography>
        </div>
      </CardContent>
    </Card>
  );
}
