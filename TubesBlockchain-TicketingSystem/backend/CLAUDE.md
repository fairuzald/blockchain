# Decentralized Ticketing System - Backend API Implementation

## Project Overview

You are building the **Backend API** for a blockchain-based event ticketing platform. The backend serves as the **database of record** for off-chain data and provides REST APIs for the frontend to interact with.

## Architecture Pattern

### **Frontend calls Smart Contracts, Backend manages off-chain data**

```
┌─────────────┐
│  Frontend   │
│  (Next.js)  │
└──────┬──────┘
       │
       ├──────────────────┐
       │                  │
       ▼                  ▼
┌─────────────┐    ┌─────────────┐
│   Smart     │    │   Backend   │
│  Contract   │    │   (Hono)    │
│(Blockchain) │    │ (PostgreSQL)│
└─────────────┘    └──────┬──────┘
                          │
                          ▼
                   ┌─────────────┐
                   │  Blockchain │
                   │   Listener  │
                   │  (Indexer)  │
                   └─────────────┘
```

**Key Principles**:

1. Frontend calls smart contracts (user signs with wallet)
2. Backend creates/updates database records
3. Backend never holds user private keys
4. Blockchain listener keeps DB in sync

---

## 🎫 NFT Tickets & QR Codes Explained

### **Important: QR Codes are NOT the ticket—they are pointers to NFTs**

```
┌─────────────────────────────────────┐
│     NFT Ticket (ERC-721)            │
│  Token ID: 123                      │
│  Owner: 0x456... (on blockchain)    │
│  Seat: A23                          │
│  Used: false                        │
└─────────────────────────────────────┘
              ▲
              │ References
              │
┌─────────────────────────────────────┐
│        QR Code (Just Data)          │
│  {"tokenId": 123,                   │
│   "contractAddress": "0x789..."}    │
└─────────────────────────────────────┘
```

### **Venue Entry Flow**

```
User arrives → Shows QR code
   ↓
Venue scans → Gets tokenId from QR
   ↓
Verification device reads blockchain:
   - ownerOf(tokenId) → Returns current owner
   - getTicketDetails(tokenId) → Returns {isUsed, seat, eventId}
   ↓
Verify ownership:
   - User connects wallet
   - Check: wallet address == ownerOf(tokenId)
   - Check: isUsed == false
   ↓
If valid → Call blockchain: markAsUsed(tokenId)
   ↓
User admitted ✅
```

**Security**: Even if someone screenshots the QR code, they can't use it because:

1. QR only contains tokenId (public info)
2. Ownership verified on blockchain via `ownerOf(tokenId)`
3. Only the actual NFT owner can sign the transaction to mark ticket as used

---

## Your Task

Implement the **Backend API** endpoints for:

1. Event Management (CRUD with blockchain sync)
2. Tier Management (CRUD)
3. Ticket Operations (confirmation, verification)
4. Transaction Tracking
5. Blockchain Event Listener (background service)
6. IPFS Upload Service
7. QR Code Generation

---

## Tech Stack

### Core Dependencies

- **Runtime**: Bun
- **Framework**: Hono (fast web framework)
- **Database**: PostgreSQL with Drizzle ORM
- **Blockchain**: ethers.js v6
- **Validation**: Zod
- **API Docs**: OpenAPI (Swagger)
- **Auth**: JWT (jose library)

### Package.json Reference

```json
{
  "dependencies": {
    "@hono/swagger-ui": "^0.5.0",
    "@hono/zod-openapi": "^0.18.4",
    "drizzle-orm": "^0.39.0",
    "ethers": "^6.13.4",
    "hono": "^4.6.14",
    "hono-rate-limiter": "^0.5.3",
    "jose": "^5.9.6",
    "nanoid": "^5.0.9",
    "pg": "^8.13.1",
    "zod": "^3.24.0"
  }
}
```

---

## Project Structure

**Note**: All backend code should be placed in the `backend/` directory at the root of the project.

```
TUBESBLOCKCHAIN/
├── backend/                       ← YOU WORK HERE
│   ├── src/
│   │   ├── index.ts               (Main entry point)
│   │   ├── app.ts                 (Hono app setup)
│   │   ├── db/
│   │   │   ├── index.ts           (Database connection)
│   │   │   ├── schema.ts          (Drizzle schema)
│   │   │   └── migrations/        (SQL migrations)
│   │   ├── routes/
│   │   │   ├── events.ts          (Event endpoints)
│   │   │   ├── tiers.ts           (Tier endpoints)
│   │   │   ├── tickets.ts         (Ticket endpoints)
│   │   │   ├── transactions.ts    (Transaction endpoints)
│   │   │   ├── upload.ts          (IPFS upload)
│   │   │   └── auth.ts            (Authentication)
│   │   ├── services/
│   │   │   ├── blockchain.ts      (Blockchain interactions)
│   │   │   ├── listener.ts        (Event listener)
│   │   │   ├── ipfs.ts            (IPFS service)
│   │   │   └── qrcode.ts          (QR generation)
│   │   ├── middleware/
│   │   │   ├── auth.ts            (JWT verification)
│   │   │   ├── ratelimit.ts       (Rate limiting)
│   │   │   └── validator.ts       (Request validation)
│   │   ├── types/
│   │   │   └── index.ts           (TypeScript types)
│   │   └── utils/
│   │       ├── logger.ts          (Logging utility)
│   │       └── errors.ts          (Error handling)
│   ├── drizzle.config.ts          (Drizzle configuration)
│   ├── .env                       (Environment variables)
│   ├── .env.example               (Environment template)
│   ├── package.json
│   └── tsconfig.json
├── smart-contract/                (Handled separately)
├── oracle/                        (Handled separately)
└── frontend/                      (Handled separately)
```

