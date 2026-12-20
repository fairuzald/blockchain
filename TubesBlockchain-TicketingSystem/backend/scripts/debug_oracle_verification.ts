import { ethers } from "ethers";
import PriceOracleABI from "../src/lib/blockchain/abis/PriceOracle.json";
import EventManagementABI from "../src/lib/blockchain/abis/EventManagement.json";

async function main() {
    console.log("Debugging Oracle Verification...");

    const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || "http://localhost:8545";
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    // Get EventManagement to get PriceOracle
    const emAddress = process.env.EVENT_MANAGEMENT_ADDRESS;
    if (!emAddress) throw new Error("EVENT_MANAGEMENT_ADDRESS missing");

    const em = new ethers.Contract(emAddress, EventManagementABI.abi, provider);
    const poAddress = await em.priceOracle();
    console.log(`PriceOracle: ${poAddress}`);

    const po = new ethers.Contract(poAddress, PriceOracleABI.abi, provider);

    const privateKey = process.env.ORACLE_PRIVATE_KEY;
    if (!privateKey) throw new Error("ORACLE_PRIVATE_KEY missing");
    const wallet = new ethers.Wallet(privateKey);
    console.log(`Off-chain Signer: ${wallet.address}`);

    const onChainSigner = await po.oracleSigner();
    console.log(`On-chain Signer:  ${onChainSigner}`);

    if (wallet.address.toLowerCase() !== onChainSigner.toLowerCase()) {
        console.error("CRITICAL: Signer mismatch!");
        return;
    }

    // TEST CASE 1: Standard Integrity (taxRate = 10)
    const payload1 = {
        taxRate: 10,
        region: "DKI_Jakarta",
        timestamp: Math.floor(Date.now() / 1000)
    };
    
    console.log(`\nTest Case 1: TaxRate = ${payload1.taxRate}`);
    const hash1 = ethers.solidityPackedKeccak256(
        ['uint256', 'string', 'uint256'],
        [payload1.taxRate, payload1.region, payload1.timestamp]
    );
    // ethers.solidityPackedKeccak256 outputs the hash of the packed data
    // verification needs signature of the hash
    
    const sig1 = await wallet.signMessage(ethers.getBytes(hash1));
    console.log(`Signature: ${sig1.slice(0, 20)}...`);

    try {
        const isValid = await po.verifyTaxData(
            payload1.taxRate,
            payload1.region,
            payload1.timestamp,
            sig1
        );
        console.log(`✅ Verification Result: ${isValid}`);
    } catch (e) {
        console.error(`❌ Verification Reverted: ${e.message}`);
        // If it reverts with InvalidOracleData, we know why.
        // Actually verifyTaxData returns bool? 
        // No, verifyTaxData DOES REVERT if expired.
        // It returns bool if signer matches. 
        // WAIT: PriceOracle.sol: returns true/false.
        // BUT EventManagement.sol reverts if it returns false.
        // So here we expect it to return true.
    }
    
    // TEST CASE 2: Float (taxRate = 10.0)
    const payload2 = {
        taxRate: 10.0,
        region: "DKI_Jakarta",
        timestamp: Math.floor(Date.now() / 1000) + 1
    };
    console.log(`\nTest Case 2: TaxRate = ${payload2.taxRate} (Float 10.0)`);
    const hash2 = ethers.solidityPackedKeccak256(
        ['uint256', 'string', 'uint256'],
        [payload2.taxRate, payload2.region, payload2.timestamp]
    );
    const sig2 = await wallet.signMessage(ethers.getBytes(hash2));
    const isValid2 = await po.verifyTaxData(
        payload2.taxRate,
        payload2.region,
        payload2.timestamp,
        sig2
    );
    console.log(`✅ Verification Result: ${isValid2}`);

    // TEST CASE 3: Basis Points? (Sign 10, Verify 1000)
    console.log(`\nTest Case 3: Mismatch (Sign 10, Verify 1000)`);
    // Reuse sig1 (Signed 10)
    // Verify 1000
    const isValid3 = await po.verifyTaxData(
        1000,
        payload1.region,
        payload1.timestamp,
        sig1
    );
    console.log(`❓ Verification Result: ${isValid3}`);
}

main();
