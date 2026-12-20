import dotenv from 'dotenv';
import { ethers } from 'ethers';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const EVENT_MANAGEMENT_ABI = [
  'function ORGANIZER_ROLE() view returns (bytes32)',
  'function grantRole(bytes32 role, address account)',
  'function hasRole(bytes32 role, address account) view returns (bool)',
];

async function main() {
  const targetAddress = process.argv[2];

  if (!targetAddress || !ethers.isAddress(targetAddress)) {
    console.error(
      'Usage: npx hardhat run scripts/grantRole.ts --network localhost -- <wallet_address>'
    );
    console.error('Or set TARGET_ADDRESS environment variable');
    process.exit(1);
  }

  const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || 'http://127.0.0.1:8545';
  const provider = new ethers.JsonRpcProvider(rpcUrl);

  // Use deployer private key or first Hardhat account
  const deployerPrivateKey =
    process.env.DEPLOYER_PRIVATE_KEY ||
    'REDACTED'; // Hardhat account #0

  const signer = new ethers.Wallet(deployerPrivateKey, provider);

  const eventManagementAddress =
    process.env.EVENT_MANAGEMENT_ADDRESS ||
    '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9';

  console.log('🔑 Granting ORGANIZER_ROLE...');
  console.log(`   Contract: ${eventManagementAddress}`);
  console.log(`   Target:   ${targetAddress}`);
  console.log(`   Signer:   ${await signer.getAddress()}`);

  const eventManagement = new ethers.Contract(
    eventManagementAddress,
    EVENT_MANAGEMENT_ABI,
    signer
  );

  const ORGANIZER_ROLE = await eventManagement.ORGANIZER_ROLE();
  console.log(`   Role:     ${ORGANIZER_ROLE}`);

  // Check if already has role
  const hasRole = await eventManagement.hasRole(ORGANIZER_ROLE, targetAddress);
  if (hasRole) {
    console.log('✅ Address already has ORGANIZER_ROLE!');
    return;
  }

  // Grant the role
  const tx = await eventManagement.grantRole(ORGANIZER_ROLE, targetAddress);
  console.log(`   Tx Hash:  ${tx.hash}`);

  await tx.wait();
  console.log('✅ ORGANIZER_ROLE granted successfully!');

  // Verify
  const hasRoleNow = await eventManagement.hasRole(
    ORGANIZER_ROLE,
    targetAddress
  );
  console.log(`   Verified: ${hasRoleNow ? 'Yes' : 'No'}`);
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