---

## Database Schema Reference

You are provided with a PostgreSQL database schema. Key tables:

### Core Tables

- `users` - User accounts (wallet_address, role, email)
- `events` - Event records (name, venue, organizer_id, blockchain_event_id)
- `ticket_tiers` - Ticket tiers (tier_name, price, max_capacity, requires_seat)
- `tickets` - NFT tickets (token_id, owner_id, seat_number, qr_code_url)
- `transactions` - Blockchain transactions (tx_hash, type, status, amount)
- `venue_entries` - Entry logs (token_id, status, scanned_by)
- `oracle_logs` - Oracle request logs

### Important Fields

- `events.blockchain_event_id` - Maps to smart contract eventId
- `events.status` - ENUM: DRAFT, ACTIVE, SOLD_OUT, CANCELLED, COMPLETED
- `tickets.token_id` - Maps to NFT tokenId on blockchain
- `tickets.status` - ENUM: VALID, USED, EXPIRED, CANCELLED
- `transactions.status` - ENUM: PENDING, COMPLETED, FAILED, CANCELLED

---

## API Endpoints to Implement

### 1. Event Management

#### **POST /api/events**

Create event draft (before blockchain deployment)

**Request**:

```typescript
{
  "name": "BLACKPINK World Tour Jakarta",
  "description": "...",
  "venue": "Gelora Bung Karno Stadium",
  "city": "Jakarta",
  "address": "Jl. Asia Afrika, Senayan",
  "categoryId": "cat_music",
  "eventStartDateTime": "2025-06-15T19:00:00Z",
  "eventEndDateTime": "2025-06-15T23:00:00Z",
  "tiers": [
    {
      "tierName": "VIP Seated",
      "description": "Front row seats",
      "price": "2000000000000000000", // 2 ETH in wei
      "maxCapacity": 50,
      "requiresSeat": true
    },
    {
      "tierName": "Festival Standing",
      "price": "500000000000000000", // 0.5 ETH
      "maxCapacity": 500,
      "requiresSeat": false
    }
  ]
}
```

**Response**:

```typescript
{
  "eventId": "evt_abc123",
  "status": "DRAFT",
  "tiers": [
    { "tierId": "tier_xyz", "tierName": "VIP Seated" }
  ]
}
```

**Logic**:

1. Validate request body
2. Check user is ORGANIZER role
3. Create event record with status: DRAFT
4. Create tier records for the event
5. Return event ID and tier IDs

---

#### **PUT /api/events/:eventId/confirm-blockchain**

Confirm event creation on blockchain

**Request**:

```typescript
{
  "blockchainEventId": 42,
  "txHash": "0xabcdef123456...",
  "ipfsMetadataHash": "QmXyz..."
}
```

**Response**:

```typescript
{
  "success": true,
  "eventId": "evt_abc123",
  "blockchainEventId": 42,
  "status": "ACTIVE"
}
```

**Logic**:

1. Verify transaction exists on blockchain
2. Extract event data from blockchain
3. Update event record:
   - Set `blockchain_event_id`
   - Set `tx_hash`
   - Set `ipfs_metadata_hash`
   - Change status to ACTIVE
4. Update organizer analytics (total_events++)
5. Create event_analytics record

---

#### **GET /api/events/:eventId**

Get event details (cached from DB)

**Response**:

```typescript
{
  "id": "evt_abc123",
  "blockchainEventId": 42,
  "name": "BLACKPINK World Tour Jakarta",
  "description": "...",
  "venue": "GBK Stadium",
  "city": "Jakarta",
  "status": "ACTIVE",
  "eventStartDateTime": "2025-06-15T19:00:00Z",
  "organizer": {
    "id": "usr_org1",
    "displayName": "Live Nation Indonesia",
    "walletAddress": "0x123..."
  },
  "tiers": [
    {
      "id": "tier_xyz",
      "tierName": "VIP Seated",
      "price": "2000000000000000000",
      "maxCapacity": 50,
      "sold": 23,
      "available": 27,
      "requiresSeat": true
    }
  ],
  "images": [
    { "url": "https://ipfs.io/ipfs/Qm...", "displayOrder": 0 }
  ],
  "analytics": {
    "ticketsSold": 123,
    "ticketsAvailable": 377,
    "totalRevenue": "150000000000000000000"
  }
}
```

**Logic**:

1. Query event from DB (with joins: organizer, tiers, images)
2. Query event_analytics for stats
3. Query tier_analytics for per-tier sold counts
4. Format and return response

---

#### **GET /api/events**

List events (with filters, pagination)

**Query Params**:

