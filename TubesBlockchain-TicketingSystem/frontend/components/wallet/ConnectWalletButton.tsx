'use client';

import { Button } from '@/components/ui/button';
import { ConnectButton } from '@rainbow-me/rainbowkit';

interface ConnectWalletButtonProps {
  onConnect?: (address: string) => void;
  variant?: 'default' | 'purple' | 'outline' | 'destructive';
  size?: 'default' | 'lg' | 'sm';
  fullWidth?: boolean;
}

export function ConnectWalletButton({
  onConnect,
  variant = 'purple',
  size = 'lg',
  fullWidth = false,
}: ConnectWalletButtonProps) {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, openAccountModal, mounted }) => {
        const connected = mounted && account && chain;

        if (!mounted) return null;

        if (!connected) {
          return (
            <Button
              onClick={openConnectModal}
              variant={variant}
              size={size}
              className={fullWidth ? 'w-full' : ''}
              type="button"
            >
              Connect Wallet
            </Button>
          );
        }

        if (chain.unsupported) {
          return (
            <Button
              variant="destructive"
              size={size}
              className={fullWidth ? 'w-full' : ''}
              type="button"
            >
              Wrong Network
            </Button>
          );
        }

        return (
          <Button
            onClick={() => {
              openAccountModal();
              if (onConnect && account.address) {
                onConnect(account.address);
              }
            }}
            variant="outline"
            size={size}
            className={fullWidth ? 'w-full' : ''}
            type="button"
          >
            Reconnect
          </Button>
        );
      }}
    </ConnectButton.Custom>
  );
}
