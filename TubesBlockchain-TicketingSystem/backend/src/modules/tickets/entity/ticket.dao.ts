import { z } from 'zod';

export const TicketItemResponseSchema = z.object({
  id: z.string(),
  tokenId: z.number(),
  qrCodeUrl: z.string(),
  metadataUri: z.string().nullable(),
});

export const ConfirmPurchaseResponseSchema = z.object({
  success: z.boolean(),
  tickets: z.array(TicketItemResponseSchema),
});

export const EventInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
  venue: z.string(),
  eventStartDateTime: z.string(),
  eventEndDateTime: z.string(),
});

export const TierInfoSchema = z.object({
  tierName: z.string(),
});

export const OwnerInfoSchema = z.object({
  id: z.string(),
  walletAddress: z.string(),
  displayName: z.string().nullable(),
});

export const TicketDetailsResponseSchema = z.object({
  id: z.string(),
  tokenId: z.number(),
  event: EventInfoSchema,
  tier: TierInfoSchema,
  owner: OwnerInfoSchema,
  purchasePrice: z.string(),
  seat: z.string().nullable(),
  seatRow: z.string().nullable(),
  qrCodeUrl: z.string(),
  metadataUri: z.string().nullable(),
  status: z.enum(['VALID', 'USED', 'EXPIRED', 'CANCELLED']),
  isUsed: z.boolean(),
  usedAt: z.string().nullable(),
  createdAt: z.string(),
});

export const VerifyTicketResponseSchema = z.object({
  valid: z.boolean(),
  tokenId: z.number().optional(),
  owner: z.string().optional(),
  seat: z.string().nullable().optional(),
  tier: z.string().optional(),
  isUsed: z.boolean().optional(),
  ownershipVerified: z.boolean().optional(),
  message: z.string(),
  reason: z.string().optional(),
});

export const MarkUsedResponseSchema = z.object({
  success: z.boolean(),
  tokenId: z.number(),
  usedAt: z.string(),
});

export const TicketListItemSchema = z.object({
  tokenId: z.number(),
  event: EventInfoSchema,
  tier: TierInfoSchema,
  seat: z.string().nullable(),
  qrCodeUrl: z.string(),
  status: z.enum(['VALID', 'USED', 'EXPIRED', 'CANCELLED']),
  isUsed: z.boolean(),
  createdAt: z.string(),
});

export const PaginationResponseSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const TicketListResponseSchema = z.object({
  tickets: z.array(TicketListItemSchema),
  pagination: PaginationResponseSchema,
});

export const VenueEntrySchema = z.object({
  id: z.string(),
  tokenId: z.number(),
  eventId: z.string(),
  buyerAddress: z.string(),
  status: z.enum(['ADMITTED', 'REJECTED']),
  reason: z.string().nullable(),
  scannedBy: z.string(),
  scannedAt: z.string(),
  ticket: z.object({
    tier: z.string(),
    seatNumber: z.string().nullable(),
    seatRow: z.string().nullable(),
    owner: z.object({
      displayName: z.string().nullable(),
      walletAddress: z.string(),
    }),
  }).nullable(),
});

export const VenueEntriesResponseSchema = z.array(VenueEntrySchema);

export type ConfirmPurchaseResponse = z.infer<typeof ConfirmPurchaseResponseSchema>;
export type TicketDetailsResponse = z.infer<typeof TicketDetailsResponseSchema>;
export type VerifyTicketResponse = z.infer<typeof VerifyTicketResponseSchema>;
export type MarkUsedResponse = z.infer<typeof MarkUsedResponseSchema>;
export type TicketListResponse = z.infer<typeof TicketListResponseSchema>;
export type VenueEntriesResponse = z.infer<typeof VenueEntriesResponseSchema>;
