import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import { authMiddleware } from '../../../middleware/auth.middleware';
import { CommonResponses, successResponse } from '../../../core/response';
import { eventService } from '../service/event.service';
import {
  CreateEventSchema,
  UpdateEventSchema,
  ConfirmBlockchainEventSchema,
  ListEventsQuerySchema,
} from '../entity/event.dto';
import {
  EventResponseSchema,
  CreateEventResponseSchema,
  EventListResponseSchema,
  ConfirmBlockchainEventResponseSchema,
  PrepareBlockchainResponseSchema,
} from '../entity/event.dao';

const createEventRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Events'],
  middleware: [authMiddleware] as const,
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateEventSchema,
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
            data: CreateEventResponseSchema,
          }),
        },
      },
      description: 'Event created successfully',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    400: CommonResponses.BadRequest,
  },
});

const getEventRoute = createRoute({
  method: 'get',
  path: '/{eventId}',
  tags: ['Events'],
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
            data: EventResponseSchema,
          }),
        },
      },
      description: 'Event retrieved successfully',
    },
    404: CommonResponses.NotFound,
  },
});

const listEventsRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Events'],
  request: {
    query: ListEventsQuerySchema,
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: EventListResponseSchema,
          }),
        },
      },
      description: 'Events retrieved successfully',
    },
  },
});

const updateEventRoute = createRoute({
  method: 'patch',
  path: '/{eventId}',
  tags: ['Events'],
  middleware: [authMiddleware] as const,
  request: {
    params: z.object({
      eventId: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: UpdateEventSchema,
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
            data: EventResponseSchema,
          }),
        },
      },
      description: 'Event updated successfully',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

const confirmBlockchainRoute = createRoute({
  method: 'put',
  path: '/{eventId}/confirm-blockchain',
  tags: ['Events'],
  middleware: [authMiddleware] as const,
  request: {
    params: z.object({
      eventId: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: ConfirmBlockchainEventSchema,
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
            data: ConfirmBlockchainEventResponseSchema,
          }),
        },
      },
      description: 'Event confirmed on blockchain',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

const prepareForBlockchainRoute = createRoute({
  method: 'get',
  path: '/{eventId}/prepare-blockchain',
  tags: ['Events'],
  middleware: [authMiddleware] as const,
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
            data: PrepareBlockchainResponseSchema,
          }),
        },
      },
      description: 'Event data prepared for blockchain deployment',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

const cancelEventRoute = createRoute({
  method: 'delete',
  path: '/{eventId}',
  tags: ['Events'],
  middleware: [authMiddleware] as const,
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
            data: EventResponseSchema,
          }),
        },
      },
      description: 'Event cancelled successfully',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

export const eventController = new OpenAPIHono();

eventController.openapi(createEventRoute, async c => {
  const user = c.get('user');
  const body = c.req.valid('json');

  const result = await eventService.createEvent(user.id, body);

  return c.json(successResponse(result, 'Event created successfully'), 201);
});

eventController.openapi(getEventRoute, async c => {
  const { eventId } = c.req.valid('param');

  const result = await eventService.getEventById(eventId);

  return c.json(successResponse(result, 'Event retrieved successfully'), 200);
});

eventController.openapi(listEventsRoute, async c => {
  const query = c.req.valid('query');

  const result = await eventService.listEvents(query);

  return c.json(successResponse(result, 'Events retrieved successfully'), 200);
});

eventController.openapi(updateEventRoute, async c => {
  const user = c.get('user');
  const { eventId } = c.req.valid('param');
  const body = c.req.valid('json');

  const result = await eventService.updateEvent(eventId, user.id, body);

  return c.json(successResponse(result, 'Event updated successfully'), 200);
});

eventController.openapi(confirmBlockchainRoute, async c => {
  const user = c.get('user');
  const { eventId } = c.req.valid('param');
  const body = c.req.valid('json');

  const result = await eventService.confirmBlockchain(eventId, user.id, body);

  return c.json(successResponse(result, 'Event confirmed on blockchain'), 200);
});

eventController.openapi(prepareForBlockchainRoute, async c => {
  const user = c.get('user');
  const { eventId } = c.req.valid('param');

  const result = await eventService.prepareForBlockchain(eventId, user.id);

  return c.json(successResponse(result, 'Event prepared for blockchain deployment'), 200);
});

eventController.openapi(cancelEventRoute, async c => {
  const user = c.get('user');
  const { eventId } = c.req.valid('param');

  const result = await eventService.cancelEvent(eventId, user.id);

  return c.json(successResponse(result, 'Event cancelled successfully'), 200);
});
