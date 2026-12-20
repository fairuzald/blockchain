import { nanoid } from 'nanoid';
import { NotFoundError, ValidationError } from '../../../core/errors';
import { categoryRepository } from '../repository/category.repository';
import type { CreateCategoryInput, UpdateCategoryInput } from '../entity/category.dto';
import type {
  CategoryResponse,
  CategoryListResponse,
  CreateCategoryResponse,
} from '../entity/category.dao';

export const categoryService = {
  async createCategory(data: CreateCategoryInput): Promise<CreateCategoryResponse> {
    const existingCategory = await categoryRepository.findByName(data.name);

    if (existingCategory) {
      throw new ValidationError('name', 'Category with this name already exists');
    }

    const categoryId = `cat_${nanoid()}`;
    const category = await categoryRepository.createCategory(categoryId, data);

    if (!category) {
      throw new Error('Failed to create category');
    }

    return {
      id: category.id,
      name: category.name,
    };
  },

  async getAllCategories(): Promise<CategoryListResponse> {
    const categories = await categoryRepository.findAll();

    return {
      categories: categories.map(category => ({
        id: category.id,
        name: category.name,
        iconUrl: category.iconUrl,
        createdAt: category.createdAt.toISOString(),
        updatedAt: category.updatedAt.toISOString(),
      })),
    };
  },

  async getCategoryById(categoryId: string): Promise<CategoryResponse> {
    const category = await categoryRepository.findById(categoryId);

    if (!category) {
      throw new NotFoundError('Category');
    }

    return {
      id: category.id,
      name: category.name,
      iconUrl: category.iconUrl,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };
  },

  async updateCategory(
    categoryId: string,
    data: UpdateCategoryInput
  ): Promise<CategoryResponse> {
    const category = await categoryRepository.findById(categoryId);

    if (!category) {
      throw new NotFoundError('Category');
    }

    if (data.name) {
      const existingCategory = await categoryRepository.findByName(data.name);
      if (existingCategory && existingCategory.id !== categoryId) {
        throw new ValidationError('name', 'Category with this name already exists');
      }
    }

    const updated = await categoryRepository.updateCategory(categoryId, data);

    if (!updated) {
      throw new Error('Failed to update category');
    }

    return {
      id: updated.id,
      name: updated.name,
      iconUrl: updated.iconUrl,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  },

  async deleteCategory(categoryId: string): Promise<void> {
    const category = await categoryRepository.findById(categoryId);

    if (!category) {
      throw new NotFoundError('Category');
    }

    await categoryRepository.deleteCategory(categoryId);
  },
};
