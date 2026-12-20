/**
 * Debug Script: Check Price Mismatch
 * Helps identify why InsufficientPayment error occurs
 *
 * Run: bun run scripts/debug-purchase-price.ts <eventId> <tierId>
 */

import { ethers } from 'ethers';
import axios from 'axios';

const RPC_URL = process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';
const EVENT_MANAGEMENT_ADDRESS = process.env.EVENT_MANAGEMENT_ADDRESS;
const EVENT_TICKET_ADDRESS = process.env.EVENT_TICKET_ADDRESS;

// ABIs
const EVENT_MANAGEMENT_ABI = [
  'function getTier(uint256 eventId, uint256 tierId) external view returns (string name, uint8 tierType, uint256 price, uint256 capacity, uint256 sold)',
];

async function debugPurchasePrice() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.error('Usage: bun run scripts/debug-purchase-price.ts <eventId> <tierId>');
    console.error('Example: bun run scripts/debug-purchase-price.ts evt_abc123 tier_xyz');
    process.exit(1);
  }

  const [dbEventId, dbTierId] = args;

  console.log('🔍 Debugging Purchase Price Mismatch\n');
  console.log(`Database Event ID: ${dbEventId}`);
  console.log(`Database Tier ID: ${dbTierId}\n`);

  try {
    // Step 1: Get event from backend
    console.log('1️⃣  Fetching event from backend...');
    const eventResponse = await axios.get(`${BACKEND_URL}/api/events/${dbEventId}`);
    const event = eventResponse.data.data;

    console.log(`   Event: ${event.name}`);
    console.log(`   Blockchain Event ID: ${event.blockchainEventId}`);

    if (!event.blockchainEventId) {
      console.log('   ⚠️  Event not deployed to blockchain yet!');
      console.log('   Run: POST /api/events/:id/prepare-blockchain');
      console.log('   Then deploy to blockchain from frontend\n');
      return;
    }

    // Step 2: Get tier from backend
    console.log('\n2️⃣  Fetching tier from backend...');
    const tier = event.tiers.find((t: any) => t.id === dbTierId);

    if (!tier) {
      console.log(`   ❌ Tier ${dbTierId} not found in event!`);
      console.log(`   Available tiers:`);
      event.tiers.forEach((t: any) => {
        console.log(`   - ${t.id}: ${t.tierName}`);
      });
      return;
    }

    console.log(`   Tier: ${tier.tierName}`);
    console.log(`   Price (from DB): ${tier.price} wei`);
    console.log(`   Price (in ETH): ${ethers.formatEther(tier.price)} ETH`);
    console.log(`   Max Capacity: ${tier.maxCapacity}`);
    console.log(`   Sold: ${tier.sold}`);
    console.log(`   Available: ${tier.available}`);

    // Step 3: Get tier from blockchain
    console.log('\n3️⃣  Fetching tier from blockchain...');

    if (!EVENT_MANAGEMENT_ADDRESS) {
      console.log('   ⚠️  EVENT_MANAGEMENT_ADDRESS not set in .env');
      return;
    }

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const eventManagement = new ethers.Contract(
      EVENT_MANAGEMENT_ADDRESS,
      EVENT_MANAGEMENT_ABI,
      provider
    );

    // Find tier index (tiers are indexed 0, 1, 2...)
    const tierIndex = event.tiers.findIndex((t: any) => t.id === dbTierId);

    console.log(`   Tier Index on Blockchain: ${tierIndex}`);

    const blockchainTier = await eventManagement.getTier(
      event.blockchainEventId,
      tierIndex
    );

    const [name, tierType, price, capacity, sold] = blockchainTier;

    console.log(`   Name: ${name}`);
    console.log(`   Type: ${tierType === 0 ? 'STANDING' : 'SEATED'}`);
    console.log(`   Price (from Blockchain): ${price.toString()} wei`);
    console.log(`   Price (in ETH): ${ethers.formatEther(price)} ETH`);
    console.log(`   Capacity: ${capacity.toString()}`);
    console.log(`   Sold: ${sold.toString()}`);

    // Step 4: Compare prices
    console.log('\n4️⃣  Comparing Prices...\n');

    const dbPriceBigInt = BigInt(tier.price);
    const blockchainPriceBigInt = price;

    console.log(`   Database Price:    ${dbPriceBigInt.toString()} wei`);
    console.log(`   Blockchain Price:  ${blockchainPriceBigInt.toString()} wei`);

    if (dbPriceBigInt === blockchainPriceBigInt) {
      console.log('   ✅ Prices MATCH!\n');
    } else {
      console.log('   ❌ PRICES DO NOT MATCH!\n');
      console.log('   🔥 THIS IS THE PROBLEM!\n');
      console.log('   Database has different price than blockchain.');
      console.log('   Frontend is likely using database price, but blockchain uses on-chain price.\n');
      return;
    }

    // Step 5: Calculate purchase amounts for different quantities
    console.log('5️⃣  Purchase Amount Calculations:\n');

    for (let quantity = 1; quantity <= 5; quantity++) {
      const totalWei = blockchainPriceBigInt * BigInt(quantity);
      const totalEth = ethers.formatEther(totalWei);

      console.log(`   ${quantity} ticket(s):`);
      console.log(`      Amount to send: ${totalWei.toString()} wei`);
      console.log(`      Amount to send: ${totalEth} ETH\n`);
    }

    // Step 6: Show what frontend should send
    console.log('6️⃣  Frontend Integration:\n');
    console.log('   JavaScript/TypeScript:');
    console.log(`   const quantity = 1; // or 2, 3, etc.`);
    console.log(`   const pricePerTicket = "${blockchainPriceBigInt.toString()}"; // wei`);
    console.log(`   const totalPrice = BigInt(pricePerTicket) * BigInt(quantity);`);
    console.log(`   `);
    console.log(`   // Using ethers.js v6:`);
    console.log(`   const tx = await eventTicketContract.purchaseTickets(`);
    console.log(`     blockchainEventId,`);
    console.log(`     tierId,`);
    console.log(`     quantity,`);
    console.log(`     { value: totalPrice } // ← IMPORTANT: Use calculated totalPrice`);
    console.log(`   );\n`);

    // Step 7: Check if there's available capacity
    console.log('7️⃣  Capacity Check:\n');

    const availableOnChain = capacity - sold;
    console.log(`   Available tickets: ${availableOnChain.toString()}`);

    if (availableOnChain === 0n) {
      console.log('   ❌ SOLD OUT! No tickets available.\n');
    } else {
      console.log(`   ✅ ${availableOnChain.toString()} tickets available\n`);
    }

    // Summary
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 SUMMARY');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`Event: ${event.name}`);
    console.log(`Tier: ${tier.tierName}`);
    console.log(`Price per ticket: ${ethers.formatEther(blockchainPriceBigInt)} ETH`);
    console.log(`Available: ${availableOnChain.toString()} tickets`);
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('💡 To purchase 1 ticket, send exactly:');
    console.log(`   ${ethers.formatEther(blockchainPriceBigInt)} ETH\n`);

    console.log('🔍 Check your frontend code:');
    console.log('   1. Are you fetching the price from the correct API?');
    console.log('   2. Are you converting the price correctly (string → BigInt)?');
    console.log('   3. Are you multiplying price × quantity?');
    console.log('   4. Are you sending the EXACT amount (no rounding)?');

  } catch (error: any) {
    console.error('❌ Error:', error.message);

    if (error.response?.status === 404) {
      console.log('\n💡 Event or tier not found in backend database.');
      console.log('   Make sure the event exists and has been created.');
    }

    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Cannot connect to backend or blockchain.');
      console.log('   Make sure both are running:');
      console.log('   - Backend: bun run dev');
      console.log('   - Blockchain: npx hardhat node');
    }
  }
}

debugPurchasePrice().catch(console.error);
