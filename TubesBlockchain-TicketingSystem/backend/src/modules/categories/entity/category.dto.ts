import { z } from 'zod';

export const CreateCategorySchema = z.object({
  name: z.string().min(1).max(255),
  iconUrl: z.string().url(),
});

export const UpdateCategorySchema = z.object({
  name: z.string().min(1).max(255).optional(),
  iconUrl: z.string().url().optional(),
});

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof UpdateCategorySchema>;
