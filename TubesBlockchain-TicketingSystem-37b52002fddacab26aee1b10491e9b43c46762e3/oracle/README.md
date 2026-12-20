# Oracle Service

**Hono-based oracle service** for the decentralized ticketing system. This service bridges blockchain smart contracts with real-world data by fetching and cryptographically signing external data.

## Overview

The oracle service provides:
- ✅ **Tax rate verification** with Indonesian Tax Authority API integration
- ✅ **Venue verification** using Ticketmaster and Google Places APIs
- ✅ **Artist verification** using Spotify API
- ✅ **Cryptographic signing** (ECDSA) for on-chain verification
- ✅ **Caching layer** to reduce API calls
- ✅ **Retry logic** for resilience
- ✅ **Fallback mechanisms** for high availability

## Architecture

```
External APIs → Oracle Service → Signs Data → Frontend → Smart Contract
(Real World)    (Trusted Bridge)              (User)      (Blockchain)
```

The smart contract verifies the oracle's signature to ensure data authenticity.

## Quick Start

### 1. Install Dependencies

```bash
cd oracle
npm install
```

### 2. Generate Oracle Wallet

```bash
npm run generate-wallet
```

**Save the output!** You'll need:
- **Private Key** → Add to `.env.local`
- **Address** → Use when deploying smart contracts

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your keys:

```env
ORACLE_PRIVATE_KEY=0xYourPrivateKeyFromStep2
TAX_API_KEY=your_tax_api_key
TICKETMASTER_API_KEY=your_ticketmaster_key
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_secret
```

### 4. Start the Service

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

The service runs on `http://localhost:3001`

## API Endpoints

### 1. Tax Rate (Primary Endpoint)

**GET** `/api/oracle/tax-rate?region=DKI_Jakarta`

**Response:**
```json
{
  "success": true,
  "data": {
    "taxRate": 10,
    "region": "DKI_Jakarta",
    "timestamp": 1704067200,
    "signature": "0x1234abcd..."
  }
}
```

**Supported Regions:**
- `DKI_Jakarta` (10%)
- `Jawa_Barat` (7.5%)
- `Jawa_Tengah` (7.5%)
- `Jawa_Timur` (7.5%)
- `Bali` (8%)
- `Sumatera_Utara`, `Sumatera_Barat`, `Sumatera_Selatan` (7%)
- `Kalimantan_Timur`, `Kalimantan_Barat` (6.5%)
- `Sulawesi_Selatan`, `Sulawesi_Utara` (7%)
- `Papua` (5%)
- `Aceh` (6%)
- `Riau` (7%)

**Get available regions:**
```bash
GET /api/oracle/tax-rate/regions
```

### 2. Verify Venue

**POST** `/api/oracle/verify-venue`

**Request:**
```json
{
  "venueName": "Gelora Bung Karno Stadium",
  "location": "Jakarta"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "exists": true,
    "verified": true,
    "venueId": "GBK-001",
    "capacity": 88000,
    "source": "ticketmaster"
  }
}
```

### 3. Verify Artist

**POST** `/api/oracle/verify-artist`

**Request:**
```json
{
  "artistName": "BLACKPINK"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "verified": true,
    "artistId": "spotify:artist:41MozSoPIsD1dJM0CLPjZF",
    "followers": 8500000,
    "genres": ["k-pop", "pop"],
    "popularity": 92,
    "source": "spotify"
  }
}
```

### 4. Health Check

**GET** `/health`

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-01T12:00:00.000Z",
  "uptime": 3600,
  "oracleAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
}
```

### 5. Cache Statistics

**GET** `/stats`

**Response:**
```json
{
  "cache": {
    "keys": 15,
    "hits": 245,
    "misses": 32,
    "hitRate": 0.88
  },
  "uptime": 3600
}
```

## Integration with Smart Contracts

### 1. Deploy Smart Contracts with Oracle Address

When deploying your smart contracts:

```bash
# In smart-contract directory
export ORACLE_SIGNER_ADDRESS=0xYourOracleAddressFromGenerateWallet
npm run deploy:local
```

Or programmatically:

```typescript
const priceOracle = await deploy("PriceOracle", [
  "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb" // Oracle address
]);
```

### 2. Frontend Usage

```typescript
// Fetch signed tax data
const response = await fetch('http://localhost:3001/api/oracle/tax-rate?region=DKI_Jakarta');
const { data } = await response.json();