```
?status=ACTIVE
&city=Jakarta
&categoryId=cat_music
&organizerId=usr_org1
&isFeatured=true
&page=1
&limit=20
&sortBy=eventStartDateTime
&sortOrder=asc
```

**Response**:

```typescript
{
  "events": [ /* array of events */ ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "totalPages": 8
  }
}
```

**Logic**:

1. Build dynamic SQL query with filters
2. Apply pagination (LIMIT, OFFSET)
3. Apply sorting
4. Include aggregated data (tickets_sold, etc.)
5. Return paginated results

---

#### **PATCH /api/events/:eventId**

Update event (only if status is DRAFT)

**Request**:

```typescript
{
  "name": "Updated Event Name",
  "description": "Updated description",
  "eventStartDateTime": "2025-06-16T19:00:00Z"
}
```

**Logic**:

1. Check event status is DRAFT (cannot update ACTIVE events)
2. Validate organizer owns the event
3. Update allowed fields
4. Return updated event

---

#### **DELETE /api/events/:eventId**

Cancel event

**Logic**:

1. Check organizer owns the event
2. Check event hasn't started yet
3. Update status to CANCELLED
4. (Frontend will handle blockchain cancelEvent call)
5. Update analytics

---

### 2. Tier Management

#### **POST /api/events/:eventId/tiers**

Add tier to draft event

**Request**:

```typescript
{
  "tierName": "Early Bird VIP",
  "description": "Limited early bird pricing",
  "price": "1500000000000000000",
  "maxCapacity": 20,
  "requiresSeat": true,
  "saleStartDate": "2025-05-01T00:00:00Z",
  "saleEndDate": "2025-05-15T23:59:59Z"
}
```

**Logic**:

1. Check event status is DRAFT
2. Validate organizer owns event
3. Create tier record
4. Return tier details

---

#### **GET /api/events/:eventId/tiers**

List tiers for event (with sold counts)

**Response**:

```typescript
{
  "tiers": [
    {
      "id": "tier_xyz",
      "tierName": "VIP Seated",
      "price": "2000000000000000000",
      "maxCapacity": 50,
      "sold": 23,
      "available": 27,
      "requiresSeat": true,
      "isActive": true
    }
  ]
}
```

**Logic**:

1. Query tiers for event
2. Join with tier_analytics for sold counts
3. Calculate available = maxCapacity - sold
4. Return tier list

---

#### **PATCH /api/tiers/:tierId**

Update tier (only if event is DRAFT)

**Logic**:

1. Check event status is DRAFT
2. Validate organizer owns event
3. Update tier fields
4. Return updated tier

---

#### **DELETE /api/tiers/:tierId**

Delete tier (only if no tickets sold)

**Logic**:

1. Check event status is DRAFT
2. Check tier has 0 sold tickets
3. Delete tier record

---

### 3. Ticket Operations

#### **POST /api/tickets/confirm-purchase**

Confirm ticket purchase after blockchain mint

**Request**:

```typescript
{
  "txHash": "0xdef456...",
  "eventId": "evt_abc123",
  "tierId": "tier_xyz",
  "tickets": [
    {
      "tokenId": 123,
      "seat": "A23",
      "seatRow": "A",
      "seatSection": "VIP"
    },
    {
      "tokenId": 124,
      "seat": "A24",
      "seatRow": "A",
      "seatSection": "VIP"
    }
  ]
}
```

**Response**:

```typescript
{
  "success": true,
  "tickets": [
    {
      "id": "tkt_123",
      "tokenId": 123,
      "qrCodeUrl": "https://ipfs.io/ipfs/QmQR123...",
      "metadataUri": "https://ipfs.io/ipfs/QmMeta123..."
    }
  ]
}
```

**Logic**:

1. Verify transaction on blockchain
2. Extract buyer address from transaction
3. Find user by wallet_address (or create if new)
4. For each ticket:
   - Create ticket record in DB
   - Generate QR code containing `{tokenId, contractAddress}`
   - Upload QR code to IPFS
   - Create NFT metadata JSON
   - Upload metadata to IPFS
   - Store qr_code_url and metadata_uri in DB
5. Create transaction record (type: PURCHASE, status: COMPLETED)
6. Update tier_analytics (tickets_sold++, revenue_generated+=price)
7. Update event_analytics (tickets_sold++, total_revenue+=amount)
8. Update user_analytics (total_tickets_purchased++, total_spent+=amount)
9. Return ticket details with QR codes

---

#### **GET /api/tickets/:tokenId**

Get ticket details

**Response**:

```typescript
{
  "id": "tkt_123",
  "tokenId": 123,
  "event": {
    "id": "evt_abc123",
    "name": "BLACKPINK Concert",
    "venue": "GBK Stadium",
    "eventStartDateTime": "2025-06-15T19:00:00Z"
  },
  "tier": {
    "tierName": "VIP Seated"
  },
  "owner": {
    "id": "usr_buyer1",
    "walletAddress": "0x456...",
    "displayName": "John Doe"
  },
  "purchasePrice": "2200000000000000000",
  "seat": "A23",
  "seatRow": "A",
  "seatSection": "VIP",
  "qrCodeUrl": "https://ipfs.io/ipfs/QmQR123...",
  "metadataUri": "https://ipfs.io/ipfs/QmMeta123...",
  "status": "VALID",
  "isUsed": false,
  "usedAt": null
}
```

