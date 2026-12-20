// Quick script to check blockchain tier price
import { ethers } from 'ethers';

const EVENT_MANAGEMENT_ABI = [
  'function getTier(uint256 eventId, uint256 tierId) external view returns (tuple(string name, uint8 tierType, uint256 price, uint256 capacity, uint256 sold))',
];

async function checkPrice() {
  const provider = new ethers.JsonRpcProvider('http://localhost:8545');

  const eventManagement = new ethers.Contract(
    '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
    EVENT_MANAGEMENT_ABI,
    provider
  );

  console.log('🔍 Checking Blockchain Tier Price\n');
  console.log('Event ID (blockchain): 0');
  console.log('Tier ID (blockchain): 0 (first tier)\n');

  try {
    const tier = await eventManagement.getTier(0, 0);

    console.log('Tier Name:', tier.name);
    console.log('Type:', tier.tierType === 0 ? 'STANDING' : 'SEATED');
    console.log('Price (wei):', tier.price.toString());
    console.log('Price (ETH):', ethers.formatEther(tier.price));
    console.log('Capacity:', tier.capacity.toString());
    console.log('Sold:', tier.sold.toString());
    console.log('\n💰 To buy 1 ticket, send:', ethers.formatEther(tier.price), 'ETH');
    console.log('💰 To buy 1 ticket (wei):', tier.price.toString());

    // Compare with database price
    console.log('\n📊 COMPARISON:');
    console.log('Database price: 0.05 ETH (50000000000000000 wei)');
    console.log('Blockchain price:', ethers.formatEther(tier.price), 'ETH (' + tier.price.toString() + ' wei)');
    console.log('User sent: 0.5 ETH (500000000000000000 wei)');

    const dbPrice = BigInt('50000000000000000');
    const blockchainPrice = tier.price;
    const userSent = BigInt('500000000000000000');

    if (blockchainPrice > userSent) {
      console.log('\n❌ INSUFFICIENT PAYMENT!');
      console.log('Blockchain expects:', ethers.formatEther(blockchainPrice), 'ETH');
      console.log('User sent:', ethers.formatEther(userSent), 'ETH');
      console.log('Missing:', ethers.formatEther(blockchainPrice - userSent), 'ETH');
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkPrice();
