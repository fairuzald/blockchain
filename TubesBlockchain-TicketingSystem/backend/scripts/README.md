# Seeding Scripts

This directory contains scripts to seed the database with test data for development.

## seed-users-and-events.ts

Seeds the database with:
- **3 Organizers** with realistic data
- **6 Buyers** with realistic data
- **6 Events** (2 per organizer) with variety:
  - Concerts (BLACKPINK, Ed Sheeran)
  - Festivals (Java Jazz, DWP)
  - Sports (Persija vs Persib)
  - Conference (TechCrunch Disrupt)

All events use **upcoming dates** starting from today.

### Prerequisites

Before running the seed script, make sure you have:

1. **PostgreSQL database running** (with migrations applied)
2. **Backend API server running** on `http://localhost:3001`
3. **Hardhat node running** (optional, for blockchain integration)

### Setup

1. Install dependencies:
```bash
cd backend
bun install
```

2. Make sure your `.env` file is configured:
```env
DATABASE_URL=postgresql://REDACTED@localhost:5432/ticketing_db
PORT=3001
```

3. Run database migrations (if not done yet):
```bash
bun run db:push
```

### Usage

#### Option 1: Run with backend already running

In one terminal, start the backend:
```bash
cd backend
bun run dev
```

In another terminal, run the seed script:
```bash
cd backend
bun run seed:users-events
```

#### Option 2: All-in-one setup

If you want to set up everything from scratch:

```bash
# Terminal 1: Start PostgreSQL (if using Docker)
docker-compose up -d postgres

# Terminal 2: Start Hardhat node
cd smart-contract
bun run node

# Terminal 3: Start backend
cd backend
bun run dev

# Terminal 4: Run seed script
cd backend
bun run seed:users-events
```

### What the script does

1. **Registers users** via the backend API `/api/auth/register`
2. **Creates categories** (music, sports, conference, theater, comedy)
3. **Creates events** with tiers via `/api/events`

The script uses the **Hardhat test accounts** (deterministic addresses):
- Accounts 0-2: Organizers
- Accounts 3-8: Buyers

### Seeded Data

#### Organizers

| Name | Email | Organization | Wallet |
|------|-------|--------------|--------|
| Michael Anderson | live.nation@tixchain.com | Live Nation Indonesia | 0xf39F...2266 |
| Sarah Johnson | ismaya.live@tixchain.com | Ismaya Live | 0x7099...79C8 |
| David Chen | jakarta.sports@tixchain.com | Jakarta Sports Management | 0x3C44...93BC |

**Password for all organizers:** `password123`

#### Buyers

| Name | Email | Wallet |
|------|-------|--------|
| John Doe | john.doe@example.com | 0x90F7...b906 |
| Jane Smith | jane.smith@example.com | 0x15d3...6A65 |
| Alex Wong | alex.wong@example.com | 0x9965...A4dc |
| Maria Garcia | maria.garcia@example.com | 0x976E...0aa9 |
| Kevin Tan | kevin.tan@example.com | 0x14dC...9955 |
| Lisa Park | lisa.park@example.com | 0x2361...1E8f |

**Password for all buyers:** `password123`

#### Events

| Event | Organizer | Date | Venue | City |
|-------|-----------|------|-------|------|
| BLACKPINK World Tour 2026 | Live Nation | +30 days | GBK Stadium | Jakarta |
| Ed Sheeran Mathematics Tour | Live Nation | +45 days | GWK Cultural Park | Bali |
| Java Jazz Festival 2026 | Ismaya Live | +60 days | JIExpo | Jakarta |
| DWP 2026 | Ismaya Live | +75 days | JIExpo | Jakarta |
| Persija vs Persib Derby | Jakarta Sports | +20 days | GBK Stadium | Jakarta |
| TechCrunch Disrupt Jakarta | Jakarta Sports | +40 days | Ritz-Carlton | Jakarta |

Each event has **2-3 ticket tiers** with different pricing and capacity.

### Importing Accounts to MetaMask

To test with these accounts in MetaMask:

1. Open MetaMask
2. Click on account icon → Import Account
3. Paste one of these private keys:

**Organizer 1 (Live Nation):**
```
REDACTED
```

**Buyer 1 (John Doe):**
```
REDACTED
```

**Buyer 2 (Jane Smith):**
```
REDACTED
```

### Testing the seeded data

After seeding, you can:

1. **Login as organizer:**
   - Email: `live.nation@tixchain.com`
   - Password: `password123`
   - Deploy events to blockchain
   - View your created events

2. **Login as buyer:**
   - Email: `john.doe@example.com`
   - Password: `password123`
   - Browse events
   - Purchase tickets (after events are deployed to blockchain)

3. **API Testing:**
```bash
# Get all events
curl http://localhost:3001/api/events

# Get specific event
curl http://localhost:3001/api/events/{eventId}
```

### Troubleshooting

**"Connection refused" error:**
- Make sure backend is running on port 3001
- Check `BACKEND_URL` in the script matches your backend URL

**"User already exists" error:**
- The script will automatically login existing users
- If you want to start fresh, reset the database:
  ```bash
  bun run db:push
  ```

**"Category not found" error:**
- The script creates categories automatically
- If categories already exist with different IDs, the script handles it

**Events not visible:**
- Events are created in DRAFT status
- Organizers need to deploy them to blockchain to make them ACTIVE
- Check the events table: `SELECT * FROM events;`

### Resetting the database

To start completely fresh:

```bash
cd backend

# Drop and recreate tables
bun run db:push

# Run the seed script again
bun run seed:users-events
```

### Customization

To customize the seeded data, edit `backend/scripts/seed-users-and-events.ts`:

- **Add more users:** Add to `ORGANIZERS` or `BUYERS` arrays
- **Change event data:** Modify the `getEventData()` function
- **Adjust dates:** Change the `daysFromNow` values
- **Add categories:** Add to the `categoryNames` array

### Notes

- All dates are calculated from **today (2026-01-05)** as the reference point
- Events are created in **DRAFT** status and need to be deployed to blockchain
- Wallet addresses use Hardhat's deterministic test accounts
- Private keys are **for development only** - never use in production!

### Related Scripts

- `generateOracleWallet.ts` - Generate oracle wallet for price oracle
- `../src/db/seed.ts` - Database seed script (if exists)

---

**Happy coding! 🚀**
