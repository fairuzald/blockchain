# Decentralized Ticketing System - Oracle Service Implementation

## Project Overview
You are building the **Oracle Service** for a blockchain-based event ticketing platform. The oracle acts as a bridge between the blockchain (smart contracts) and the real world (external APIs).

## What is an Oracle? (Simple Explanation)

### The Problem
Smart contracts **cannot** access data outside the blockchain:
- ❌ Can't call external APIs
- ❌ Can't fetch tax rates from government websites
- ❌ Can't verify if a venue actually exists
- ❌ Can't check current weather, stock prices, etc.

**Why?** Blockchain must be deterministic (same input = same output, always). External APIs are not deterministic.

### The Solution: Oracle Pattern

An **oracle** is a trusted off-chain service that:
1. Fetches data from external sources (APIs)
2. **Signs** the data with a private key (cryptographic proof)
3. Sends signed data to frontend
4. Frontend includes signed data in blockchain transaction
5. Smart contract **verifies** the signature to ensure data is authentic

```
External API → Oracle Service → Signs Data → Frontend → Smart Contract
   (Real World)    (Trusted Bridge)              (Blockchain)
```

### Visual Flow

```
┌─────────────────┐
│  Government     │
│  Tax API        │  1. Oracle fetches tax rate
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Oracle Service │  2. Oracle signs: "Jakarta = 10% tax"
│  (Backend)      │     Using private key
└────────┬────────┘
         │
         │  3. Returns: {rate: 10, signature: "0xABC..."}
         ▼
┌─────────────────┐
│  Frontend       │  4. User creates event with signed data
└────────┬────────┘
         │
         │  5. Transaction: createEvent(..., oracleData)
         ▼
┌─────────────────┐
│  Smart Contract │  6. Verifies signature matches trusted oracle
│  (Blockchain)   │     ✅ Valid → Use tax rate
└─────────────────┘     ❌ Invalid → Reject transaction
```

---

## Your Task

Implement the **Oracle Service** as Next.js API Routes that:
1. Fetch tax rates from external APIs
2. Sign data using cryptographic keys
3. Provide endpoints for frontend to consume
4. Handle errors gracefully

---

## Architecture Context

### System Layers
1. **Frontend Layer**: Next.js 14+ (handled separately)
2. **Smart Contract Layer**: Solidity contracts (handled separately)
3. **Oracle Service**: **← YOU ARE HERE**
4. **External APIs**: Government/third-party data sources

### Oracle Tech Stack
- **Framework**: Next.js 14+ API Routes
- **Cryptography**: ethers.js (for signing)
- **HTTP Client**: Native fetch API
- **Environment**: Node.js runtime
- **Security**: Environment variables for private keys

---

## Oracle Service Requirements

### Endpoints to Implement

You need to create these API routes:

#### 1. `/api/oracle/tax-rate` (Primary Endpoint)
**Purpose**: Fetch tax rate for a specific region and sign it

**Request**:
```typescript
GET /api/oracle/tax-rate?region=DKI_Jakarta
```

**Response**:
```typescript
{
  "taxRate": 10,                    // Percentage (10 = 10%)
  "region": "DKI_Jakarta",          // Region identifier
  "timestamp": 1704067200,          // Unix timestamp (seconds)
  "signature": "0x1234abcd..."      // ECDSA signature
}
```

**Logic**:
1. Validate `region` parameter
2. Fetch tax rate from external API (or fallback to cached data)
3. Create payload: `{taxRate, region, timestamp}`
4. Sign payload using oracle private key
5. Return signed data

---

#### 2. `/api/oracle/verify-venue` (Optional)
**Purpose**: Verify if venue exists and is legitimate

**Request**:
```typescript
POST /api/oracle/verify-venue
{
  "venueName": "Gelora Bung Karno Stadium",
  "location": "Jakarta"
}
```

