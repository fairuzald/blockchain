import { eventTicketContract } from '@/lib/contracts/config';
import { postApiTicketsConfirmPurchase } from '@/sdk/output/sdk.gen';
import { useState } from 'react';
import { toast } from 'sonner';
import { useWaitForTransactionReceipt, useWriteContract } from 'wagmi';

type PurchaseStep =
  | 'idle'
  | 'signing'
  | 'confirming'
  | 'backend'
  | 'success'
  | 'error';

interface PurchaseParams {
  databaseEventId: string; // Database event ID (e.g., 'evt__xxx')
  blockchainEventId: number; // Blockchain event ID (numeric)
  blockchainTierId: number; // Blockchain tier index (0, 1, 2...)
  databaseTierId: string; // Database tier ID (tier_xxx)
  quantity: number;
  pricePerTicket: bigint;
}

interface PurchaseResult {
  success: boolean;
  txHash?: string;
  tickets?: unknown;
  error?: Error;
}

export function useTicketPurchase() {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchaseStep, setPurchaseStep] = useState<PurchaseStep>('idle');
  const [txHash, setTxHash] = useState<string | undefined>();

  const { writeContractAsync } = useWriteContract();
  const { data: receipt } = useWaitForTransactionReceipt({
    hash: txHash as `0x${string}` | undefined,
  });

  const purchaseTickets = async ({
    databaseEventId,
    blockchainEventId,
    blockchainTierId,
    databaseTierId,
    quantity,
    pricePerTicket,
  }: PurchaseParams): Promise<PurchaseResult> => {
    setIsPurchasing(true);
    setPurchaseStep('signing');

    try {
      // Validate that we have a blockchain event ID (0 is valid!)
      if (blockchainEventId === null || blockchainEventId === undefined) {
        throw new Error('Event not deployed on blockchain yet. Please ensure the event is confirmed on the blockchain.');
      }

      const blockchainEventIdBigInt = BigInt(blockchainEventId);
      const blockchainTierIdBigInt = BigInt(blockchainTierId);
      const totalPrice = pricePerTicket * BigInt(quantity);

      console.log('[Purchase] Calling smart contract with:', {
        blockchainEventId,
        blockchainTierId,
        quantity,
        totalPrice: totalPrice.toString(),
      });

      // Call smart contract (uses blockchain tier index)
      const hash = await writeContractAsync({
        ...eventTicketContract,
        functionName: 'purchaseTickets',
        args: [blockchainEventIdBigInt, blockchainTierIdBigInt, BigInt(quantity)],
        value: totalPrice,
      });

      setTxHash(hash);

      toast.success('Transaction sent!', {
        description: `Hash: ${hash.slice(0, 10)}...`,
      });

      setPurchaseStep('confirming');

      // Wait for transaction confirmation
      console.log('[Purchase] Waiting for transaction confirmation...');

      // Give it 5 seconds for local blockchain to confirm
      await new Promise(resolve => setTimeout(resolve, 5000));

      console.log('[Purchase] Transaction should be confirmed, proceeding to backend...');

      setPurchaseStep('backend');

      // Send to backend for confirmation
      console.log('[Purchase] Confirming with backend:', {
        txHash: hash,
        eventId: databaseEventId,
        tierId: databaseTierId,
      });

      const response = await postApiTicketsConfirmPurchase({
        body: {
          txHash: hash,
          eventId: databaseEventId,
          tierId: databaseTierId,
        },
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Backend confirmation failed');
      }

      setPurchaseStep('success');
      toast.success('Tickets purchased successfully!');

      return {
        success: true,
        txHash: hash,
        tickets: response.data?.data,
      };
    } catch (error) {
      console.error('Purchase error:', error);
      setPurchaseStep('error');

      if (error instanceof Error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('user rejected')) {
          toast.error('Transaction rejected');
        } else if (msg.includes('insufficient funds')) {
          toast.error('Insufficient ETH balance');
        } else if (
          msg.includes('0x0f0c1bc8') ||
          msg.includes('eventnotactive')
        ) {
          toast.error('Event Unavailable', {
            description:
              'The event does not exist on the current blockchain network or is not active. If developing locally, please create a new event.',
          });
        } else if (
          msg.includes('0xa67c7e3c') ||
          msg.includes('capacityexceeded')
        ) {
          toast.error('Sold Out', {
            description: 'The selected ticket tier is sold out.',
          });
        } else if (
          msg.includes('0x7050dc1e') ||
          msg.includes('insufficientpayment')
        ) {
          toast.error('Payment mismatch', {
            description: 'The sent ETH amount does not match the ticket price.',
          });
        } else {
          toast.error('Purchase failed', { description: error.message });
        }
      }

      return { success: false, error: error as Error };
    } finally {
      setIsPurchasing(false);
      setTimeout(() => {
        setPurchaseStep('idle');
        setTxHash(undefined);
      }, 2000);
    }
  };

  return {
    purchaseTickets,
    isPurchasing,
    purchaseStep,
    txHash,
  };
}
