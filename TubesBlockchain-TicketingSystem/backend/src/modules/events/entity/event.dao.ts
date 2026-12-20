import { z } from 'zod';

export const TierResponseSchema = z.object({
  id: z.string(),
  tierName: z.string(),
  description: z.string().nullable(),
  price: z.string(),
  maxCapacity: z.number(),
  sold: z.number(),
  available: z.number(),
  requiresSeat: z.boolean(),
  isActive: z.boolean(),
});

export const OrganizerResponseSchema = z.object({
  id: z.string(),
  displayName: z.string().nullable(),
  walletAddress: z.string().nullable(),
});

export const EventImageResponseSchema = z.object({
  url: z.string(),
  displayOrder: z.number(),
  altText: z.string().nullable(),
});

export const EventAnalyticsResponseSchema = z.object({
  ticketsSold: z.number(),
  ticketsAvailable: z.number(),
  totalRevenue: z.string(),
});

export const EventResponseSchema = z.object({
  id: z.string(),
  blockchainEventId: z.number().nullable(),
  name: z.string(),
  description: z.string().nullable(),
  venue: z.string(),
  city: z.string(),
  address: z.string().nullable(),
  categoryId: z.string(),
  eventStartDateTime: z.string(),
  eventEndDateTime: z.string(),
  taxRate: z.number(), // Stored in basis points (750 = 7.5%)
  status: z.enum(['DRAFT', 'ACTIVE', 'SOLD_OUT', 'CANCELLED', 'COMPLETED']),
  isFeatured: z.boolean(),
  ipfsMetadataHash: z.string().nullable(),
  txHash: z.string().nullable(),
  organizer: OrganizerResponseSchema,
  tiers: z.array(TierResponseSchema).optional(),
  images: z.array(EventImageResponseSchema).optional(),
  analytics: EventAnalyticsResponseSchema.optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const EventListItemResponseSchema = z.object({
  id: z.string(),
  blockchainEventId: z.number().nullable(),
  name: z.string(),
  venue: z.string(),
  city: z.string(),
  categoryId: z.string(),
  eventStartDateTime: z.string(),
  eventEndDateTime: z.string(),
  status: z.enum(['DRAFT', 'ACTIVE', 'SOLD_OUT', 'CANCELLED', 'COMPLETED']),
  isFeatured: z.boolean(),
  organizer: OrganizerResponseSchema,
  ticketsSold: z.number(),
  ticketsAvailable: z.number(),
  createdAt: z.string(),
  description: z.string().nullable(),
  images: z.array(EventImageResponseSchema).optional(),
  minPrice: z.string().optional(),
});

export const PaginationResponseSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const EventListResponseSchema = z.object({
  events: z.array(EventListItemResponseSchema),
  pagination: PaginationResponseSchema,
});

export const CreateEventResponseSchema = z.object({
  eventId: z.string(),
  status: z.enum(['DRAFT', 'ACTIVE', 'SOLD_OUT', 'CANCELLED', 'COMPLETED']),
  tiers: z.array(
    z.object({
      tierId: z.string(),
      tierName: z.string(),
    })
  ),
});

export const ConfirmBlockchainEventResponseSchema = z.object({
  success: z.boolean(),
  eventId: z.string(),
  blockchainEventId: z.number(),
  status: z.enum(['DRAFT', 'ACTIVE', 'SOLD_OUT', 'CANCELLED', 'COMPLETED']),
});

export const SmartContractTierInputSchema = z.object({
  name: z.string(),
  tierType: z.enum(['STANDING', 'SEATED']),
  price: z.string(),
  capacity: z.number(),
});

export const OracleDataSchema = z.object({
  taxRate: z.number(),
  region: z.string(),
  timestamp: z.number(),
  signature: z.string(),
});

export const VenueMetadataSchema = z.object({
  name: z.string(),
  city: z.string(),
  address: z.string().nullable(),
  verified: z.boolean(),
  source: z.string().optional(),
});

export const EventMetadataSchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  venue: VenueMetadataSchema,
  eventStartDateTime: z.string(),
  eventEndDateTime: z.string(),
  category: z.string(),
  organizer: z.string(),
});

export const PrepareBlockchainResponseSchema = z.object({
  eventId: z.string(),
  metadata: EventMetadataSchema,
  venueHash: z.string(),
  eventStartTimestamp: z.number(),
  eventEndTimestamp: z.number(),
  tiers: z.array(SmartContractTierInputSchema),
  oracleData: OracleDataSchema,
});

export type TierResponse = z.infer<typeof TierResponseSchema>;
export type EventResponse = z.infer<typeof EventResponseSchema>;
export type EventListItemResponse = z.infer<typeof EventListItemResponseSchema>;
export type EventListResponse = z.infer<typeof EventListResponseSchema>;
export type CreateEventResponse = z.infer<typeof CreateEventResponseSchema>;
export type ConfirmBlockchainEventResponse = z.infer<
  typeof ConfirmBlockchainEventResponseSchema
>;
export type SmartContractTierInput = z.infer<
  typeof SmartContractTierInputSchema
>;
export type OracleData = z.infer<typeof OracleDataSchema>;
export type PrepareBlockchainResponse = z.infer<
  typeof PrepareBlockchainResponseSchema
>;