**Response**:
```typescript
{
  "exists": true,
  "verified": true,
  "venueId": "GBK-001",
  "capacity": 88000,
  "source": "ticketmaster_api"
}
```

---

#### 3. `/api/oracle/verify-artist` (Optional)
**Purpose**: Verify if artist/performer is legitimate

**Request**:
```typescript
POST /api/oracle/verify-artist
{
  "artistName": "BLACKPINK",
  "type": "group"
}
```

**Response**:
```typescript
{
  "verified": true,
  "artistId": "spotify:artist:41MozSoPIsD1dJM0CLPjZF",
  "followers": 8500000,
  "source": "spotify_api"
}
```

---

## Implementation Details

### 1. Project Structure

**Note**: All oracle service code should be placed in the `oracle/` directory at the root of the project.

```
TUBESBLOCKCHAIN/
├── .claude/                    (Claude configuration)
├── backend/                    (Backend services - handled separately)
├── docker/                     (Docker configurations)
├── docs/                       (Project documentation)
├── frontend/                   (Frontend application - handled separately)
├── oracle/                    ← YOU WORK HERE
│   ├── src/
│   │   ├── app/
│   │   │   └── api/
│   │   │       └── oracle/
│   │   │           ├── tax-rate/
│   │   │           │   └── route.ts
│   │   │           ├── verify-venue/
│   │   │           │   └── route.ts
│   │   │           └── verify-artist/
│   │   │               └── route.ts
│   │   └── lib/
│   │       ├── oracle/
│   │       │   ├── signer.ts
│   │       │   ├── taxRateProvider.ts
│   │       │   ├── venueProvider.ts
│   │       │   └── cache.ts
│   │       └── utils/
│   │           └── validation.ts
│   ├── scripts/
│   │   └── generateOracleWallet.ts
│   ├── __tests__/
│   ├── .env.local             (not committed)
│   ├── .env.example
│   ├── next.config.js
│   └── package.json
├── smart-contract/            (Smart contracts - handled separately)
├── .gitignore
└── README.md
```

---

### 2. Core Implementation: Tax Rate Endpoint

**File**: `oracle/src/app/api/oracle/tax-rate/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { signTaxData } from '@/lib/oracle/signer';
import { fetchTaxRate } from '@/lib/oracle/taxRateProvider';
import { validateRegion } from '@/lib/utils/validation';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get('region');

  if (!region || !validateRegion(region)) {
    return NextResponse.json(
      { error: 'Invalid region parameter' },
      { status: 400 }
    );
  }

  try {
    const taxRate = await fetchTaxRate(region);
    const timestamp = Math.floor(Date.now() / 1000);
    
    const payload = {
      taxRate,
      region,
      timestamp
    };

    const signature = await signTaxData(payload);

    return NextResponse.json({
      ...payload,
      signature
    });
  } catch (error) {
    console.error('Oracle error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tax rate' },
      { status: 500 }
    );
  }
}
```

---

### 3. Cryptographic Signing

**File**: `oracle/src/lib/oracle/signer.ts`

This is the **most critical** part - it proves the data came from the trusted oracle.

```typescript
import { ethers } from 'ethers';

const ORACLE_PRIVATE_KEY = process.env.ORACLE_PRIVATE_KEY!;

if (!ORACLE_PRIVATE_KEY) {
  throw new Error('ORACLE_PRIVATE_KEY not set in environment');
}

const wallet = new ethers.Wallet(ORACLE_PRIVATE_KEY);

interface TaxDataPayload {
  taxRate: number;
  region: string;
  timestamp: number;
}

export async function signTaxData(payload: TaxDataPayload): Promise<string> {
  const messageHash = ethers.solidityPackedKeccak256(
    ['uint256', 'string', 'uint256'],
    [payload.taxRate, payload.region, payload.timestamp]
  );

  const signature = await wallet.signMessage(ethers.getBytes(messageHash));
  
  return signature;
}

export function getOracleAddress(): string {
  return wallet.address;
}
```