**Logic**:

1. Query ticket from DB
2. Join with event, tier, owner
3. Return ticket details

---

#### **GET /api/users/:userId/tickets**

Get all tickets owned by user

**Query Params**:

```
?status=VALID
&upcoming=true
&page=1
&limit=20
```

**Response**:

```typescript
{
  "tickets": [
    {
      "tokenId": 123,
      "event": { /* event details */ },
      "tier": { /* tier details */ },
      "seat": "A23",
      "qrCodeUrl": "...",
      "status": "VALID"
    }
  ],
  "pagination": { /* ... */ }
}
```

**Logic**:

1. Query tickets by owner_id
2. Filter by status, upcoming events
3. Join with event, tier
4. Apply pagination
5. Return tickets

---

#### **POST /api/tickets/:tokenId/verify**

Verify ticket at venue (blockchain verification with ownership proof)

**Request**:

```typescript
{
  "eventId": "evt_abc123",
  "walletAddress": "0x456..."
}
```

**Response**:

```typescript
{
  "valid": true,
  "tokenId": 123,
  "owner": "0x456...",
  "seat": "A23",
  "tier": "VIP Seated",
  "isUsed": false,
  "ownershipVerified": true,
  "message": "Ticket is valid"
}
```

**OR**:

```typescript
{
  "valid": false,
  "reason": "OWNERSHIP_MISMATCH",
  "message": "Wallet does not own this ticket"
}
```

**Logic**:

1. Call smart contract: `ownerOf(tokenId)` → get actual owner
2. Call smart contract: `getTicketDetails(tokenId)` → get ticket data
3. Verify ownership: `owner.toLowerCase() === walletAddress.toLowerCase()`
4. Check conditions:
   - Ticket belongs to correct event
   - Ticket not used (`isUsed === false`)
   - User owns the NFT
   - Event hasn't ended
5. Return validation result

**Important**: Verification reads from blockchain, NOT database. DB is only used for caching/analytics.

---

#### **POST /api/tickets/:tokenId/mark-used**

Mark ticket as used after blockchain confirmation

**Request**:

```typescript
{
  "eventId": "evt_abc123",
  "txHash": "0xghi789...",
  "scannedBy": "0x789..."
}
```

**Response**:

```typescript
{
  "success": true,
  "tokenId": 123,
  "usedAt": "2025-06-15T18:45:23Z"
}
```

**Logic**:

1. Verify mark-as-used transaction on blockchain
2. Update ticket record:
   - Set is_used = true
   - Set used_at = NOW()
   - Set status = USED
3. Create venue_entries record:
   - token_id, event_id, buyer_address
   - status: ADMITTED
   - scanned_by, scanned_at
4. Return confirmation

---

### 4. Transaction Management

#### **POST /api/transactions**

Create transaction record (when user initiates purchase)

**Request**:

```typescript
{
  "txHash": "0xjkl012...",
  "eventId": "evt_abc123",
  "type": "PURCHASE",
  "amount": "2200000000000000000",
  "fromAddress": "0x456...",
  "toAddress": "0x789..."
}
```

**Response**:

```typescript
{
  "id": "txn_abc",
  "txHash": "0xjkl012...",
  "status": "PENDING"
}
```

**Logic**:

1. Find user by fromAddress
2. Create transaction record with status: PENDING
3. Return transaction ID

---

#### **PATCH /api/transactions/:txHash**

Update transaction status

**Request**:

```typescript
{
  "status": "COMPLETED",
  "blockNumber": 12345678,
  "gasUsed": "150000",
  "gasFee": "3000000000000000"
}
```

**Logic**:

1. Find transaction by txHash
2. Update status and blockchain details
3. Return updated transaction

---

#### **GET /api/transactions/:txHash**

Get transaction details

**Response**:

```typescript
{
  "id": "txn_abc",
  "txHash": "0xjkl012...",
  "user": { /* user details */ },
  "event": { /* event details */ },
  "type": "PURCHASE",
  "amount": "2200000000000000000",
  "status": "COMPLETED",
  "blockNumber": 12345678,
  "gasUsed": "150000",
  "createdAt": "2025-06-15T18:30:00Z"
}
```

---

### 5. Blockchain Sync Endpoints

#### **POST /api/sync/event**

Manually sync event from blockchain (fallback if listener fails)

**Request**:

```typescript
{
  "blockchainEventId": 42
}
```

**Logic**:

1. Call smart contract: getEvent(42)
2. Find existing event by blockchain_event_id
3. If not found, create new event record
4. Update event data from blockchain
5. Return synced event

---

#### **POST /api/sync/ticket**

Manually sync ticket from blockchain

**Request**:

```typescript
{
  "tokenId": 123
}
```

**Logic**:

1. Call smart contract: getTicketDetails(123)
2. Call smart contract: ownerOf(123)
3. Find existing ticket by token_id
4. If not found, create ticket record
5. Update ticket data (owner, isUsed)
6. Return synced ticket

---

### 6. Utility Endpoints

#### **POST /api/upload/ipfs**

Upload file to IPFS

**Request**: `multipart/form-data`

```
file: <binary data>
metadata: { "name": "Event Image", "type": "image/jpeg" }
```

