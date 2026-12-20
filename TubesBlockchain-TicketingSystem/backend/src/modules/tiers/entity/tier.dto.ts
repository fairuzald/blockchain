import { z } from 'zod';

export const CreateTierSchema = z.object({
  tierName: z.string().min(1).max(255),
  description: z.string().optional(),
  price: z.string().regex(/^\d+$/, 'Price must be a valid wei amount'),
  maxCapacity: z.number().int().positive(),
  requiresSeat: z.boolean(),
});

export const UpdateTierSchema = z.object({
  tierName: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  price: z.string().regex(/^\d+$/).optional(),
  maxCapacity: z.number().int().positive().optional(),
  requiresSeat: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export type CreateTierInput = z.infer<typeof CreateTierSchema>;
export type UpdateTierInput = z.infer<typeof UpdateTierSchema>;
