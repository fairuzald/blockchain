# Smart Contract Development

## 🚀 Auto-Deployment Setup

This Docker container automatically:
1. ✅ Cleans and compiles contracts
2. ✅ Starts Hardhat local network
3. ✅ Deploys all contracts
4. ✅ Saves contract addresses to `local-config.json`

## 📦 Quick Start

### Start Everything
```bash
# From project root
docker compose up -d
```

The smart-contract container will automatically deploy contracts on startup!

### View Contract Addresses
```bash
# Show deployed addresses (pretty formatted)
docker exec -it ticketing-smart-contract sh /app/scripts/show-addresses.sh

# Or view the deployment file directly
docker exec -it ticketing-smart-contract ls -la /app/deployments/
docker exec -it ticketing-smart-contract cat /app/deployments/deployment-localhost-*.json
```

### View Logs
```bash
# See deployment logs
docker logs ticketing-smart-contract

# Follow logs in real-time
docker logs -f ticketing-smart-contract
```

---

## 🔧 Manual Operations

### Redeploy Contracts
```bash
docker exec -it ticketing-smart-contract npx hardhat run scripts/deploy.ts --network localhost
```

### Run Tests
```bash
docker exec -it ticketing-smart-contract npm test
```

### Compile Contracts
```bash
docker exec -it ticketing-smart-contract npm run compile
```

---

## 🔑 Test Accounts

The following Hardhat test accounts are available (each has 10,000 ETH):

| Account | Address | Private Key | Purpose |
|---------|---------|-------------|---------|
| #0 | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | `REDACTED` | Deployer |
| #1 | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | `REDACTED` | **Backend Wallet** |
| #2 | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` | `REDACTED` | Test Organizer |
| #3 | `0x90F79bf6EB2c4f870365E785982E1f101E93b906` | `REDACTED` | Test Buyer |

> 💡 **Backend Wallet**: Use Account #1 for `BACKEND_WALLET_PRIVATE_KEY` in your `.env`

---

## ⚙️ Backend Configuration

After contracts are deployed, update `backend/.env`:

```env
BLOCKCHAIN_RPC_URL=http://smart-contract:8545
BACKEND_WALLET_PRIVATE_KEY=REDACTED
EVENT_MANAGEMENT_ADDRESS=<from local-config.json>
EVENT_TICKET_ADDRESS=<from local-config.json>
PRICE_ORACLE_ADDRESS=<from local-config.json>
```

Then restart backend:
```bash
docker compose restart ticketing-backend
```

---

## 🔄 Reset Blockchain

To start fresh with a clean blockchain:

```bash
# Stop and remove containers
docker compose down

# Remove blockchain data
docker volume rm tubesblockchain-ticketingsystem_smart-contract-data

# Start again (will auto-deploy)
docker compose up -d
```

---

## 📝 Contract Addresses

Contract addresses are automatically saved to `/app/deployments/deployment-localhost-<timestamp>.json`.

Example output:
```json
{
  "network": "localhost",
  "deployer": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "timestamp": "2026-01-05T08:00:00.000Z",
  "contracts": {
    "PriceOracle": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    "EventManagement": "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    "EventTicket": "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
  },
  "config": {
    "oracleSigner": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
  }
}
```

---

## 🎯 MetaMask Setup

1. **Add Hardhat Network**:
   - Network name: `Hardhat Local`
   - RPC URL: `http://localhost:8545`
   - Chain ID: `31337`
   - Currency: `ETH`

2. **Import Test Account**:
   - Use any private key from the table above
   - Recommended: Account #2 for testing as Organizer

---

## 🐛 Troubleshooting

### Container won't start
```bash
# View logs
docker logs ticketing-smart-contract

# Check if port 8545 is already in use
netstat -ano | findstr :8545  # Windows
lsof -i :8545                 # Mac/Linux
```

### Contracts not deploying
```bash
# Rebuild container
docker compose build smart-contract
docker compose up -d

# Check deployment script logs
docker logs ticketing-smart-contract | grep "Deploying"
```

### Need to redeploy
```bash
# Manually trigger deployment
docker exec -it ticketing-smart-contract npx hardhat run scripts/setup-local.ts --network localhost
```