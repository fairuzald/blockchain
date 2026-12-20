const hre = require("hardhat");

async function main() {
  const eventManagementAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  const userAddress = "0x2546BcD3c84621e976D8185a91A922aE77ECEc30";

  console.log("Granting ORGANIZER_ROLE to:", userAddress);
  console.log("EventManagement contract:", eventManagementAddress);

  // Get the contract using account #0 (deployer with admin rights)
  const EventManagement = await hre.ethers.getContractAt("EventManagement", eventManagementAddress);

  // Get the ORGANIZER_ROLE constant
  const ORGANIZER_ROLE = await EventManagement.ORGANIZER_ROLE();
  console.log("\nORGANIZER_ROLE:", ORGANIZER_ROLE);

  // Check if user already has the role
  const hasRole = await EventManagement.hasRole(ORGANIZER_ROLE, userAddress);
  console.log("User already has ORGANIZER_ROLE:", hasRole);

  if (hasRole) {
    console.log("\n✅ User already has ORGANIZER_ROLE! No action needed.");
    return;
  }

  // Grant the role
  console.log("\nGranting ORGANIZER_ROLE...");
  const tx = await EventManagement.grantRole(ORGANIZER_ROLE, userAddress);
  console.log("Transaction hash:", tx.hash);
  
  console.log("Waiting for confirmation...");
  await tx.wait();

  console.log("\n✅ ORGANIZER_ROLE granted successfully!");

  // Verify
  const hasRoleAfter = await EventManagement.hasRole(ORGANIZER_ROLE, userAddress);
  console.log("Verification - User has ORGANIZER_ROLE:", hasRoleAfter);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
