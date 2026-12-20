# Blockchain Integration

This directory contains the blockchain integration layer that connects your backend with smart contracts.

## Files

- **`contracts.ts`** - Contract instances and connection helpers
- **`abis/`** - Contract ABIs (auto-copied from smart-contract/artifacts)

## How It Works

### 1. Backend reads blockchain (verify data):

```typescript
import { getEventTicketContract } from './lib/blockchain/contracts';

// Check who owns a ticket
const ticketContract = getEventTicketContract();
const owner = await ticketContract.ownerOf(tokenId);

// Check if ticket is used
const ticketDetails = await ticketContract.getTicketDetails(tokenId);
console.log(ticketDetails.isUsed); // true or false
```

### 2. Backend listens to blockchain events (sync database):

```typescript
// In services/listener.ts
eventManagement.on('EventCreated', async (eventId, organizer, totalCapacity, tierCount) => {
  console.log(`New event created: ${eventId}`);

  // Sync to database
  await db.update(events)
    .set({ blockchainEventId: eventId, status: 'ACTIVE' })
    .where(eq(events.organizerId, organizer));
});
```

### 3. Frontend writes to blockchain (user signs with wallet):

```typescript
// Frontend code (NOT backend)
const signer = await provider.getSigner();
const contract = new ethers.Contract(address, abi, signer);

// User creates event (wallet signature required)
const tx = await contract.createEvent(venueHash, eventDate, tiers, oracleData);
await tx.wait();
```

## Setup

1. **Deploy your smart contracts** (in smart-contract folder):
   ```bash
   cd smart-contract
   npm run deploy
   ```

2. **Copy contract addresses** to `backend/.env`:
   ```env
   EVENT_MANAGEMENT_ADDRESS=0x...  # From deployment
   EVENT_TICKET_ADDRESS=0x...      # From deployment
   PRICE_ORACLE_ADDRESS=0x...      # From deployment
   ```

3. **ABIs are auto-copied** when you run the setup script

4. **Start blockchain listener**:
   ```bash
   cd backend
   bun run dev
   ```

## Contract Addresses

After deploying contracts, update these in `backend/.env`:

```env
# Your deployed contract addresses (replace with actual addresses)
EVENT_MANAGEMENT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
EVENT_TICKET_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
PRICE_ORACLE_ADDRESS=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

## Testing Blockchain Connection

```typescript
import { isBlockchainConnected, provider } from './lib/blockchain/contracts';

const connected = await isBlockchainConnected();
console.log('Blockchain connected:', connected);

const blockNumber = await provider.getBlockNumber();
console.log('Current block:', blockNumber);
```
