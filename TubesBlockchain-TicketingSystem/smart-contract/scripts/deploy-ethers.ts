import hre from "hardhat";

async function main() {
    console.log("Starting deployment...\n");

    const [deployer] = await hre.ethers.getSigners();

    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

    console.log("⚠️  IMPORTANT: Set the oracle signer address before deploying!");
    console.log("You can set it via environment variable: ORACLE_SIGNER_ADDRESS=0x...\n");

    const oracleSignerAddress = process.env.ORACLE_SIGNER_ADDRESS || deployer.address;
    console.log(`Using Oracle Signer Address: ${oracleSignerAddress}\n`);

    // Deploy PriceOracle
    console.log("📝 Deploying PriceOracle...");
    const PriceOracle = await hre.ethers.getContractFactory("PriceOracle");
    const priceOracle = await PriceOracle.deploy(oracleSignerAddress);
    await priceOracle.waitForDeployment();
    const priceOracleAddress = await priceOracle.getAddress();
    console.log(`✅ PriceOracle deployed to: ${priceOracleAddress}`);

    // Deploy EventManagement
    console.log("\n📝 Deploying EventManagement...");
    const EventManagement = await hre.ethers.getContractFactory("EventManagement");
    const eventManagement = await EventManagement.deploy(priceOracleAddress);
    await eventManagement.waitForDeployment();
    const eventManagementAddress = await eventManagement.getAddress();
    console.log(`✅ EventManagement deployed to: ${eventManagementAddress}`);

    // Deploy EventTicket
    console.log("\n📝 Deploying EventTicket...");
    const EventTicket = await hre.ethers.getContractFactory("EventTicket");
    const eventTicket = await EventTicket.deploy(eventManagementAddress);
    await eventTicket.waitForDeployment();
    const eventTicketAddress = await eventTicket.getAddress();
    console.log(`✅ EventTicket deployed to: ${eventTicketAddress}`);

    // Link EventTicket to EventManagement
    console.log("\n🔗 Linking EventTicket to EventManagement...");
    const tx = await eventManagement.setTicketContract(eventTicketAddress);
    await tx.wait();
    console.log("✅ Contracts linked successfully");

    console.log("\n📋 Deployment Summary:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`PriceOracle:      ${priceOracleAddress}`);
    console.log(`EventManagement:  ${eventManagementAddress}`);
    console.log(`EventTicket:      ${eventTicketAddress}`);
    console.log(`Oracle Signer:    ${oracleSignerAddress}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    console.log("💾 Saving deployment addresses...");

    const deploymentInfo = {
        network: (await hre.ethers.provider.getNetwork()).name,
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        contracts: {
            PriceOracle: priceOracleAddress,
            EventManagement: eventManagementAddress,
            EventTicket: eventTicketAddress,
        },
        config: {
            oracleSigner: oracleSignerAddress,
        },
    };

    const fs = await import("fs");
    const path = await import("path");

    const deploymentsDir = path.join(__dirname, "../deployments");
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir);
    }

    const networkName = (await hre.ethers.provider.getNetwork()).name;
    const filename = `deployment-${networkName}-${Date.now()}.json`;
    fs.writeFileSync(
        path.join(deploymentsDir, filename),
        JSON.stringify(deploymentInfo, null, 2)
    );

    console.log(`✅ Deployment info saved to: deployments/${filename}\n`);

    console.log("🎉 Deployment completed successfully!\n");

    console.log("📌 Next Steps:");
    console.log("1. Copy the contract addresses above to backend/.env:");
    console.log(`   EVENT_MANAGEMENT_ADDRESS=${eventManagementAddress}`);
    console.log(`   EVENT_TICKET_ADDRESS=${eventTicketAddress}`);
    console.log(`   PRICE_ORACLE_ADDRESS=${priceOracleAddress}`);
    console.log("\n2. Start your backend:");
    console.log("   cd docker && docker compose up\n");

    return { priceOracle, eventManagement, eventTicket };
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