**How Signing Works**:
1. Create hash of data: `keccak256(taxRate + region + timestamp)`
2. Sign hash with private key using ECDSA
3. Result is a signature that can be verified on-chain

**Security Notes**:
- ⚠️ **NEVER** expose `ORACLE_PRIVATE_KEY` to frontend
- ⚠️ **NEVER** commit private key to git
- ✅ Store in `.env.local` (development) or secure vault (production)
- ✅ Use same key that's registered in smart contract

---

### 4. Tax Rate Data Provider

**File**: `oracle/src/lib/oracle/taxRateProvider.ts`

```typescript
import { getCachedTaxRate, setCachedTaxRate } from './cache';

const EXTERNAL_TAX_API = process.env.TAX_API_URL || 'https://api.example.com/tax';
const CACHE_DURATION = 3600; // 1 hour

const FALLBACK_TAX_RATES: Record<string, number> = {
  'DKI_Jakarta': 10.0,
  'Jawa_Barat': 7.5,
  'Bali': 8.0,
  'Jawa_Timur': 7.5,
  'Default': 10.0
};

export async function fetchTaxRate(region: string): Promise<number> {
  const cached = getCachedTaxRate(region);
  if (cached !== null) {
    return cached;
  }

  try {
    const response = await fetch(`${EXTERNAL_TAX_API}?region=${region}`, {
      headers: {
        'Authorization': `Bearer ${process.env.TAX_API_KEY}`
      },
      signal: AbortSignal.timeout(5000) // 5 second timeout
    });

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const data = await response.json();
    const taxRate = parseFloat(data.taxRate);

    setCachedTaxRate(region, taxRate, CACHE_DURATION);
    return taxRate;
  } catch (error) {
    console.warn(`Failed to fetch tax rate for ${region}, using fallback:`, error);
    return FALLBACK_TAX_RATES[region] || FALLBACK_TAX_RATES.Default;
  }
}
```

**Key Features**:
- ✅ Tries external API first
- ✅ Falls back to cached data if API fails
- ✅ Uses hardcoded fallback if all else fails
- ✅ 5-second timeout to prevent hanging
- ✅ Caches results to reduce API calls

---

### 5. Caching Layer

**File**: `oracle/src/lib/oracle/cache.ts`

```typescript
interface CacheEntry {
  value: number;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

export function getCachedTaxRate(region: string): number | null {
  const entry = cache.get(`tax:${region}`);
  
  if (!entry) return null;
  
  if (Date.now() > entry.expiresAt) {
    cache.delete(`tax:${region}`);
    return null;
  }
  
  return entry.value;
}

export function setCachedTaxRate(
  region: string,
  value: number,
  ttlSeconds: number
): void {
  cache.set(`tax:${region}`, {
    value,
    expiresAt: Date.now() + (ttlSeconds * 1000)
  });
}

export function clearCache(): void {
  cache.clear();
}
```

**Why Caching?**
- Reduces load on external APIs
- Faster response times
- Resilience if external API is down
- Cost savings (some APIs charge per request)

---

### 6. Input Validation

**File**: `oracle/src/lib/utils/validation.ts`

```typescript
const VALID_REGIONS = [
  'DKI_Jakarta',
  'Jawa_Barat',
  'Jawa_Tengah',
  'Jawa_Timur',
  'Bali',
  'Sumatera_Utara',
  'Sumatera_Barat',
  'Kalimantan_Timur',
  'Sulawesi_Selatan'
];

export function validateRegion(region: string): boolean {
  if (!region || typeof region !== 'string') return false;
  if (region.length > 50) return false; // Prevent abuse
  if (!/^[a-zA-Z_]+$/.test(region)) return false; // Only letters and underscores
  
  return VALID_REGIONS.includes(region);
}

export function sanitizeRegion(region: string): string {
  return region.trim().replace(/[^a-zA-Z_]/g, '_');
}
```

