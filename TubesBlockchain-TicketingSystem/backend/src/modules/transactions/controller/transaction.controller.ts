import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import { CommonResponses, successResponse } from '../../../core/response';
import { transactionService } from '../service/transaction.service';
import {
  CreateTransactionSchema,
  UpdateTransactionSchema,
} from '../entity/transaction.dto';
import { TransactionResponseSchema } from '../entity/transaction.dao';

const createTransactionRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Transactions'],
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateTransactionSchema,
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
            data: TransactionResponseSchema,
          }),
        },
      },
      description: 'Transaction created successfully',
    },
    400: CommonResponses.BadRequest,
  },
});

const getTransactionRoute = createRoute({
  method: 'get',
  path: '/{txHash}',
  tags: ['Transactions'],
  request: {
    params: z.object({
      txHash: z.string(),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: TransactionResponseSchema,
          }),
        },
      },
      description: 'Transaction retrieved successfully',
    },
    404: CommonResponses.NotFound,
  },
});

const updateTransactionRoute = createRoute({
  method: 'patch',
  path: '/{txHash}',
  tags: ['Transactions'],
  request: {
    params: z.object({
      txHash: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: UpdateTransactionSchema,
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
            data: TransactionResponseSchema,
          }),
        },
      },
      description: 'Transaction updated successfully',
    },
    404: CommonResponses.NotFound,
    400: CommonResponses.BadRequest,
  },
});

export const transactionController = new OpenAPIHono();

transactionController.openapi(createTransactionRoute, async c => {
  const body = c.req.valid('json');

  const result = await transactionService.createTransaction(body);

  return c.json(successResponse(result, 'Transaction created successfully'), 201);
});

transactionController.openapi(getTransactionRoute, async c => {
  const { txHash } = c.req.valid('param');

  const result = await transactionService.getTransactionByTxHash(txHash);

  return c.json(successResponse(result, 'Transaction retrieved successfully'), 200);
});

transactionController.openapi(updateTransactionRoute, async c => {
  const { txHash } = c.req.valid('param');
  const body = c.req.valid('json');

  const result = await transactionService.updateTransaction(txHash, body);

  return c.json(successResponse(result, 'Transaction updated successfully'), 200);
});
