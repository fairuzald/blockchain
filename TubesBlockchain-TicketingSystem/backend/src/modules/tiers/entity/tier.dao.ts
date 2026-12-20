import { z } from 'zod';

export const TierResponseSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  tierName: z.string(),
  description: z.string().nullable(),
  price: z.string(),
  maxCapacity: z.number(),
  sold: z.number(),
  available: z.number(),
  requiresSeat: z.boolean(),
  isActive: z.boolean(),
});

export const TierListResponseSchema = z.object({
  tiers: z.array(TierResponseSchema),
});

export const CreateTierResponseSchema = z.object({
  tierId: z.string(),
  tierName: z.string(),
  eventId: z.string(),
});

export type TierResponse = z.infer<typeof TierResponseSchema>;
export type TierListResponse = z.infer<typeof TierListResponseSchema>;
export type CreateTierResponse = z.infer<typeof CreateTierResponseSchema>;
