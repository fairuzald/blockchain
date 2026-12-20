'use client';

import { useState } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { WalletStatus } from '@/components/wallet/WalletStatus';
import { ConnectWalletButton } from '@/components/wallet/ConnectWalletButton';
import { Typography } from '@/components/ui/typography';
import { useUser } from '@/contexts/UserContext';
import { toast } from 'sonner';
import { Loader2, AlertCircle } from 'lucide-react';
import { safeApiCall } from '@/lib/api';
import { postApiUsersConnectWallet } from '@/sdk/output/sdk.gen';

export function WalletSection() {
  const { user, refetch } = useUser();
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [isLinking, setIsLinking] = useState(false);

  const handleLinkWallet = async () => {
    if (!address) {
      toast.error('Please connect your wallet first');
      return;
    }

    setIsLinking(true);

    try {
      const timestamp = Date.now();
      const message = `Link wallet to TixChain account\nAddress: ${address}\nTimestamp: ${timestamp}`;

      const signature = await signMessageAsync({ message });

      await safeApiCall(
        postApiUsersConnectWallet({
          body: {
            walletAddress: address,
            signature,
            message,
          },
        }),
        {
          successMessage: 'Wallet linked successfully!',
          errorMessage: 'Failed to link wallet',
          onSuccess: async () => {
            await refetch();
          },
        }
      );
    } catch (error) {
      console.error('Wallet linking error:', error);
      if (error instanceof Error && error.message.includes('User rejected')) {
        toast.error('Signature rejected');
      }
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet Connection</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <WalletStatus />

        {user?.isWalletConnected ? (
          <div className="flex flex-col gap-2">
            <Typography level="sm" color="muted">
              Connected Wallet: {user.walletAddress}
            </Typography>
            <Button variant="outline" size="sm" disabled>
              Wallet Linked
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {!isConnected ? (
              <>
                <Typography level="sm" color="muted">
                  Connect your wallet to purchase tickets
                </Typography>
                <ConnectWalletButton />
              </>
            ) : (
              <>
                <Typography level="sm" color="muted">
                  Sign a message to link this wallet to your account
                </Typography>
                <Button
                  onClick={handleLinkWallet}
                  variant="purple"
                  disabled={isLinking}
                >
                  {isLinking ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={16} />
                      Linking...
                    </>
                  ) : (
                    'Link Wallet'
                  )}
                </Button>
              </>
            )}
          </div>
        )}

        {!user?.isWalletConnected && (
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="flex items-start gap-3 p-4">
              <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="flex flex-col gap-1">
                <Typography level="sm" weight="medium">
                  Why link a wallet?
                </Typography>
                <Typography level="sm" color="muted">
                  A linked wallet is required to purchase tickets as NFTs on the blockchain.
                </Typography>
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
