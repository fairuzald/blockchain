import { z } from '@hono/zod-openapi';

export const RoleEnumSchema = z.enum(['BUYER', 'ORGANIZER', 'VENUE', 'ADMIN']);
export const RoleEnumValues = RoleEnumSchema.enum;
export type RoleEnum = z.infer<typeof RoleEnumSchema>;

export const VerificationTokenEnumSchema = z.enum([
  'EMAIL_VERIFICATION',
  'PASSWORD_RESET',
]);
export const VerificationTokenEnumValues = VerificationTokenEnumSchema.enum;
export type VerificationTokenEnum = z.infer<typeof VerificationTokenEnumSchema>;
