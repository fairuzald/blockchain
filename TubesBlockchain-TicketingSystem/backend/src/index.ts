import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { env } from './config';
import { successResponse } from './core/response';
import { checkDatabaseHealth, closeDatabaseConnection } from './db';
import { validationHook } from './lib/validation';
import { errorHandler, notFoundHandler, rateLimiter } from './middleware';
import { authController } from './modules/auth';
import { oracleController } from './modules/oracle';
import { userController } from './modules/users';
import { eventController } from './modules/events';
import { tierController } from './modules/tiers';
import { ticketController } from './modules/tickets';
import { transactionController } from './modules/transactions';
import { uploadController } from './modules/upload';
import { categoryController } from './modules/categories';
import { startBlockchainListener } from './services/listener';

const app = new OpenAPIHono({ defaultHook: validationHook })
  .use('*', secureHeaders())
  .use('*', logger())
  .use(
    '*',
    cors({
      origin: env.isDev ? '*' : ['http://localhost:3000'],
      credentials: true,
    })
  )
  .use('*', rateLimiter)
  .onError(errorHandler)
  .notFound(notFoundHandler);

app.get('/', c =>
  c.json(
    successResponse({
      name: 'Ticketing API',
      version: '1.0.0',
      docs: '/docs',
    })
  )
);
app.get('/health', async c => {
  const ok = await checkDatabaseHealth();
  return c.json(
    successResponse({
      status: ok ? 'healthy' : 'unhealthy',
      database: ok ? 'up' : 'down',
    }),
    ok ? 200 : 503
  );
});

const api = new OpenAPIHono({ defaultHook: validationHook });
api.route('/api/auth', authController);
api.route('/api/users', userController);
api.route('/api/oracle', oracleController);
api.route('/api', categoryController);
api.route('/api/events', eventController);
api.route('/api/events', tierController);
api.route('/api/tickets', ticketController);
api.route('/api/transactions', transactionController);
api.route('/api/upload', uploadController);

api.doc('/openapi', {
  openapi: '3.0.0',
  info: { title: 'Ticketing API', version: '1.0.0' },
  servers: [
    {
      url: '/',
      description: 'API Base Path',
    },
  ],
  tags: [
    { name: 'Auth' },
    { name: 'Users' },
    { name: 'Oracle' },
    { name: 'Categories' },
    { name: 'Events' },
    { name: 'Tiers' },
    { name: 'Tickets' },
    { name: 'Transactions' },
    { name: 'Upload' },
  ],
});
api.get('/docs', swaggerUI({ url: '/openapi' }));

app.route('/', api);

if (env.EVENT_MANAGEMENT_ADDRESS && env.EVENT_TICKET_ADDRESS) {
  startBlockchainListener().catch(error => {
    console.error('Failed to start blockchain listener:', error);
  });
} else {
  console.warn('⚠️  Blockchain listener not started: Contract addresses not configured');
}

process.on('SIGTERM', async () => {
  await closeDatabaseConnection();
  process.exit(0);
});
process.on('SIGINT', async () => {
  await closeDatabaseConnection();
  process.exit(0);
});

console.log(
  `API: http://localhost:${env.PORT} | Docs: http://localhost:${env.PORT}/docs`
);

export default { port: env.PORT, hostname: env.HOST, fetch: app.fetch };
export { app };
