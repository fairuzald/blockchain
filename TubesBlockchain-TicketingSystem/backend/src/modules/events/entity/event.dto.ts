import { z } from 'zod';

export const CreateTierSchema = z.object({
  tierName: z.string().min(1).max(255),
  description: z.string().optional(),
  price: z.string().regex(/^\d+$/, 'Price must be a valid wei amount'),
  maxCapacity: z.number().int().positive(),
  requiresSeat: z.boolean(),
});

export const CreateEventSchema = z.object({
  name: z.string().min(3).max(500),
  artistName: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  venue: z.string().min(1).max(500),
  city: z.string().min(1).max(255),
  address: z.string().optional(),
  categoryId: z.string(),
  eventStartDateTime: z.string().datetime(),
  eventEndDateTime: z.string().datetime(),
  taxRate: z.string().regex(/^\d+$/, 'Tax rate must be an integer in basis points'),
  tiers: z.array(CreateTierSchema).min(1),
});

export const UpdateEventSchema = z.object({
  name: z.string().min(3).max(500).optional(),
  artistName: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  venue: z.string().min(1).max(500).optional(),
  city: z.string().min(1).max(255).optional(),
  address: z.string().optional(),
  categoryId: z.string().optional(),
  eventStartDateTime: z.string().datetime().optional(),
  eventEndDateTime: z.string().datetime().optional(),
  taxRate: z
    .string()
    .regex(/^\d+$/, 'Tax rate must be an integer in basis points')
    .optional(),
});

export const ConfirmBlockchainEventSchema = z.object({
  blockchainEventId: z.number().int().nonnegative(),
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  ipfsMetadataHash: z.string().optional(),
});

export const ListEventsQuerySchema = z.object({
  status: z
    .enum(['DRAFT', 'ACTIVE', 'SOLD_OUT', 'CANCELLED', 'COMPLETED'])
    .optional(),
  city: z.string().optional(),
  categoryId: z.string().optional(),
  organizerId: z.string().optional(),
  isFeatured: z
    .string()
    .transform(val => val === 'true')
    .optional(),
  search: z.string().optional(), // Search across name, venue, city
  page: z
    .string()
    .transform(val => parseInt(val, 10))
    .default('1'),
  limit: z
    .string()
    .transform(val => parseInt(val, 10))
    .default('20'),
  sortBy: z.string().default('eventStartDateTime'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type CreateEventInput = z.infer<typeof CreateEventSchema>;
export type UpdateEventInput = z.infer<typeof UpdateEventSchema>;
export type ConfirmBlockchainEventInput = z.infer<
  typeof ConfirmBlockchainEventSchema
>;
export type ListEventsQuery = z.infer<typeof ListEventsQuerySchema>;
export type CreateTierInput = z.infer<typeof CreateTierSchema>;
