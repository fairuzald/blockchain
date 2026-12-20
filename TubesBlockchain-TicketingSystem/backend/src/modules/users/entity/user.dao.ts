import { z } from '@hono/zod-openapi';
import { createSuccessResponseSchema } from '../../../core/response';
import { RoleEnumSchema } from './user.enum';

/**
 * User Profile Response DAO - returns user information from users table only
 * Excludes sensitive data like passwordHash
 */
export const UserProfileResponseSchema = z
  .object({
    id: z.string(),
    walletAddress: z.string().nullable(),
    email: z.string(),
    fullName: z.string().nullable(),
    displayName: z.string().nullable(),
    phone: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    ensName: z.string().nullable(),
    isWalletConnected: z.boolean(),
    role: RoleEnumSchema,
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('UserProfileResponseDAO');

// Create success response schema
export const UserProfileResponseApiSchema = createSuccessResponseSchema(
  UserProfileResponseSchema
);

// Type export
export type UserProfileResponseDAO = z.infer<typeof UserProfileResponseSchema>;
