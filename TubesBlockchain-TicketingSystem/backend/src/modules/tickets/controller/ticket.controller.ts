import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { authMiddleware } from "../../../middleware/auth.middleware";
import { CommonResponses, successResponse } from "../../../core/response";
import { ticketService } from "../service/ticket.service";
import {
  ConfirmPurchaseSchema,
  VerifyTicketSchema,
  MarkUsedSchema,
  ListUserTicketsQuerySchema,
} from "../entity/ticket.dto";
import {
  ConfirmPurchaseResponseSchema,
  TicketDetailsResponseSchema,
  VerifyTicketResponseSchema,
  MarkUsedResponseSchema,
  TicketListResponseSchema,
  VenueEntriesResponseSchema,
} from "../entity/ticket.dao";

const confirmPurchaseRoute = createRoute({
  method: "post",
  path: "/confirm-purchase",
  tags: ["Tickets"],
  request: {
    body: {
      content: {
        "application/json": {
          schema: ConfirmPurchaseSchema,
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: ConfirmPurchaseResponseSchema,
          }),
        },
      },
      description: "Purchase confirmed successfully",
    },
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

const getTicketRoute = createRoute({
  method: "get",
  path: "/{tokenId}",
  tags: ["Tickets"],
  request: {
    params: z.object({
      tokenId: z.string().transform((val) => parseInt(val, 10)),
    }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: TicketDetailsResponseSchema,
          }),
        },
      },
      description: "Ticket retrieved successfully",
    },
    404: CommonResponses.NotFound,
  },
});

const getUserTicketsRoute = createRoute({
  method: "get",
  path: "/user/{userId}",
  tags: ["Tickets"],
  middleware: [authMiddleware] as const,
  request: {
    params: z.object({
      userId: z.string(),
    }),
    query: ListUserTicketsQuerySchema,
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: TicketListResponseSchema,
          }),
        },
      },
      description: "User tickets retrieved successfully",
    },
    401: CommonResponses.Unauthorized,
  },
});

const verifyTicketRoute = createRoute({
  method: "post",
  path: "/{tokenId}/verify",
  tags: ["Tickets"],
  request: {
    params: z.object({
      tokenId: z.string().transform((val) => parseInt(val, 10)),
    }),
    body: {
      content: {
        "application/json": {
          schema: VerifyTicketSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: VerifyTicketResponseSchema,
          }),
        },
      },
      description: "Ticket verification result",
    },
  },
});

const markUsedRoute = createRoute({
  method: "post",
  path: "/{tokenId}/mark-used",
  tags: ["Tickets"],
  request: {
    params: z.object({
      tokenId: z.string().transform((val) => parseInt(val, 10)),
    }),
    body: {
      content: {
        "application/json": {
          schema: MarkUsedSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: MarkUsedResponseSchema,
          }),
        },
      },
      description: "Ticket marked as used",
    },
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

const getVenueEntriesRoute = createRoute({
  method: "get",
  path: "/events/{eventId}/entries",
  tags: ["Tickets"],
  request: {
    params: z.object({
      eventId: z.string(),
    }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: VenueEntriesResponseSchema,
          }),
        },
      },
      description: "Venue entries retrieved successfully",
    },
  },
});

export const ticketController = new OpenAPIHono();

ticketController.openapi(confirmPurchaseRoute, async (c) => {
  const body = c.req.valid("json");

  console.log('[ConfirmPurchase API] Received request:', JSON.stringify(body, null, 2));

  try {
    const result = await ticketService.confirmPurchase(body);
    console.log('[ConfirmPurchase API] Success! Created', result.tickets.length, 'tickets');

    return c.json(
      successResponse(result, "Purchase confirmed successfully"),
      201
    );
  } catch (error) {
    console.error('[ConfirmPurchase API] Error:', error);
    console.error('[ConfirmPurchase API] Stack:', error instanceof Error ? error.stack : 'No stack');
    throw error;
  }
});

ticketController.openapi(getTicketRoute, async (c) => {
  const { tokenId } = c.req.valid("param");

  const result = await ticketService.getTicketByTokenId(tokenId);

  return c.json(successResponse(result, "Ticket retrieved successfully"), 200);
});

ticketController.openapi(getUserTicketsRoute, async (c) => {
  const { userId } = c.req.valid("param");
  const query = c.req.valid("query");

  const result = await ticketService.getUserTickets(userId, query);

  return c.json(successResponse(result, "User tickets retrieved successfully"), 200);
});

ticketController.openapi(verifyTicketRoute, async (c) => {
  const { tokenId } = c.req.valid("param");
  const body = c.req.valid("json");

  const result = await ticketService.verifyTicket(tokenId, body);

  return c.json(
    successResponse(
      result,
      result.valid ? "Ticket is valid" : "Ticket is invalid"
    ),
    200
  );
});

ticketController.openapi(markUsedRoute, async (c) => {
  const { tokenId } = c.req.valid("param");
  const body = c.req.valid("json");

  const result = await ticketService.markAsUsed(tokenId, body);

  return c.json(successResponse(result, "Ticket marked as used"), 200);
});

ticketController.openapi(getVenueEntriesRoute, async (c) => {
  const { eventId } = c.req.valid("param");

  const result = await ticketService.getVenueEntriesByEventId(eventId);

  return c.json(successResponse(result, "Venue entries retrieved successfully"), 200);
});