---

### 7. Venue Verification (Optional)

**File**: `oracle/src/app/api/oracle/verify-venue/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { verifyVenue } from '@/lib/oracle/venueProvider';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { venueName, location } = body;

  if (!venueName || !location) {
    return NextResponse.json(
      { error: 'Missing venueName or location' },
      { status: 400 }
    );
  }

  try {
    const result = await verifyVenue(venueName, location);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Venue verification error:', error);
    return NextResponse.json(
      { error: 'Verification failed' },
      { status: 500 }
    );
  }
}
```

**File**: `oracle/src/lib/oracle/venueProvider.ts`

```typescript
const TICKETMASTER_API = 'https://app.ticketmaster.com/discovery/v2/venues';

export async function verifyVenue(venueName: string, location: string) {
  try {
    const response = await fetch(
      `${TICKETMASTER_API}?keyword=${encodeURIComponent(venueName)}&locale=*&apikey=${process.env.TICKETMASTER_API_KEY}`,
      { signal: AbortSignal.timeout(5000) }
    );

    if (!response.ok) {
      return { exists: false, verified: false };
    }

    const data = await response.json();
    const venues = data._embedded?.venues || [];
    
    const match = venues.find((v: any) => 
      v.name.toLowerCase().includes(venueName.toLowerCase()) &&
      v.city.name.toLowerCase().includes(location.toLowerCase())
    );

    if (match) {
      return {
        exists: true,
        verified: true,
        venueId: match.id,
        capacity: match.capacity || null,
        source: 'ticketmaster'
      };
    }

    return { exists: false, verified: false };
  } catch (error) {
    console.error('Venue API error:', error);
    return { exists: false, verified: false, error: 'API unavailable' };
  }
}
```

---

## Environment Variables

**File**: `oracle/.env.local` (Development)

```env
# Oracle Service Configuration
ORACLE_PRIVATE_KEY=REDACTED

# External API Keys
TAX_API_URL=https://api.pajak.go.id/v1
TAX_API_KEY=your_tax_api_key_here

# Optional: Venue/Artist Verification
TICKETMASTER_API_KEY=your_ticketmaster_key
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_secret
```

**Security Checklist**:
- ✅ Add `oracle/.env.local` to `.gitignore`
- ✅ Use different keys for dev/staging/production
- ✅ Rotate keys periodically
- ✅ Use environment variable managers (Vercel, AWS Secrets Manager, etc.)

---

## Oracle Key Generation

### How to Generate Oracle Wallet

**File**: `oracle/scripts/generateOracleWallet.ts`

```typescript
// oracle/scripts/generateOracleWallet.ts
import { ethers } from 'ethers';

const wallet = ethers.Wallet.createRandom();

console.log('Oracle Wallet Generated:');
console.log('Address:', wallet.address);
console.log('Private Key:', wallet.privateKey);
console.log('\n⚠️  KEEP PRIVATE KEY SECRET!');
console.log('Add to oracle/.env.local:');
console.log(`ORACLE_PRIVATE_KEY=${wallet.privateKey}`);
```

**Run once**:
```bash
cd oracle
npx tsx scripts/generateOracleWallet.ts
```

**Output**:
```
Oracle Wallet Generated:
Address: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
Private Key: 0x1234...abcd

⚠️  KEEP PRIVATE KEY SECRET!
Add to .env.local:
ORACLE_PRIVATE_KEY=0x1234...abcd
```

**Important**:
1. Copy the **address** → use when deploying smart contracts
2. Copy the **private key** → add to `.env.local`
3. **Delete** the script output (or run in private terminal)
4. **Never** commit private key to git

---

## Error Handling & Resilience

### Retry Logic

**File**: `oracle/src/lib/oracle/retry.ts`

