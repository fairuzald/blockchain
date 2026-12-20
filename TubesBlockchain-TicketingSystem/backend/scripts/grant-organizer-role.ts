import { ethers } from 'ethers';
import EventManagementABI from '../src/lib/blockchain/abis/EventManagement.json' assert { type: 'json' };

const RPC_URL = process.env.RPC_URL || process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545';
const EVENT_MANAGEMENT_ADDRESS = process.env.EVENT_MANAGEMENT_ADDRESS || '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';

// Account #0 - deployer with admin privileges
const ADMIN_ACCOUNT = {
  address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
  REDACTED,
};

// Account #16 - user account to grant role to
const USER_ACCOUNT = '0x2546BcD3c84621e976D8185a91A922aE77ECEc30';

async function grantOrganizerRole() {
  console.log('🔗 Connecting to blockchain...');
  console.log(`   RPC URL: ${RPC_URL}`);
  console.log(`   EventManagement: ${EVENT_MANAGEMENT_ADDRESS}`);
  
  // Connect to blockchain
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const adminWallet = new ethers.Wallet(ADMIN_ACCOUNT.privateKey, provider);
  
  // Get EventManagement contract
  const contract = new ethers.Contract(
    EVENT_MANAGEMENT_ADDRESS,
    EventManagementABI.abi,
    adminWallet
  );

  console.log('\n📋 Granting ORGANIZER_ROLE...');
  console.log(`   Admin: ${ADMIN_ACCOUNT.address}`);
  console.log(`   User:  ${USER_ACCOUNT}`);

  try {
    // Get ORGANIZER_ROLE constant
    const ORGANIZER_ROLE = await contract.ORGANIZER_ROLE();
    console.log(`   Role Hash: ${ORGANIZER_ROLE}`);

    // Check if user already has the role
    const hasRole = await contract.hasRole(ORGANIZER_ROLE, USER_ACCOUNT);
    
    if (hasRole) {
      console.log('\n✅ User already has ORGANIZER_ROLE!');
      return;
    }

    // Grant the role
    console.log('\n🔄 Granting role...');
    const tx = await contract.grantRole(ORGANIZER_ROLE, USER_ACCOUNT);
    console.log(`   Transaction: ${tx.hash}`);
    
    console.log('   Waiting for confirmation...');
    await tx.wait();

    console.log('\n✅ ORGANIZER_ROLE granted successfully!');

    // Verify
    const hasRoleAfter = await contract.hasRole(ORGANIZER_ROLE, USER_ACCOUNT);
    console.log(`   Verification: ${hasRoleAfter ? '✅ Confirmed' : '❌ Failed'}`);

  } catch (error: any) {
    console.error('\n❌ Error granting role:');
    console.error(`   ${error.message}`);
    throw error;
  }
}

// Run the script
grantOrganizerRole()
  .then(() => {
    console.log('\n✅ Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });
