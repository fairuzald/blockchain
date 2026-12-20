#!/bin/sh
set -e

echo "🔨 Cleaning previous build artifacts..."
rm -rf artifacts cache deployments
npm run clean

echo "📦 Compiling smart contracts..."
npm run compile

echo "🚀 Starting Hardhat node in background..."
npx hardhat node --hostname 0.0.0.0 &

# Wait for the node to be ready
echo "⏳ Waiting for Hardhat node to start..."
sleep 5

# Check if node is ready
until nc -z localhost 8545; do
  echo "Waiting for Hardhat node..."
  sleep 2
done

echo "🔗 Deploying contracts to local node..."
npm run deploy:local

# Create deployment marker file for healthcheck
echo "✅ Contracts deployed! Creating deployment marker..."
touch /tmp/contracts-deployed

echo "✅ Hardhat node is running and contracts are deployed!"

# Keep the container running
wait