```typescript
export async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delayMs = 1000
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt < maxRetries - 1) {
        const backoffDelay = delayMs * Math.pow(2, attempt);
        console.warn(`Retry attempt ${attempt + 1}/${maxRetries} after ${backoffDelay}ms`);
        await new Promise(resolve => setTimeout(resolve, backoffDelay));
      }
    }
  }

  throw lastError!;
}
```

**Usage**:
```typescript
const taxRate = await fetchWithRetry(
  () => fetchTaxRate(region),
  3,  // Max 3 retries
  1000 // Start with 1s delay
);
```

---

### Fallback Strategy

```typescript
export async function fetchTaxRateWithFallback(region: string): Promise<number> {
  // 1. Try cache first (fastest)
  const cached = getCachedTaxRate(region);
  if (cached !== null) return cached;

  // 2. Try primary API
  try {
    return await fetchWithRetry(() => fetchTaxRateFromAPI(region), 2);
  } catch (error) {
    console.warn('Primary API failed:', error);
  }

  // 3. Try secondary API (if available)
  try {
    return await fetchTaxRateFromBackupAPI(region);
  } catch (error) {
    console.warn('Backup API failed:', error);
  }

  // 4. Use hardcoded fallback
  console.warn('All APIs failed, using hardcoded fallback');
  return FALLBACK_TAX_RATES[region] || FALLBACK_TAX_RATES.Default;
}
```

---

## Testing

### Unit Tests

**File**: `oracle/__tests__/signer.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { signTaxData, getOracleAddress } from '../signer';
import { ethers } from 'ethers';

describe('Oracle Signer', () => {
  it('should sign tax data correctly', async () => {
    const payload = {
      taxRate: 10,
      region: 'DKI_Jakarta',
      timestamp: 1704067200
    };

    const signature = await signTaxData(payload);
    
    expect(signature).toMatch(/^0x[0-9a-f]{130}$/i);
  });

  it('should generate consistent signatures', async () => {
    const payload = {
      taxRate: 10,
      region: 'DKI_Jakarta',
      timestamp: 1704067200
    };

    const sig1 = await signTaxData(payload);
    const sig2 = await signTaxData(payload);
    
    expect(sig1).toBe(sig2);
  });

  it('should produce different signatures for different data', async () => {
    const payload1 = { taxRate: 10, region: 'DKI_Jakarta', timestamp: 1704067200 };
    const payload2 = { taxRate: 7.5, region: 'Bali', timestamp: 1704067200 };

    const sig1 = await signTaxData(payload1);
    const sig2 = await signTaxData(payload2);
    
    expect(sig1).not.toBe(sig2);
  });

  it('should return valid ethereum address', () => {
    const address = getOracleAddress();
    expect(ethers.isAddress(address)).toBe(true);
  });
});
```

---

### Integration Tests

**File**: `oracle/__tests__/api/tax-rate.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { GET } from '../route';
import { NextRequest } from 'next/server';

describe('Tax Rate API Endpoint', () => {
  it('should return tax rate with signature', async () => {
    const request = new NextRequest('http://localhost:3000/api/oracle/tax-rate?region=DKI_Jakarta');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.taxRate).toBeDefined();
    expect(data.region).toBe('DKI_Jakarta');
    expect(data.timestamp).toBeDefined();
    expect(data.signature).toMatch(/^0x/);
  });

  it('should reject invalid region', async () => {
    const request = new NextRequest('http://localhost:3000/api/oracle/tax-rate?region=INVALID');
    const response = await GET(request);

    expect(response.status).toBe(400);
  });

  it('should reject missing region parameter', async () => {
    const request = new NextRequest('http://localhost:3000/api/oracle/tax-rate');
    const response = await GET(request);

    expect(response.status).toBe(400);
  });
});
```

---

## Frontend Integration

### How Frontend Uses Oracle

