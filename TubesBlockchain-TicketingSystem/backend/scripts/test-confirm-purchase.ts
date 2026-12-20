/**
 * Test script to manually confirm a purchase
 * Usage: bun run scripts/test-confirm-purchase.ts <txHash> <eventId> <tierId>
 */

import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

async function testConfirmPurchase() {
  const args = process.argv.slice(2);

  if (args.length < 3) {
    console.error('Usage: bun run scripts/test-confirm-purchase.ts <txHash> <eventId> <tierId>');
    console.error('Example: bun run scripts/test-confirm-purchase.ts 0x123... evt_abc tier_xyz');
    process.exit(1);
  }

  const [txHash, eventId, tierId] = args;

  console.log('🧪 Testing Purchase Confirmation\n');
  console.log('TX Hash:', txHash);
  console.log('Event ID:', eventId);
  console.log('Tier ID:', tierId);
  console.log('');

  try {
    console.log('📤 Sending request to backend...\n');

    const response = await axios.post(
      `${BACKEND_URL}/api/tickets/confirm-purchase`,
      {
        txHash,
        eventId,
        tierId,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('✅ Success!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
  } catch (error: any) {
    console.error('❌ Error:', error.message);

    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    }

    console.error('\n💡 Check backend logs for detailed error information');
  }
}

testConfirmPurchase();
