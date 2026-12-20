import hre from "hardhat";

/**
 * Setup script for local development
 * This script:
 * 1. Deploys all contracts
 * 2. Sets up test accounts with roles
 * 3. Creates a sample event
 * 4. Exports configuration for frontend
 */

async function main() {
  console.log("🚀 Setting up local development environment...\n");

  if (!(hre as any).viem) {
    (hre as any).viem = await import("./viem-shim").then((m) =>
      m.createViemShim(hre)
    );
  }
  const wallets = await (hre as any).viem.getWalletClients();
  const publicClient = await (hre as any).viem.getPublicClient();

  const [deployer, oracleSigner, organizer, buyer, venueStaff] = wallets;

  console.log("👥 Using accounts:");
  console.log(`   Deployer:      ${deployer.account.address}`);
  console.log(`   Oracle Signer: ${oracleSigner.account.address}`);
  console.log(`   Organizer:     ${organizer.account.address}`);
  console.log(`   Buyer:         ${buyer.account.address}`);
  console.log(`   Venue Staff:   ${venueStaff.account.address}\n`);

  // 1. Deploy contracts
  console.log("📝 Deploying contracts...");
  const priceOracle = await hre.viem.deployContract("PriceOracle", [
    oracleSigner.account.address,
  ]);
  console.log(`   ✅ PriceOracle: ${priceOracle.address}`);

  const eventManagement = await hre.viem.deployContract("EventManagement", [
    priceOracle.address,
  ]);
  console.log(`   ✅ EventManagement: ${eventManagement.address}`);

  const eventTicket = await hre.viem.deployContract("EventTicket", [
    eventManagement.address,
  ]);
  console.log(`   ✅ EventTicket: ${eventTicket.address}\n`);

  // 2. Link contracts
  console.log("🔗 Linking contracts...");
  await eventManagement.write.setTicketContract([eventTicket.address], {
    account: deployer.account,
  });
  console.log("   ✅ Contracts linked\n");

  // 3. Setup roles
  console.log("👥 Setting up roles...");
  const ORGANIZER_ROLE = await eventManagement.read.ORGANIZER_ROLE();

  await eventManagement.write.grantRole(
    [ORGANIZER_ROLE, organizer.account.address],
    {
      account: deployer.account,
    }
  );
  console.log(`   ✅ Granted ORGANIZER_ROLE to ${organizer.account.address}\n`);

  // 4. Save configuration
  console.log("💾 Saving configuration...");

  const config = {
    network: hre.network.name,
    timestamp: new Date().toISOString(),
    contracts: {
      PriceOracle: priceOracle.address,
      EventManagement: eventManagement.address,
      EventTicket: eventTicket.address,
    },
    accounts: {
      deployer: deployer.account.address,
      oracleSigner: oracleSigner.account.address,
      organizer: organizer.account.address,
      buyer: buyer.account.address,
      venueStaff: venueStaff.account.address,
    },
    roles: {
      ORGANIZER_ROLE: ORGANIZER_ROLE,
      ADMIN_ROLE: await eventManagement.read.ADMIN_ROLE(),
    },
  };

  const fs = await import("fs");
  const path = await import("path");

  // Save to smart-contract directory
  fs.writeFileSync(
    path.join(__dirname, "../local-config.json"),
    JSON.stringify(config, null, 2)
  );
  console.log("   ✅ Saved to smart-contract/local-config.json\n");

  // Save to frontend directory (if exists)
  const frontendConfigPath = path.join(
    __dirname,
    "../../frontend/config/contracts.json"
  );
  const frontendConfigDir = path.dirname(frontendConfigPath);

  if (fs.existsSync(path.join(__dirname, "../../frontend"))) {
    if (!fs.existsSync(frontendConfigDir)) {
      fs.mkdirSync(frontendConfigDir, { recursive: true });
    }
    fs.writeFileSync(frontendConfigPath, JSON.stringify(config, null, 2));
    console.log("   ✅ Saved to frontend/config/contracts.json\n");
  }

  console.log("✨ Setup complete!\n");

  console.log("📋 Quick Reference:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`PriceOracle:      ${priceOracle.address}`);
  console.log(`EventManagement:  ${eventManagement.address}`);
  console.log(`EventTicket:      ${eventTicket.address}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  console.log("🎯 Next Steps:");
  console.log("1. Export ABIs: npm run export-abi");
  console.log("2. Start your frontend with the contract addresses above");
  console.log("3. Use Metamask to connect with any of the test accounts\n");

  console.log("💡 Test Account Private Keys (for Metamask import):");
  console.log("   Copy from: npx hardhat node (when you run it)\n");

  return config;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
