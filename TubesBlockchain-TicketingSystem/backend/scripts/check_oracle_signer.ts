import { ethers } from "ethers";
import EventManagementABI from "../src/lib/blockchain/abis/EventManagement.json";
import PriceOracleABI from "../src/lib/blockchain/abis/PriceOracle.json";

async function main() {
    console.log("Checking Oracle Signer Configuration...");

    const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || "http://localhost:8545";
    console.log(`RPC URL: ${rpcUrl}`);
    
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    
    try {
        const net = await provider.getNetwork();
        console.log(`Connected to network: ${net.name} (${net.chainId})`);
    } catch (e) {
        console.error("Failed to connect to JSON-RPC provider. Is Docker running?");
        console.error(e);
        process.exit(1);
    }

    const eventManagementAddress = process.env.EVENT_MANAGEMENT_ADDRESS;
    console.log(`EventManagement Address (from env): ${eventManagementAddress}`);

    if (!eventManagementAddress || eventManagementAddress === "0x0000000000000000000000000000000000000000") {
        console.error("EVENT_MANAGEMENT_ADDRESS is not set correctly in env.");
        return;
    }

    const eventManagement = new ethers.Contract(eventManagementAddress, EventManagementABI.abi, provider);
    
    let priceOracleAddress;
    try {
        priceOracleAddress = await eventManagement.priceOracle();
        console.log(`PriceOracle Address (from contract): ${priceOracleAddress}`);
    } catch (e) {
        console.error("Failed to fetch PriceOracle address from EventManagement.");
        console.error(e);
        return;
    }

    const priceOracle = new ethers.Contract(priceOracleAddress, PriceOracleABI.abi, provider);
    
    let onChainSigner;
    try {
        onChainSigner = await priceOracle.oracleSigner();
        console.log(`\n[ON-CHAIN] Oracle Signer: ${onChainSigner}`);
    } catch (e) {
        console.error("Failed to fetch oracleSigner from PriceOracle.");
        console.error(e);
        return;
    }

    const envPrivateKey = process.env.ORACLE_PRIVATE_KEY;
    if (!envPrivateKey) {
        console.error("\n[ENV] ORACLE_PRIVATE_KEY is missing!");
    } else {
        try {
            const wallet = new ethers.Wallet(envPrivateKey);
            console.log(`[ENV] Configured Signer:  ${wallet.address}`);
            
            if (wallet.address.toLowerCase() === onChainSigner.toLowerCase()) {
                console.log("\n✅ MATCH: The configured private key matches the on-chain oracle signer.");
            } else {
                console.error("\n❌ MISMATCH: The configured private key DOES NOT match the on-chain oracle signer.");
                console.error("Creating events will fail with 'InvalidOracleData'.");
                console.error("Fix: Update ORACLE_PRIVATE_KEY in backend/.env to the private key of " + onChainSigner);
            }
        } catch (e) {
            console.error("[ENV] Invalid ORACLE_PRIVATE_KEY format.");
        }
    }
}

main();
