import { z } from 'zod';

export const TransactionResponseSchema = z.object({
  id: z.string(),
  txHash: z.string(),
  userId: z.string(),
  eventId: z.string().nullable(),
  tokenId: z.number().nullable(),
  type: z.enum(['PURCHASE', 'REFUND', 'TRANSFER_IN', 'TRANSFER_OUT']),
  amount: z.string(),
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED']),
  fromAddress: z.string(),
  toAddress: z.string(),
  blockNumber: z.number().nullable(),
  gasUsed: z.string().nullable(),
  gasFee: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type TransactionResponse = z.infer<typeof TransactionResponseSchema>;
