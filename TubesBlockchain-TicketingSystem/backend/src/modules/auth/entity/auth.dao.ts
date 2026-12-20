import { z } from '@hono/zod-openapi';
import { createSuccessResponseSchema } from '../../../core/response';
import { RoleEnumSchema } from './auth.enum';

// User info DAO
export const AuthUserSchema = z
  .object({
    id: z.string(),
    walletAddress: z.string().nullable(),
    email: z.string(),
    role: RoleEnumSchema,
    fullName: z.string().nullable(),
    displayName: z.string().nullable(),
    phone: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    ensName: z.string().nullable(),
    isWalletConnected: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('AuthUserDAO');

// Auth response DAO
export const AuthSchema = z
  .object({
    token: z.string().openapi({ description: 'JWT access token' }),
    refreshToken: z
      .string()
      .openapi({ description: 'Refresh token for getting new access token' }),
    expiresIn: z.number().openapi({ description: 'Token expiry in seconds' }),
    user: AuthUserSchema,
  })
  .openapi('AuthDAO');

export const AuthApiResponseSchema = createSuccessResponseSchema(AuthSchema);

export type AuthUserDAO = z.infer<typeof AuthUserSchema>;
export type AuthDAO = z.infer<typeof AuthSchema>;
