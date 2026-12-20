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

export const ConnectWalletSchema = z
  .object({
    walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address').openapi({ example: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb4' }),
    signature: z.string().min(1, 'Signature required').openapi({ example: '0xabcdef...' }),
    message: z.string().min(1, 'Message required').openapi({ example: 'Link wallet to TixChain account\nAddress: 0x742d...\nTimestamp: 1234567890' }),
  })
  .openapi('ConnectWalletDTO');

export type ConnectWalletDTO = z.infer<typeof ConnectWalletSchema>;
