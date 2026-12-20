import { z } from 'zod';

export const CategoryResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  iconUrl: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CategoryListResponseSchema = z.object({
  categories: z.array(CategoryResponseSchema),
});

export const CreateCategoryResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export type CategoryResponse = z.infer<typeof CategoryResponseSchema>;
export type CategoryListResponse = z.infer<typeof CategoryListResponseSchema>;
export type CreateCategoryResponse = z.infer<typeof CreateCategoryResponseSchema>;