**Response**:

```typescript
{
  "success": true,
  "ipfsHash": "QmXyz123...",
  "url": "https://ipfs.io/ipfs/QmXyz123..."
}
```

**Logic**:

1. Validate file (size, type)
2. Upload to IPFS (using web3.storage or Pinata)
3. Return IPFS hash and gateway URL

---

#### **POST /api/qrcode/generate**

Generate QR code for ticket (pointer to NFT)

**Request**:

```typescript
{
  "tokenId": 123,
  "contractAddress": "0x789..."
}
```

**Response**:

```typescript
{
  "qrCodeDataUrl": "data:image/png;base64,iVBORw0KGgo...",
  "qrCodeIpfsUrl": "https://ipfs.io/ipfs/QmQR123...",
  "qrData": {
    "tokenId": 123,
    "contractAddress": "0x789..."
  }
}
```

**Logic**:

1. Create QR payload: `{tokenId, contractAddress}`
2. Generate QR code as PNG image
3. Upload to IPFS
4. Return data URL and IPFS URL

**Note**: QR code only contains public reference data. Ownership verification happens on-chain.

---

### 7. Authentication Endpoints

#### **POST /api/auth/nonce**

Get nonce for wallet signature

**Request**:

```typescript
{
  "walletAddress": "0x456..."
}
```

**Response**:

```typescript
{
  "nonce": "Sign this message to authenticate: nonce_abc123xyz"
}
```

**Logic**:

1. Generate random nonce
2. Store nonce temporarily (Redis or memory cache)
3. Return nonce

---

#### **POST /api/auth/verify**

Verify wallet signature and issue JWT

**Request**:

```typescript
{
  "walletAddress": "0x456...",
  "signature": "0xsignature...",
  "nonce": "nonce_abc123xyz"
}
```

**Response**:

```typescript
{
  "accessREDACTED,
  "refreshREDACTED,
  "user": {
    "id": "usr_buyer1",
    "walletAddress": "0x456...",
    "role": "BUYER"
  }
}
```

**Logic**:

1. Verify nonce exists and hasn't expired
2. Recover signer from signature using ethers.js
3. Check recovered address matches walletAddress
4. Find or create user by wallet_address
5. Generate JWT access token (expires in 1 hour)
6. Generate refresh token (expires in 7 days)
7. Store session in sessions table
8. Return tokens and user data

---

## Blockchain Event Listener Service

### Background Service to Sync Blockchain Events

**File**: `backend/src/services/listener.ts`

```typescript
import { ethers } from "ethers";
import { eventManagementABI, eventTicketABI } from "./abis";
import { db } from "../db";
import { events, tickets, transactions } from "../db/schema";

const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);

const eventManagement = new ethers.Contract(
  process.env.EVENT_MANAGEMENT_ADDRESS!,
  eventManagementABI,
  provider
);

const eventTicket = new ethers.Contract(
  process.env.EVENT_TICKET_ADDRESS!,
  eventTicketABI,
  provider
);

export async function startBlockchainListener() {
  console.log("🔗 Starting blockchain event listener...");

  eventManagement.on(
    "EventCreated",
    async (eventId, organizer, totalCapacity, tierCount, event) => {
      console.log(`📢 EventCreated: eventId=${eventId}`);

      try {
        const draftEvent = await db.query.events.findFirst({
          where: (events, { eq, and }) =>
            and(eq(events.organizerId, organizer), eq(events.status, "DRAFT")),
        });

        if (draftEvent) {
          await db
            .update(events)
            .set({
              blockchainEventId: Number(eventId),
              txHash: event.log.transactionHash,
              status: "ACTIVE",
            })
            .where(eq(events.id, draftEvent.id));

          console.log(
            `✅ Event ${draftEvent.id} synced with blockchain ID ${eventId}`
          );
        }
      } catch (error) {
        console.error("❌ Error syncing EventCreated:", error);
      }
    }
  );

  eventTicket.on(
    "TicketMinted",
    async (tokenId, eventId, tierId, seat, buyer, price, event) => {
      console.log(`🎫 TicketMinted: tokenId=${tokenId}, buyer=${buyer}`);

      try {
        const existingTicket = await db.query.tickets.findFirst({
          where: (tickets, { eq }) => eq(tickets.tokenId, Number(tokenId)),
        });

        if (!existingTicket) {
          console.log(
            `⚠️ Ticket ${tokenId} not found, creating fallback record`
          );
        }
      } catch (error) {
        console.error("❌ Error syncing TicketMinted:", error);
      }
    }
  );

  eventTicket.on(
    "TicketVerified",
    async (tokenId, eventId, venue, timestamp, event) => {
      console.log(`✓ TicketVerified: tokenId=${tokenId}`);

      try {
        await db
          .update(tickets)
          .set({
            isUsed: true,
            usedAt: new Date(Number(timestamp) * 1000),
            status: "USED",
          })
          .where(eq(tickets.tokenId, Number(tokenId)));

        console.log(`✅ Ticket ${tokenId} marked as used`);
      } catch (error) {
        console.error("❌ Error syncing TicketVerified:", error);
      }
    }
  );

  console.log("✅ Blockchain listener started successfully");
}
```

