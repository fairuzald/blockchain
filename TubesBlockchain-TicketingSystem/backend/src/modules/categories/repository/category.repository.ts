import { eq } from 'drizzle-orm';
import { db } from '../../../db';
import { categories } from '../../../db/schema';
import type { CreateCategoryInput, UpdateCategoryInput } from '../entity/category.dto';

export const categoryRepository = {
  async createCategory(categoryId: string, data: CreateCategoryInput) {
    const [category] = await db
      .insert(categories)
      .values({
        id: categoryId,
        name: data.name,
        iconUrl: data.iconUrl,
      })
      .returning();

    return category;
  },

  async findById(categoryId: string) {
    return db.query.categories.findFirst({
      where: eq(categories.id, categoryId),
    });
  },

  async findAll() {
    return db.query.categories.findMany({
      orderBy: (categories, { asc }) => [asc(categories.name)],
    });
  },

  async findByName(name: string) {
    return db.query.categories.findFirst({
      where: eq(categories.name, name),
    });
  },

  async updateCategory(categoryId: string, data: UpdateCategoryInput) {
    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (data.name) updateData.name = data.name;
    if (data.iconUrl) updateData.iconUrl = data.iconUrl;

    const [updated] = await db
      .update(categories)
      .set(updateData)
      .where(eq(categories.id, categoryId))
      .returning();

    return updated;
  },

  async deleteCategory(categoryId: string) {
    const [deleted] = await db
      .delete(categories)
      .where(eq(categories.id, categoryId))
      .returning();

    return deleted;
  },
};
