import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { hardhat } from 'wagmi/chains';

const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || '';

const isValidProjectId = walletConnectProjectId &&
  walletConnectProjectId !== 'YOUR_WALLETCONNECT_PROJECT_ID' &&
  walletConnectProjectId.length > 0;

if (!isValidProjectId) {
  console.warn(
    'NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID is not set or invalid. Get one at https://cloud.walletconnect.com. Using dummy ID for development.'
  );
}

export const wagmiConfig = getDefaultConfig({
  appName: 'TixChain',
  projectId: isValidProjectId ? walletConnectProjectId : 'dummy-project-id-for-development',
  chains: [hardhat],
  ssr: true,
});
