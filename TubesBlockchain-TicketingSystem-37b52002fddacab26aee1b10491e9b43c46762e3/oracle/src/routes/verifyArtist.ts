import { Hono } from 'hono';
import { verifyArtist } from '../lib/oracle/artistProvider';
import { validateArtistName } from '../lib/utils/validation';

const app = new Hono();

/**
 * POST /api/oracle/verify-artist
 *
 * Verify if an artist/performer is legitimate
 *
 * Request body:
 * {
 *   "artistName": "BLACKPINK",
 *   "type": "group"  // optional
 * }
 */
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { artistName } = body;

    if (!validateArtistName(artistName)) {
      return c.json(
        {
          error: 'Invalid artist name',
          message: 'Artist name must be between 2 and 100 characters',
        },
        400
      );
    }

    const result = await verifyArtist(artistName);

    return c.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('[Verify Artist Endpoint] Error:', error);
    return c.json(
      {
        error: 'Artist verification failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      500
    );
  }
});

export default app;
