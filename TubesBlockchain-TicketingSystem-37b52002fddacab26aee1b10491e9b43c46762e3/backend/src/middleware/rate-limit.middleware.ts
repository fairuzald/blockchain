import { rateLimiter as createRateLimiter } from 'hono-rate-limiter';
import { env } from '../config';
import { errorResponse } from '../core/response';

export const rateLimiter = createRateLimiter({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: 'draft-6',
  keyGenerator: c =>
    c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown',
  handler: c => {
    return c.json(
      errorResponse('Too Many Requests', [
        {
          field: 'global',
          message: 'Rate limit exceeded. Please try again later.',
        },
      ]),
      429
    );
  },
});
