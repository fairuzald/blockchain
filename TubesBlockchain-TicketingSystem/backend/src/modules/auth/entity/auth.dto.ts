import { z } from '@hono/zod-openapi';
import { RoleEnumSchema } from './auth.enum';

const walletSchema = z
  .string()
  .regex(/^0x[a-fA-F0-9]{40}$/)
  .openapi({ example: '0x1234...' });

// Register DTO
export const RegisterSchema = z
  .object({
    walletAddress: walletSchema.optional(),
    email: z.string().email(),
    password: z.string().min(8).openapi({ description: 'Min 8 characters' }),
    fullName: z.string().max(255).optional(),
    displayName: z.string().max(255).optional(),
    phone: z.string().max(50).optional(),
    avatarUrl: z.string().url().optional(),
    avatar_url: z.string().url().optional(), // Support snake_case input
    ensName: z.string().optional(),
    role: RoleEnumSchema.optional().default('BUYER'),
  })
  .openapi('RegisterDTO');

// Login DTO
export const LoginSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(1),
  })
  .openapi('LoginDTO');

// Refresh Token DTO
export const RefreshTokenSchema = z
  .object({
    refreshToken: z.string().min(1),
  })
  .openapi('RefreshTokenDTO');

// Logout DTO
export const LogoutSchema = z
  .object({
    refreshToken: z.string().min(1),
  })
  .openapi('LogoutDTO');

// Verify Email DTO
export const VerifyEmailSchema = z
  .object({
    token: z.string().min(1),
  })
  .openapi('VerifyEmailDTO');

// Forgot Password DTO
export const ForgotPasswordSchema = z
  .object({
    email: z.string().email(),
  })
  .openapi('ForgotPasswordDTO');

// Reset Password DTO
export const ResetPasswordSchema = z
  .object({
    token: z.string().min(1),
    newPassword: z.string().min(8).openapi({ description: 'Min 8 characters' }),
  })
  .openapi('ResetPasswordDTO');

export type RegisterDTO = z.infer<typeof RegisterSchema>;
export type LoginDTO = z.infer<typeof LoginSchema>;
export type RefreshTokenDTO = z.infer<typeof RefreshTokenSchema>;
export type LogoutDTO = z.infer<typeof LogoutSchema>;
export type VerifyEmailDTO = z.infer<typeof VerifyEmailSchema>;
export type ForgotPasswordDTO = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordDTO = z.infer<typeof ResetPasswordSchema>;
