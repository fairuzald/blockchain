import { z } from 'zod';

export const CreateTransactionSchema = z.object({
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  eventId: z.string().optional(),
  tokenId: z.number().int().optional(),
  type: z.enum(['PURCHASE', 'REFUND', 'TRANSFER_IN', 'TRANSFER_OUT']),
  amount: z.string().regex(/^\d+$/),
  fromAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  toAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});

export const UpdateTransactionSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED']),
  blockNumber: z.number().int().optional(),
  gasUsed: z.string().optional(),
  gasFee: z.string().optional(),
});

export type CreateTransactionInput = z.infer<typeof CreateTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof UpdateTransactionSchema>;