// Use in smart contract transaction
await eventManagement.createEvent(
  venueHash,
  eventDate,
  tiers,
  {
    taxRate: data.taxRate,
    region: data.region,
    timestamp: data.timestamp,
    signature: data.signature
  }
);
```

### 3. Signature Verification

The smart contract (`PriceOracle.sol`) verifies signatures:

```solidity
function verifyTaxData(
    uint256 taxRate,
    string memory region,
    uint256 timestamp,
    bytes memory signature
) public view returns (bool) {
    // Recreate the message hash
    bytes32 messageHash = keccak256(abi.encodePacked(taxRate, region, timestamp));
    bytes32 ethSignedMessageHash = keccak256(
        abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash)
    );

    // Recover signer from signature
    address recoveredSigner = ecrecover(ethSignedMessageHash, v, r, s);

    // Verify signer matches trusted oracle
    return recoveredSigner == oracleSigner;
}
```

## Testing

**Run all tests:**
```bash
npm test
```

**With coverage:**
```bash
npm run test:coverage
```

## API Keys Setup

### Indonesian Tax API

1. Visit https://api.pajak.go.id/
2. Register for an account
3. Create an API key
4. Add to `.env.local`: `TAX_API_KEY=your_key`

### Ticketmaster API

1. Visit https://developer.ticketmaster.com/
2. Create an account
3. Get API key from dashboard
4. Add to `.env.local`: `TICKETMASTER_API_KEY=your_key`

### Spotify API

1. Visit https://developer.spotify.com/dashboard
2. Create an app
3. Copy Client ID and Client Secret
4. Add to `.env.local`:
   ```
   SPOTIFY_CLIENT_ID=your_client_id
   SPOTIFY_CLIENT_SECRET=your_client_secret
   ```

### Google Places API (Optional)

1. Visit https://console.cloud.google.com/
2. Enable Places API
3. Create API key
4. Add to `.env.local`: `GOOGLE_PLACES_API_KEY=your_key`

## Security Considerations

### Private Key Security

⚠️ **CRITICAL**: Never expose your oracle private key!

- ✅ Store in `.env.local` (not committed to git)
- ✅ Use environment variable managers in production (Vercel, Railway, AWS Secrets Manager)
- ✅ Rotate keys periodically
- ✅ Use different keys for dev/staging/production
- ❌ Never commit `.env.local` to git
- ❌ Never log the private key
- ❌ Never send private key to frontend

### Rate Limiting

The service uses caching to reduce API calls and prevent abuse:
- Tax rates: 1 hour cache
- Venue data: 2 hours cache
- Artist data: 2 hours cache

For production, add rate limiting middleware:

```typescript
import { rateLimiter } from 'hono-rate-limiter';

app.use(
  '/api/*',
  rateLimiter({
    windowMs: 60 * 1000, // 1 minute
    limit: 100, // 100 requests per minute
  })
);
```

## Deployment

### Vercel

```bash
vercel
```

Set environment variables:
```bash
vercel env add ORACLE_PRIVATE_KEY production
vercel env add TAX_API_KEY production
```

### Railway

```bash
railway up
```

Set environment variables in Railway dashboard.

### Docker

```bash
docker build -t oracle-service .
docker run -p 3001:3001 --env-file .env.local oracle-service
```

## Troubleshooting

### Issue: "ORACLE_PRIVATE_KEY not set"

**Solution**: Copy `.env.example` to `.env.local` and add your private key

### Issue: "Tax API failed, using fallback"

**Solution**: Check `TAX_API_KEY` is correct, or fallback data will be used automatically

### Issue: "Signature verification failed in smart contract"

**Solution**: Ensure oracle address in smart contract matches `GET /health` endpoint

### Issue: "Cannot connect to oracle service"

**Solution**: Check oracle is running on correct port (`npm run dev`)

## Architecture Details

### Data Flow

1. **Frontend** requests tax data from oracle
2. **Oracle** fetches from Indonesian Tax API (or cache)
3. **Oracle** signs data with private key (ECDSA)
4. **Frontend** sends signed data to smart contract
5. **Smart Contract** verifies signature using `ecrecover`
6. **Smart Contract** accepts or rejects based on verification

### Caching Strategy

- **L1 Cache**: In-memory (NodeCache) - fast, volatile
- **Fallback**: Hardcoded values - always available

### Retry Strategy

- **Max retries**: 3
- **Backoff**: Exponential (1s, 2s, 4s)
- **Timeout**: 5 seconds per request

## Scripts

```bash
npm run dev              # Start development server with hot reload
npm run build            # Build for production
npm start                # Start production server
npm test                 # Run tests
npm run test:coverage    # Run tests with coverage
npm run generate-wallet  # Generate new oracle wallet
npm run lint             # Lint code
npm run format           # Format code with Prettier
```

## Project Structure

```
oracle/
├── src/
│   ├── index.ts                    # Main Hono server
│   ├── routes/
│   │   ├── taxRate.ts              # Tax rate endpoint
│   │   ├── verifyVenue.ts          # Venue verification endpoint
│   │   └── verifyArtist.ts         # Artist verification endpoint
│   └── lib/
│       ├── oracle/
│       │   ├── signer.ts           # Cryptographic signing
│       │   ├── taxRateProvider.ts  # Tax data fetching
│       │   ├── venueProvider.ts    # Venue verification
│       │   ├── artistProvider.ts   # Artist verification
│       │   ├── cache.ts            # Caching layer
│       │   └── retry.ts            # Retry logic
│       └── utils/
│           └── validation.ts       # Input validation
├── scripts/
│   └── generateOracleWallet.ts     # Wallet generation
├── __tests__/                      # Tests
├── .env.example                    # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## License

MIT

## Support

For issues or questions:
1. Check this README
2. Check main project documentation
3. Open an issue on GitHub

---

**Built with Hono** 🔥 - Fast, lightweight, and edge-ready!
