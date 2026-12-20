import { z } from '@hono/zod-openapi';

export const TaxRateQuerySchema = z
  .object({
    region: z
      .string()
      .regex(/^[a-zA-Z_]+$/)
      .max(50)
      .openapi({
        param: { name: 'region', in: 'query' },
        example: 'DKI_Jakarta',
        description: 'Region code for tax rate lookup',
      }),
  })
  .openapi('TaxRateQuery');

export const VerifyVenueSchema = z
  .object({
    venueName: z.string().min(3).max(100).openapi({
      example: 'Gelora Bung Karno Stadium',
      description: 'Name of the venue to verify',
    }),
    location: z.string().min(2).max(100).openapi({
      example: 'Jakarta',
      description: 'City or region where the venue is located',
    }),
  })
  .openapi('VerifyVenueDTO');

export const VerifyArtistSchema = z
  .object({
    artistName: z.string().min(2).max(100).openapi({
      example: 'BLACKPINK',
      description: 'Name of the artist to verify',
    }),
  })
  .openapi('VerifyArtistDTO');

export type TaxRateQuery = z.infer<typeof TaxRateQuerySchema>;
export type VerifyVenueDTO = z.infer<typeof VerifyVenueSchema>;
export type VerifyArtistDTO = z.infer<typeof VerifyArtistSchema>;
