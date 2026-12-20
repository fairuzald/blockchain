import { Hono } from 'hono';
import { signTaxData } from '../lib/oracle/signer';
import { fetchTaxRate, getAvailableRegions } from '../lib/oracle/taxRateProvider';
import { validateRegion } from '../lib/utils/validation';

const app = new Hono();

/**
 * GET /api/oracle/tax-rate?region=DKI_Jakarta
 *
 * Fetch tax rate for a region and return signed data
 * The signature can be verified on-chain by the PriceOracle smart contract
 */
app.get('/', async (c) => {
  const region = c.req.query('region');

  if (!region || !validateRegion(region)) {
    return c.json(
      {
        error: 'Invalid or missing region parameter',
        availableRegions: getAvailableRegions(),
      },
      400
    );
  }

  try {
    const taxRate = await fetchTaxRate(region);
    const timestamp = Math.floor(Date.now() / 1000);

    const payload = {
      taxRate,
      region,
      timestamp,
    };

    const signature = await signTaxData(payload);

    return c.json({
      success: true,
      data: {
        ...payload,
        signature,
      },
    });
  } catch (error) {
    console.error('[Tax Rate Endpoint] Error:', error);
    return c.json(
      {
        error: 'Failed to fetch tax rate',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      500
    );
  }
});

/**
 * GET /api/oracle/tax-rate/regions
 *
 * Get list of available regions
 */
app.get('/regions', (c) => {
  return c.json({
    success: true,
    regions: getAvailableRegions(),
  });
});

export default app;
