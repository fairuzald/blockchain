import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import { authMiddleware } from '../../../middleware/auth.middleware';
import { CommonResponses, successResponse } from '../../../core/response';
import { tierService } from '../service/tier.service';
import { CreateTierSchema, UpdateTierSchema } from '../entity/tier.dto';
import {
  TierResponseSchema,
  TierListResponseSchema,
  CreateTierResponseSchema,
} from '../entity/tier.dao';

const createTierRoute = createRoute({
  method: 'post',
  path: '/{eventId}/tiers',
  tags: ['Tiers'],
  middleware: [authMiddleware] as const,
  request: {
    params: z.object({
      eventId: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: CreateTierSchema,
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
            data: CreateTierResponseSchema,
          }),
        },
      },
      description: 'Tier created successfully',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

const getTiersRoute = createRoute({
  method: 'get',
  path: '/{eventId}/tiers',
  tags: ['Tiers'],
  request: {
    params: z.object({
      eventId: z.string(),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: TierListResponseSchema,
          }),
        },
      },
      description: 'Tiers retrieved successfully',
    },
    404: CommonResponses.NotFound,
  },
});

const updateTierRoute = createRoute({
  method: 'patch',
  path: '/tiers/{tierId}',
  tags: ['Tiers'],
  middleware: [authMiddleware] as const,
  request: {
    params: z.object({
      tierId: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: UpdateTierSchema,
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
            data: TierResponseSchema,
          }),
        },
      },
      description: 'Tier updated successfully',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

const deleteTierRoute = createRoute({
  method: 'delete',
  path: '/tiers/{tierId}',
  tags: ['Tiers'],
  middleware: [authMiddleware] as const,
  request: {
    params: z.object({
      tierId: z.string(),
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
      description: 'Tier deleted successfully',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

export const tierController = new OpenAPIHono();

tierController.openapi(createTierRoute, async c => {
  const user = c.get('user');
  const { eventId } = c.req.valid('param');
  const body = c.req.valid('json');

  const result = await tierService.createTier(eventId, user.id, body);

  return c.json(successResponse(result, 'Tier created successfully'), 201);
});

tierController.openapi(getTiersRoute, async c => {
  const { eventId } = c.req.valid('param');

  const result = await tierService.getTiersByEventId(eventId);

  return c.json(successResponse(result, 'Tiers retrieved successfully'), 200);
});

tierController.openapi(updateTierRoute, async c => {
  const user = c.get('user');
  const { tierId } = c.req.valid('param');
  const body = c.req.valid('json');

  const result = await tierService.updateTier(tierId, user.id, body);

  return c.json(successResponse(result, 'Tier updated successfully'), 200);
});

tierController.openapi(deleteTierRoute, async c => {
  const user = c.get('user');
  const { tierId } = c.req.valid('param');

  await tierService.deleteTier(tierId, user.id);

  return c.json(successResponse(null, 'Tier deleted successfully'), 200);
});
