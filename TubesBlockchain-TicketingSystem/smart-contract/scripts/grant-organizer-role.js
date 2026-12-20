import hre from 'hardhat';

async function main() {
  const eventManagementAddress =
    process.env.EVENT_MANAGEMENT_ADDRESS ||
    '0xe7f1725e7734ce288f8367e1bb143e90bb3f0512';
  const userAddress = '0x976ea74026e726554db657fa54763abd0c3a0aa9';

  console.log('Granting ORGANIZER_ROLE to:', userAddress);
  console.log('EventManagement contract:', eventManagementAddress);

  // Get the contract using account #0 (deployer with admin rights)
  const EventManagement = await hre.ethers.getContractAt(
    'EventManagement',
    eventManagementAddress
  );

  // Get the ORGANIZER_ROLE constant
  const ORGANIZER_ROLE = await EventManagement.ORGANIZER_ROLE();
  console.log('\nORGANIZER_ROLE:', ORGANIZER_ROLE);

  // Check if user already has the role
  const hasRole = await EventManagement.hasRole(ORGANIZER_ROLE, userAddress);
  console.log('User already has ORGANIZER_ROLE:', hasRole);

  if (hasRole) {
    console.log('\n✅ User already has ORGANIZER_ROLE! No action needed.');
    return;
  }

  // Grant the role
  console.log('\nGranting ORGANIZER_ROLE...');
  const tx = await EventManagement.grantRole(ORGANIZER_ROLE, userAddress);
  console.log('Transaction hash:', tx.hash);

  console.log('Waiting for confirmation...');
  await tx.wait();

  console.log('\n✅ ORGANIZER_ROLE granted successfully!');

  // Verify
  const hasRoleAfter = await EventManagement.hasRole(
    ORGANIZER_ROLE,
    userAddress
  );
  console.log('Verification - User has ORGANIZER_ROLE:', hasRoleAfter);
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
