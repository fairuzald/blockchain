import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import { authMiddleware } from '../../../middleware/auth.middleware';
import { CommonResponses, successResponse } from '../../../core/response';
import { categoryService } from '../service/category.service';
import { CreateCategorySchema, UpdateCategorySchema } from '../entity/category.dto';
import {
  CategoryResponseSchema,
  CategoryListResponseSchema,
  CreateCategoryResponseSchema,
} from '../entity/category.dao';

const createCategoryRoute = createRoute({
  method: 'post',
  path: '/categories',
  tags: ['Categories'],
  middleware: [authMiddleware] as const,
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateCategorySchema,
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: CreateCategoryResponseSchema,
          }),
        },
      },
      description: 'Category created successfully',
    },
    401: CommonResponses.Unauthorized,
    400: CommonResponses.BadRequest,
  },
});

const getAllCategoriesRoute = createRoute({
  method: 'get',
  path: '/categories',
  tags: ['Categories'],
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: CategoryListResponseSchema,
          }),
        },
      },
      description: 'Categories retrieved successfully',
    },
  },
});

const getCategoryByIdRoute = createRoute({
  method: 'get',
  path: '/categories/{categoryId}',
  tags: ['Categories'],
  request: {
    params: z.object({
      categoryId: z.string(),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: CategoryResponseSchema,
          }),
        },
      },
      description: 'Category retrieved successfully',
    },
    404: CommonResponses.NotFound,
  },
});

const updateCategoryRoute = createRoute({
  method: 'patch',
  path: '/categories/{categoryId}',
  tags: ['Categories'],
  middleware: [authMiddleware] as const,
  request: {
    params: z.object({
      categoryId: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: UpdateCategorySchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: CategoryResponseSchema,
          }),
        },
      },
      description: 'Category updated successfully',
    },
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

const deleteCategoryRoute = createRoute({
  method: 'delete',
  path: '/categories/{categoryId}',
  tags: ['Categories'],
  middleware: [authMiddleware] as const,
  request: {
    params: z.object({
      categoryId: z.string(),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
          }),
        },
      },
      description: 'Category deleted successfully',
    },
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

export const categoryController = new OpenAPIHono();

categoryController.openapi(createCategoryRoute, async c => {
  const body = c.req.valid('json');

  const result = await categoryService.createCategory(body);

  return c.json(successResponse(result, 'Category created successfully'), 201);
});

categoryController.openapi(getAllCategoriesRoute, async c => {
  const result = await categoryService.getAllCategories();

  return c.json(successResponse(result, 'Categories retrieved successfully'), 200);
});

categoryController.openapi(getCategoryByIdRoute, async c => {
  const { categoryId } = c.req.valid('param');

  const result = await categoryService.getCategoryById(categoryId);

  return c.json(successResponse(result, 'Category retrieved successfully'), 200);
});

categoryController.openapi(updateCategoryRoute, async c => {
  const { categoryId } = c.req.valid('param');
  const body = c.req.valid('json');

  const result = await categoryService.updateCategory(categoryId, body);

  return c.json(successResponse(result, 'Category updated successfully'), 200);
});

categoryController.openapi(deleteCategoryRoute, async c => {
  const { categoryId } = c.req.valid('param');

  await categoryService.deleteCategory(categoryId);

  return c.json(successResponse(null, 'Category deleted successfully'), 200);
});