```typescript
// frontend/lib/oracle.ts
export async function fetchTaxRate(region: string) {
  const response = await fetch(`/api/oracle/tax-rate?region=${region}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch tax rate');
  }
  
  return await response.json();
}

// frontend/components/CreateEventForm.tsx
const handleCreateEvent = async (formData) => {
  // 1. Get signed tax data from oracle
  const oracleData = await fetchTaxRate(formData.region);
  
  // 2. Call smart contract with oracle data
  const tx = await eventManagement.createEvent(
    formData.venueHash,
    formData.eventDate,
    formData.tiers,
    {
      taxRate: oracleData.taxRate,
      region: oracleData.region,
      timestamp: oracleData.timestamp,
      signature: oracleData.signature
    }
  );
  
  await tx.wait();
};
```

---

## Security Considerations

### 1. Rate Limiting

**File**: `oracle/src/middleware.ts`

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const requestCounts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 100; // requests
const WINDOW_MS = 60000; // 1 minute

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/oracle')) {
    const ip = request.ip || 'unknown';
    const now = Date.now();
    
    let record = requestCounts.get(ip);
    
    if (!record || now > record.resetAt) {
      record = { count: 0, resetAt: now + WINDOW_MS };
      requestCounts.set(ip, record);
    }
    
    record.count++;
    
    if (record.count > RATE_LIMIT) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }
  }
  
  return NextResponse.next();
}
```

### 2. API Key Validation

```typescript
export function validateAPIKey(request: NextRequest): boolean {
  const apiKey = request.headers.get('x-api-key');
  const validKeys = process.env.ALLOWED_API_KEYS?.split(',') || [];
  
  return validKeys.includes(apiKey || '');
}
```

### 3. CORS Configuration

```typescript
export async function GET(request: NextRequest) {
  // ... your logic ...
  
  return NextResponse.json(data, {
    headers: {
      'Access-Control-Allow-Origin': process.env.FRONTEND_URL || 'http://localhost:3000',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}
```

---

## Deployment

### Environment Setup (Production)

**Vercel**:
```bash
vercel env add ORACLE_PRIVATE_KEY production
vercel env add TAX_API_KEY production
vercel env add TICKETMASTER_API_KEY production
```

**Railway**:
```bash
railway variables set ORACLE_PRIVATE_KEY=0x...
railway variables set TAX_API_KEY=your_key
```

---

## Monitoring & Logging

### Structured Logging

```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV === 'development' 
    ? { target: 'pino-pretty' } 
    : undefined
});

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const region = request.nextUrl.searchParams.get('region');

  logger.info({ region }, 'Tax rate request received');

  try {
    const taxRate = await fetchTaxRate(region!);
    
    logger.info({
      region,
      taxRate,
      duration: Date.now() - startTime
    }, 'Tax rate fetched successfully');

    // ... return response
  } catch (error) {
    logger.error({
      region,
      error: error instanceof Error ? error.message : 'Unknown error',
      duration: Date.now() - startTime
    }, 'Tax rate fetch failed');

    // ... return error response
  }
}
```

---

## Code Quality Standards

### Clean Code Principles

**1. Minimal Comments**
```typescript
// ❌ BAD
async function fetchTaxRate(region: string): Promise<number> {
  // First, check if we have cached data
  const cached = getCachedTaxRate(region);
  
  // If cached data exists, return it
  if (cached !== null) {
    return cached;
  }
  
  // Otherwise, fetch from API
  // ...
}

// ✅ GOOD
async function fetchTaxRate(region: string): Promise<number> {
  const cached = getCachedTaxRate(region);
  if (cached !== null) return cached;
  
  return await fetchFromAPI(region);
}
```

**2. Clear Function Names**
- `signTaxData()` ✅ not `sign()`
- `fetchWithRetry()` ✅ not `fetch2()`
- `validateRegion()` ✅ not `check()`

**3. Single Responsibility**
- One function does ONE thing
- Extract complex logic into helpers
- Don't mix validation + fetching + signing in one function

