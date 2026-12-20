import 'dotenv/config';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { getOracleAddress } from './lib/oracle/signer';
import { getCacheStats } from './lib/oracle/cache';
import taxRateRoute from './routes/taxRate';
import verifyVenueRoute from './routes/verifyVenue';
import verifyArtistRoute from './routes/verifyArtist';

const app = new Hono();

app.use('*', logger());
app.use('*', prettyJSON());

app.use(
  '/api/*',
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    exposeHeaders: ['Content-Length'],
    maxAge: 600,
    credentials: true,
  })
);

app.get('/', (c) => {
  return c.json({
    service: 'Oracle Service',
    version: '1.0.0',
    status: 'running',
    oracleAddress: getOracleAddress(),
    endpoints: {
      taxRate: '/api/oracle/tax-rate?region=DKI_Jakarta',
      taxRateRegions: '/api/oracle/tax-rate/regions',
      verifyVenue: '/api/oracle/verify-venue (POST)',
      verifyArtist: '/api/oracle/verify-artist (POST)',
      health: '/health',
      stats: '/stats',
    },
  });
});

app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    oracleAddress: getOracleAddress(),
  });
});

app.get('/stats', (c) => {
  const cacheStats = getCacheStats();
  return c.json({
    cache: {
      keys: cacheStats.keys,
      hits: cacheStats.hits,
      misses: cacheStats.misses,
      hitRate: cacheStats.hits / (cacheStats.hits + cacheStats.misses) || 0,
    },
    uptime: process.uptime(),
  });
});

app.route('/api/oracle/tax-rate', taxRateRoute);
app.route('/api/oracle/verify-venue', verifyVenueRoute);
app.route('/api/oracle/verify-artist', verifyArtistRoute);

app.notFound((c) => {
  return c.json(
    {
      error: 'Not Found',
      message: 'The requested endpoint does not exist',
      availableEndpoints: [
        '/api/oracle/tax-rate',
        '/api/oracle/verify-venue',
        '/api/oracle/verify-artist',
      ],
    },
    404
  );
});

app.onError((err, c) => {
  console.error('Server error:', err);
  return c.json(
    {
      error: 'Internal Server Error',
      message: err.message,
    },
    500
  );
});

const port = parseInt(process.env.PORT || '3001');

console.log(`🚀 Oracle Service starting on port ${port}`);
console.log(`📍 Oracle Address: ${getOracleAddress()}`);
console.log(`\n⚠️  Make sure this address matches the one in your smart contract!\n`);

serve({
  fetch: app.fetch,
  port,
});

export default app;
