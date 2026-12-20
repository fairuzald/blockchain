import { z } from '@hono/zod-openapi';
import { createSuccessResponseSchema } from '../../../core/response';

export const TaxRateDataSchema = z
  .object({
    taxRate: z.number().int().min(0).max(10000).openapi({
      example: 750,
      description: 'Tax rate in basis points (750 = 7.5%, 10000 = 100%)',
    }),
    region: z.string().openapi({
      example: 'DKI_Jakarta',
      description: 'Region code',
    }),
    timestamp: z.number().int().positive().openapi({
      example: 1704067200,
      description: 'Unix timestamp (seconds)',
    }),
    signature: z.string().regex(/^0x[a-fA-F0-9]{130}$/).openapi({
      example: '0x...',
      description: 'ECDSA signature for on-chain verification',
    }),
  })
  .openapi('TaxRateDataDAO');

export const VenueVerificationDataSchema = z
  .object({
    exists: z.boolean().openapi({ description: 'Whether venue was found' }),
    verified: z.boolean().openapi({ description: 'Whether venue is verified' }),
    venueId: z.string().optional().openapi({ description: 'Venue ID from external source' }),
    capacity: z.number().optional().openapi({ description: 'Venue capacity' }),
    address: z.string().optional().openapi({ description: 'Venue address' }),
    source: z.string().optional().openapi({ description: 'Verification source (e.g., ticketmaster)' }),
    error: z.string().optional().openapi({ description: 'Error message if verification failed' }),
  })
  .openapi('VenueVerificationDataDAO');

export const ArtistVerificationDataSchema = z
  .object({
    verified: z.boolean().openapi({ description: 'Whether artist is verified' }),
    artistId: z.string().optional().openapi({ description: 'Artist ID from external source' }),
    followers: z.number().optional().openapi({ description: 'Number of followers' }),
    genres: z.array(z.string()).optional().openapi({ description: 'Artist genres' }),
    popularity: z.number().optional().openapi({ description: 'Popularity score (0-100)' }),
    imageUrl: z.string().optional().openapi({ description: 'Artist image URL' }),
    source: z.string().optional().openapi({ description: 'Verification source (e.g., spotify)' }),
    error: z.string().optional().openapi({ description: 'Error message if verification failed' }),
  })
  .openapi('ArtistVerificationDataDAO');

export const RegionsListSchema = z
  .object({
    regions: z.array(z.string()).openapi({
      description: 'List of available region codes',
      example: ['DKI_Jakarta', 'Jawa_Barat', 'Bali'],
    }),
  })
  .openapi('RegionsListDAO');

export const OracleInfoSchema = z
  .object({
    service: z.string(),
    version: z.string(),
    status: z.string(),
    oracleAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    endpoints: z.object({
      taxRate: z.string(),
      taxRateRegions: z.string(),
      verifyVenue: z.string(),
      verifyArtist: z.string(),
      health: z.string(),
      stats: z.string(),
    }),
  })
  .openapi('OracleInfoDAO');

export const CacheStatsSchema = z
  .object({
    cache: z.object({
      keys: z.number(),
      hits: z.number(),
      misses: z.number(),
      hitRate: z.number(),
    }),
    uptime: z.number(),
  })
  .openapi('CacheStatsDAO');

export const TaxRateApiResponseSchema = createSuccessResponseSchema(TaxRateDataSchema);
export const VenueVerificationApiResponseSchema = createSuccessResponseSchema(VenueVerificationDataSchema);
export const ArtistVerificationApiResponseSchema = createSuccessResponseSchema(ArtistVerificationDataSchema);
export const RegionsListApiResponseSchema = createSuccessResponseSchema(RegionsListSchema);
export const OracleInfoApiResponseSchema = createSuccessResponseSchema(OracleInfoSchema);
export const CacheStatsApiResponseSchema = createSuccessResponseSchema(CacheStatsSchema);

export type TaxRateDataDAO = z.infer<typeof TaxRateDataSchema>;
export type VenueVerificationDataDAO = z.infer<typeof VenueVerificationDataSchema>;
export type ArtistVerificationDataDAO = z.infer<typeof ArtistVerificationDataSchema>;
export type RegionsListDAO = z.infer<typeof RegionsListSchema>;
export type OracleInfoDAO = z.infer<typeof OracleInfoSchema>;
export type CacheStatsDAO = z.infer<typeof CacheStatsSchema>;