**Start listener in main app**:

```typescript
// backend/src/index.ts
import { startBlockchainListener } from "./services/listener";

// Start blockchain listener
startBlockchainListener();

// Start HTTP server
serve({ fetch: app.fetch, port: 3001 });
```

---

## Middleware

### 1. Authentication Middleware

**File**: `backend/src/middleware/auth.ts`

```typescript
import { Context, Next } from "hono";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET!);

export async function authMiddleware(c: Context, next: Next) {
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const token = authHeader.substring(7);

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);

    c.set("user", {
      id: payload.userId as string,
      walletAddress: payload.walletAddress as string,
      role: payload.role as string,
    });

    await next();
  } catch (error) {
    return c.json({ error: "Invalid token" }, 401);
  }
}

export function requireRole(...roles: string[]) {
  return async (c: Context, next: Next) => {
    const user = c.get("user");

    if (!user || !roles.includes(user.role)) {
      return c.json({ error: "Forbidden" }, 403);
    }

    await next();
  };
}
```

**Usage**:

```typescript
app.post("/api/events", authMiddleware, requireRole("ORGANIZER"), async (c) => {
  // Only organizers can create events
});
```

---

### 2. Rate Limiting Middleware

**File**: `backend/src/middleware/ratelimit.ts`

```typescript
import { rateLimiter } from "hono-rate-limiter";

export const limiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: "draft-6",
  keyGenerator: (c) => c.req.header("x-forwarded-for") || "unknown",
});

export const strictLimiter = rateLimiter({
  windowMs: 60 * 1000, // 1 minute
  limit: 10, // 10 requests per minute
  standardHeaders: "draft-6",
  keyGenerator: (c) => c.req.header("x-forwarded-for") || "unknown",
});
```

**Usage**:

```typescript
app.use("/api/*", limiter);
app.use("/api/auth/*", strictLimiter);
```

---

### 3. Request Validation Middleware

**File**: `backend/src/middleware/validator.ts`

```typescript
import { Context, Next } from "hono";
import { z } from "zod";

export function validate(schema: z.ZodSchema) {
  return async (c: Context, next: Next) => {
    try {
      const body = await c.req.json();
      const validated = schema.parse(body);
      c.set("validatedData", validated);
      await next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json(
          {
            error: "Validation failed",
            details: error.errors,
          },
          400
        );
      }
      throw error;
    }
  };
}
```

---

## Services

### 1. Blockchain Service

**File**: `backend/src/services/blockchain.ts`

```typescript
import { ethers } from "ethers";
import { eventManagementABI, eventTicketABI } from "./abis";

const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL!);

const eventManagement = new ethers.Contract(
  process.env.EVENT_MANAGEMENT_ADDRESS!,
  eventManagementABI,
  provider
);

const eventTicket = new ethers.Contract(
  process.env.EVENT_TICKET_ADDRESS!,
  eventTicketABI,
  provider
);

export async function verifyTransaction(txHash: string) {
  const receipt = await provider.getTransactionReceipt(txHash);

  if (!receipt) {
    throw new Error("Transaction not found");
  }

  if (!receipt.status) {
    throw new Error("Transaction failed");
  }

  return receipt;
}

export async function getEventFromBlockchain(blockchainEventId: number) {
  return await eventManagement.getEvent(blockchainEventId);
}

export async function getTicketFromBlockchain(tokenId: number) {
  const details = await eventTicket.getTicketDetails(tokenId);
  const owner = await eventTicket.ownerOf(tokenId);

  return {
    eventId: details.eventId,
    tierId: details.tierId,
    seat: details.seat,
    owner,
    isUsed: details.isUsed,
  };
}

export async function verifyTicketOwnership(
  tokenId: number,
  walletAddress: string
): Promise<boolean> {
  const owner = await eventTicket.ownerOf(tokenId);
  return owner.toLowerCase() === walletAddress.toLowerCase();
}
```

---

### 2. IPFS Service

**File**: `backend/src/services/ipfs.ts`

```typescript
import { Web3Storage } from "web3.storage";

const client = new Web3Storage({ token: process.env.WEB3_STORAGE_TOKEN! });

export async function uploadToIPFS(file: File | Buffer, filename: string) {
  const blob = file instanceof Buffer ? new Blob([file]) : file;

  const files = [new File([blob], filename)];
  const cid = await client.put(files);

  return {
    ipfsHash: cid,
    url: `https://ipfs.io/ipfs/${cid}/${filename}`,
  };
}

export async function uploadJSONToIPFS(data: any, filename: string) {
  const json = JSON.stringify(data);
  const blob = new Blob([json], { type: "application/json" });
  const file = new File([blob], filename);

  return uploadToIPFS(file, filename);
}
```

---

### 3. QR Code Service

**File**: `backend/src/services/qrcode.ts`

**Important**: QR codes are NOT the ticket—they are **pointers** to the NFT. The blockchain is the source of truth.

```typescript
import QRCode from "qrcode";
import { uploadToIPFS } from "./ipfs";

interface QRCodeData {
  tokenId: number;
  contractAddress: string;
}