**4. Error Handling**
```typescript
// ✅ GOOD
try {
  const data = await externalAPI.fetch();
  return processData(data);
} catch (error) {
  logger.error('API fetch failed', { error });
  return fallbackData();
}
```

---

## Success Criteria

Your oracle service implementation is complete when:

✅ `/api/oracle/tax-rate` endpoint works and returns signed data
✅ Signature can be verified by smart contract
✅ Caching reduces external API calls
✅ Fallback mechanism handles API failures gracefully
✅ Rate limiting prevents abuse
✅ Environment variables properly configured
✅ Clean code (minimal comments, self-documenting)
✅ Comprehensive error handling
✅ Unit tests pass
✅ Integration tests pass

---

## Expected Deliverables

### Oracle Service Implementation

All oracle service code should be implemented in the `oracle/` directory with the following structure:

```
oracle/
├── src/
│   ├── app/
│   │   └── api/
│   │       └── oracle/
│   │           ├── tax-rate/
│   │           │   └── route.ts           (Main endpoint)
│   │           ├── verify-venue/
│   │           │   └── route.ts           (Venue verification)
│   │           └── verify-artist/
│   │               └── route.ts           (Artist verification)
│   └── lib/
│       ├── oracle/
│       │   ├── signer.ts                  (Cryptographic signing)
│       │   ├── taxRateProvider.ts         (Tax data fetching)
│       │   ├── venueProvider.ts           (Venue verification)
│       │   ├── cache.ts                   (Caching layer)
│       │   └── retry.ts                   (Retry logic)
│       └── utils/
│           └── validation.ts              (Input validation)
├── scripts/
│   └── generateOracleWallet.ts            (Oracle key generation)
├── __tests__/
│   ├── signer.test.ts                     (Unit tests)
│   ├── taxRateProvider.test.ts            (Unit tests)
│   └── api/
│       └── tax-rate.test.ts               (Integration tests)
├── .env.local                             (Environment variables - not committed)
├── .env.example                           (Environment template)
├── next.config.js                         (Next.js configuration)
├── package.json                           (Dependencies)
├── tsconfig.json                          (TypeScript config)
└── README.md                              (Setup instructions)
```

### Deliverable Checklist

1. ✅ `oracle/src/app/api/oracle/tax-rate/route.ts` (main endpoint)
2. ✅ `oracle/src/lib/oracle/signer.ts` (cryptographic signing)
3. ✅ `oracle/src/lib/oracle/taxRateProvider.ts` (data fetching)
4. ✅ `oracle/src/lib/oracle/cache.ts` (caching layer)
5. ✅ `oracle/src/lib/utils/validation.ts` (input validation)
6. ✅ `oracle/src/lib/oracle/retry.ts` (retry logic)
7. ✅ `oracle/.env.example` (environment template)
8. ✅ `oracle/__tests__/**/*.test.ts` (tests for all modules)
9. ✅ `oracle/README.md` (setup instructions)

---

## Common Pitfalls to Avoid

❌ **Don't** commit `ORACLE_PRIVATE_KEY` to git
❌ **Don't** use same signing logic in frontend (must be server-only)
❌ **Don't** skip signature verification in smart contract
❌ **Don't** ignore API errors (always have fallbacks)
❌ **Don't** cache data forever (use expiration)
❌ **Don't** allow arbitrary regions (validate input)
❌ **Don't** over-comment obvious code

---

## Additional Resources

- **ethers.js Signing**: https://docs.ethers.org/v6/api/wallet/#Wallet-signMessage
- **Next.js API Routes**: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- **Cryptographic Signatures**: https://en.wikipedia.org/wiki/Digital_signature
- **Oracle Pattern**: https://ethereum.org/en/developers/docs/oracles/

---

**Good luck! Build a robust, secure oracle service that bridges the blockchain to the real world! 🌉**
