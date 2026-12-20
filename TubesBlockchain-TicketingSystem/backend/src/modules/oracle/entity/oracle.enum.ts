import { z } from '@hono/zod-openapi';

export const OracleRequestTypeSchema = z.enum([
  'TAX_RATE',
  'VENUE_VERIFICATION',
  'ARTIST_VERIFICATION',
]);
export const OracleRequestTypeValues = OracleRequestTypeSchema.enum;
export type OracleRequestType = z.infer<typeof OracleRequestTypeSchema>;

export const OracleResultSchema = z.enum(['SUCCESS', 'FAILURE']);
export const OracleResultValues = OracleResultSchema.enum;
export type OracleResult = z.infer<typeof OracleResultSchema>;
