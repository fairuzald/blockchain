import { z } from '@hono/zod-openapi';

export const UpdateUserProfileSchema = z
  .object({
    fullName: z.string().max(255).optional(),
    displayName: z.string().max(255).optional(),
    phone: z.string().max(50).optional(),
    ensName: z.string().max(255).optional(),
    walletAddress: z
      .string()
      .regex(/^0x[a-fA-F0-9]{40}$/)
      .optional()
      .openapi({ example: '0x1234...' }),
    avatar: z.any().optional().openapi({
      type: 'string',
      format: 'binary',
      description: 'Avatar image file (optional)',
    }),
  })
  .openapi('UpdateUserProfileDTO');

export type UpdateUserProfileDTO = z.infer<typeof UpdateUserProfileSchema>;
