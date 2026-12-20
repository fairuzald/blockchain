#!/bin/bash
# Script to sync ABIs from smart-contract artifacts to backend

echo "🔄 Syncing contract ABIs..."

# Copy from smart-contract artifacts to backend
cp smart-contract/artifacts/contracts/EventManagement.sol/EventManagement.json backend/src/lib/blockchain/abis/EventManagement.json
cp smart-contract/artifacts/contracts/EventTicket.sol/EventTicket.json backend/src/lib/blockchain/abis/EventTicket.json
cp smart-contract/artifacts/contracts/PriceOracle.sol/PriceOracle.json backend/src/lib/blockchain/abis/PriceOracle.json

echo "✅ ABIs synced successfully!"
echo ""
echo "Synced files:"
echo "  - EventManagement.json"
echo "  - EventTicket.json"
echo "  - PriceOracle.json"
