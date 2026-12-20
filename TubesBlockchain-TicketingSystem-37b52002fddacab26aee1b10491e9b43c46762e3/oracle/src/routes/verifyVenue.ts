import { Hono } from 'hono';
import { verifyVenue } from '../lib/oracle/venueProvider';
import { validateVenueName, validateLocation } from '../lib/utils/validation';

const app = new Hono();

/**
 * POST /api/oracle/verify-venue
 *
 * Verify if a venue exists and is legitimate
 *
 * Request body:
 * {
 *   "venueName": "Gelora Bung Karno Stadium",
 *   "location": "Jakarta"
 * }
 */
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { venueName, location } = body;

    if (!validateVenueName(venueName)) {
      return c.json(
        {
          error: 'Invalid venue name',
          message: 'Venue name must be between 3 and 100 characters',
        },
        400
      );
    }

    if (!validateLocation(location)) {
      return c.json(
        {
          error: 'Invalid location',
          message: 'Location must be between 2 and 100 characters',
        },
        400
      );
    }

    const result = await verifyVenue(venueName, location);

    return c.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('[Verify Venue Endpoint] Error:', error);
    return c.json(
      {
        error: 'Venue verification failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      500
    );
  }
});

export default app;