export async function generateQRCode(data: QRCodeData) {
  const qrPayload = JSON.stringify({
    tokenId: data.tokenId,
    contractAddress: data.contractAddress,
  });

  const dataUrl = await QRCode.toDataURL(qrPayload, {
    errorCorrectionLevel: "H",
    width: 512,
    margin: 2,
  });

  const base64Data = dataUrl.split(",")[1];
  const buffer = Buffer.from(base64Data, "base64");

  const { ipfsHash, url } = await uploadToIPFS(
    buffer,
    `qr-${data.tokenId}.png`
  );

  return {
    dataUrl,
    ipfsUrl: url,
    ipfsHash,
  };
}

export function parseQRCode(qrData: string): QRCodeData {
  return JSON.parse(qrData);
}
```

**What QR Code Contains**:

```json
{
  "tokenId": 123,
  "contractAddress": "0x789..."
}
```

**Security**: QR code only contains public data (tokenId). Ownership is verified on-chain by checking `ownerOf(tokenId)` and requiring wallet signature.

---

## Validation Schemas

**File**: `backend/src/types/schemas.ts`

```typescript
import { z } from "zod";

export const createEventSchema = z.object({
  name: z.string().min(3).max(500),
  description: z.string().optional(),
  venue: z.string().min(1).max(500),
  city: z.string().min(1).max(255),
  address: z.string().optional(),
  categoryId: z.string(),
  eventStartDateTime: z.string().datetime(),
  eventEndDateTime: z.string().datetime(),
  tiers: z
    .array(
      z.object({
        tierName: z.string().min(1).max(255),
        description: z.string().optional(),
        price: z.string().regex(/^\d+$/),
        maxCapacity: z.number().int().positive(),
        requiresSeat: z.boolean(),
      })
    )
    .min(1),
});

export const confirmPurchaseSchema = z.object({
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  eventId: z.string(),
  tierId: z.string(),
  tickets: z.array(
    z.object({
      tokenId: z.number().int().nonnegative(),
      seat: z.string().optional(),
      seatRow: z.string().optional(),
      seatSection: z.string().optional(),
    })
  ),
});

export const verifyTicketSchema = z.object({
  eventId: z.string(),
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});

export const markUsedSchema = z.object({
  eventId: z.string(),
  txHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  scannedBy: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});

export const generateQRSchema = z.object({
  tokenId: z.number().int().nonnegative(),
  contractAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});
```

---

## Environment Variables

**File**: `backend/.env.example`

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://REDACTED@localhost:5432/ticketing_db

# Blockchain
BLOCKCHAIN_RPC_URL=http://localhost:8545
EVENT_MANAGEMENT_ADDRESS=0x123...
EVENT_TICKET_ADDRESS=0x456...
PRICE_ORACLE_ADDRESS=0x789...

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# IPFS
WEB3_STORAGE_TOKEN=your-web3-storage-token
# OR
PINATA_API_KEY=your-pinata-key
PINATA_SECRET_KEY=your-pinata-secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGIN=http://localhost:3000
```

---

## Error Handling

**File**: `backend/src/utils/errors.ts`

```typescript
export class APIError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = "APIError";
  }
}

export class NotFoundError extends APIError {
  constructor(resource: string) {
    super(404, `${resource} not found`);
  }
}

export class UnauthorizedError extends APIError {
  constructor(message = "Unauthorized") {
    super(401, message);
  }
}

export class ForbiddenError extends APIError {
  constructor(message = "Forbidden") {
    super(403, message);
  }
}

export class ValidationError extends APIError {
  constructor(details: any) {
    super(400, "Validation failed", details);
  }
}
```

**Global error handler**:

```typescript
app.onError((err, c) => {
  if (err instanceof APIError) {
    return c.json(
      {
        error: err.message,
        details: err.details,
      },
      err.statusCode
    );
  }

  console.error("Unexpected error:", err);
  return c.json({ error: "Internal server error" }, 500);
});
```

---

## Code Quality Standards

### Clean Code Principles

**1. Minimal Comments**

```typescript
// ❌ BAD - Over-commented
async function getEvent(eventId: string) {
  // Query the database
  const event = await db.query.events.findFirst({
    where: eq(events.id, eventId),
  });

  // Check if exists
  if (!event) throw new NotFoundError("Event");

  // Return it
  return event;
}

// ✅ GOOD - Self-documenting
async function getEvent(eventId: string) {
  const event = await db.query.events.findFirst({
    where: eq(events.id, eventId),
  });

  if (!event) throw new NotFoundError("Event");
  return event;
}
```

**2. Clear Function Names**

- `confirmTicketPurchase()` ✅ not `confirm()`
- `verifyTicketOwnership()` ✅ not `verify()`
- `generateQRCodeAndUploadToIPFS()` ✅ not `genQR()`

**3. Single Responsibility**

```typescript
// ❌ BAD - Doing too many things
async function purchaseTicket(data) {
  verifyTx(data.txHash);
  findUser(data.wallet);
  createTicket(data);
  generateQR(ticket);
  uploadIPFS(qr);
  updateAnalytics(data);
  sendEmail(user);
}

// ✅ GOOD - Separated concerns
async function confirmTicketPurchase(data) {
  await verifyTransaction(data.txHash);
  const user = await findOrCreateUser(data.wallet);
  const ticket = await createTicketRecord(data);
  await generateAndUploadQRCode(ticket);
  await updateEventAnalytics(data.eventId);
  return ticket;
}
```

