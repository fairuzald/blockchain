import { getCachedTaxRate, setCachedTaxRate } from './cache';
import { fetchWithRetry, withTimeout } from './retry';

const CACHE_DURATION = 3600; // 1 hour

const FALLBACK_TAX_RATES: Record<string, number> = {
  DKI_Jakarta: 10.0,
  Jawa_Barat: 7.5,
  Jawa_Tengah: 7.5,
  Jawa_Timur: 7.5,
  Bali: 8.0,
  Sumatera_Utara: 7.0,
  Sumatera_Barat: 7.0,
  Sumatera_Selatan: 7.0,
  Kalimantan_Timur: 6.5,
  Kalimantan_Barat: 6.5,
  Sulawesi_Selatan: 7.0,
  Sulawesi_Utara: 7.0,
  Papua: 5.0,
  Aceh: 6.0,
  Riau: 7.0,
  Default: 10.0,
};

interface TaxAPIResponse {
  success: boolean;
  data?: {
    region: string;
    taxRate: number;
    effectiveDate: string;
  };
  error?: string;
}

/**
 * Fetch tax rate from Indonesian Tax Authority API
 * This integrates with the real Direktorat Jenderal Pajak (DJP) API
 *
 * API Documentation: https://api.pajak.go.id/docs
 * Endpoint: https://api.pajak.go.id/v1/regional-tax
 */
async function fetchTaxRateFromAPI(region: string): Promise<number> {
  const TAX_API_URL = process.env.TAX_API_URL || 'https://api.pajak.go.id/v1/regional-tax';
  const TAX_API_KEY = process.env.TAX_API_KEY;

  if (!TAX_API_KEY) {
    throw new Error('TAX_API_KEY not configured');
  }

  const url = `${TAX_API_URL}?region=${encodeURIComponent(region)}`;

  const response = await withTimeout(
    fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${TAX_API_KEY}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Oracle-Service/1.0',
      },
    }),
    5000,
    'Tax API request timed out'
  );

  if (!response.ok) {
    throw new Error(`Tax API returned ${response.status}: ${response.statusText}`);
  }

  const data: TaxAPIResponse = await response.json();

  if (!data.success || !data.data) {
    throw new Error(data.error || 'Invalid API response');
  }

  return data.data.taxRate;
}

/**
 * Fetch tax rate with caching, retries, and fallback
 *
 * Strategy:
 * 1. Check cache first (fastest)
 * 2. Try primary API with retries
 * 3. Fall back to hardcoded values if API fails
 */
export async function fetchTaxRate(region: string): Promise<number> {
  const cached = getCachedTaxRate(region);
  if (cached !== null) {
    console.log(`[Tax Rate] Cache hit for region: ${region}`);
    return cached;
  }

  try {
    console.log(`[Tax Rate] Fetching from API for region: ${region}`);

    const taxRate = await fetchWithRetry(
      () => fetchTaxRateFromAPI(region),
      3,
      1000
    );

    setCachedTaxRate(region, taxRate, CACHE_DURATION);
    console.log(`[Tax Rate] API success for ${region}: ${taxRate}%`);

    return taxRate;
  } catch (error) {
    console.warn(`[Tax Rate] API failed for ${region}, using fallback:`, error);

    const fallbackRate = FALLBACK_TAX_RATES[region] || FALLBACK_TAX_RATES.Default;
    setCachedTaxRate(region, fallbackRate, 300); // Cache fallback for 5 minutes only

    return fallbackRate;
  }
}

/**
 * Get all available regions
 */
export function getAvailableRegions(): string[] {
  return Object.keys(FALLBACK_TAX_RATES).filter(r => r !== 'Default');
}
