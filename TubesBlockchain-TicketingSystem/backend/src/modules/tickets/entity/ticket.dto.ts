import { z } from 'zod';

export const ConfirmPurchaseSchema = z.object({
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  eventId: z.string(),
  tierId: z.string(),
});

export const VerifyTicketSchema = z.object({
  eventId: z.string(),
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional(),
});

export const MarkUsedSchema = z.object({
  eventId: z.string(),
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  scannedBy: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});

export const ListUserTicketsQuerySchema = z.object({
  status: z.enum(['VALID', 'USED', 'EXPIRED', 'CANCELLED']).optional(),
  upcoming: z.string().transform(val => val === 'true').optional(),
  page: z.string().transform(val => parseInt(val, 10)).default('1'),
  limit: z.string().transform(val => parseInt(val, 10)).default('20'),
});

export type ConfirmPurchaseInput = z.infer<typeof ConfirmPurchaseSchema>;
export type VerifyTicketInput = z.infer<typeof VerifyTicketSchema>;
export type MarkUsedInput = z.infer<typeof MarkUsedSchema>;
export type ListUserTicketsQuery = z.infer<typeof ListUserTicketsQuerySchema>;