**4. Consistent Error Handling**

```typescript
try {
  const receipt = await verifyTransaction(txHash);
  return receipt;
} catch (error) {
  if (error.code === "TRANSACTION_NOT_FOUND") {
    throw new NotFoundError("Transaction");
  }
  throw error;
}
```

---

## Testing Guidelines

### Unit Tests

**File**: `backend/src/routes/__tests__/events.test.ts`

```typescript
import { describe, it, expect, beforeAll } from "bun:test";
import { app } from "../app";

describe("POST /api/events", () => {
  it("should create draft event", async () => {
    const res = await app.request("/api/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer test-token",
      },
      body: JSON.stringify({
        name: "Test Event",
        venue: "Test Venue",
        city: "Jakarta",
        categoryId: "cat_music",
        eventStartDateTime: "2025-06-15T19:00:00Z",
        eventEndDateTime: "2025-06-15T23:00:00Z",
        tiers: [
          {
            tierName: "VIP",
            price: "1000000000000000000",
            maxCapacity: 50,
            requiresSeat: true,
          },
        ],
      }),
    });

    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.status).toBe("DRAFT");
    expect(data.tiers).toHaveLength(1);
  });

  it("should reject invalid event data", async () => {
    const res = await app.request("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "" }),
    });

    expect(res.status).toBe(400);
  });
});
```

---

## Success Criteria

Your backend implementation is complete when:

✅ All 20+ endpoints are implemented
✅ Authentication with wallet signature works
✅ JWT middleware protects routes correctly
✅ Event creation flow works (draft → blockchain → confirm)
✅ Ticket purchase confirmation works
✅ QR code generation works
✅ IPFS upload works
✅ Blockchain event listener syncs data
✅ Rate limiting prevents abuse
✅ Validation rejects invalid requests
✅ Error handling is consistent
✅ Database queries are optimized
✅ Clean code (minimal comments)
✅ TypeScript types are properly defined
✅ Tests pass

---

## Expected Deliverables

### Backend Implementation

```
backend/
├── src/
│   ├── index.ts                       (Main entry)
│   ├── app.ts                         (Hono app setup)
│   ├── db/
│   │   ├── index.ts                   (DB connection)
│   │   └── schema.ts                  (Drizzle schema from SQL)
│   ├── routes/
│   │   ├── events.ts                  (Event endpoints)
│   │   ├── tiers.ts                   (Tier endpoints)
│   │   ├── tickets.ts                 (Ticket endpoints)
│   │   ├── transactions.ts            (Transaction endpoints)
│   │   ├── upload.ts                  (IPFS upload)
│   │   └── auth.ts                    (Authentication)
│   ├── services/
│   │   ├── blockchain.ts              (Blockchain read/verify)
│   │   ├── listener.ts                (Event listener)
│   │   ├── ipfs.ts                    (IPFS service)
│   │   └── qrcode.ts                  (QR generation)
│   ├── middleware/
│   │   ├── auth.ts                    (JWT verification)
│   │   ├── ratelimit.ts               (Rate limiting)
│   │   └── validator.ts               (Request validation)
│   ├── types/
│   │   ├── index.ts                   (TypeScript types)
│   │   └── schemas.ts                 (Zod schemas)
│   └── utils/
│       ├── logger.ts                  (Logging)
│       └── errors.ts                  (Error classes)
├── .env.example                       (Environment template)
├── drizzle.config.ts                  (Drizzle config)
├── package.json
└── README.md                          (Setup instructions)
```

### Deliverable Checklist

1. ✅ `backend/src/routes/events.ts` (Event CRUD + blockchain sync)
2. ✅ `backend/src/routes/tiers.ts` (Tier CRUD)
3. ✅ `backend/src/routes/tickets.ts` (Ticket confirmation + verification)
4. ✅ `backend/src/routes/transactions.ts` (Transaction tracking)
5. ✅ `backend/src/routes/upload.ts` (IPFS upload endpoint)
6. ✅ `backend/src/routes/auth.ts` (Wallet authentication)
7. ✅ `backend/src/services/listener.ts` (Blockchain event listener)
8. ✅ `backend/src/services/blockchain.ts` (Blockchain utilities)
9. ✅ `backend/src/services/ipfs.ts` (IPFS service)
10. ✅ `backend/src/services/qrcode.ts` (QR code generation)
11. ✅ `backend/src/middleware/auth.ts` (JWT middleware)
12. ✅ `backend/src/middleware/ratelimit.ts` (Rate limiting)
13. ✅ `backend/src/db/schema.ts` (Drizzle schema)
14. ✅ `backend/.env.example` (Environment template)
15. ✅ `backend/README.md` (Setup instructions)

---

## Additional Resources

- **Hono Documentation**: https://hono.dev/
- **Drizzle ORM**: https://orm.drizzle.team/
- **ethers.js v6**: https://docs.ethers.org/v6/
- **Zod Validation**: https://zod.dev/
- **Web3.Storage**: https://web3.storage/docs/

---

**Good luck! Build a robust, secure backend that seamlessly integrates with the blockchain! 🚀**
