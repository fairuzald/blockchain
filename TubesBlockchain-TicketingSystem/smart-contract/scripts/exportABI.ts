import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import hre from "hardhat";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
    console.log("Exporting ABIs for frontend integration...\n");

    const contracts = ["PriceOracle", "EventManagement", "EventTicket"];

    const abiDir = path.join(__dirname, "../abi");
    if (!fs.existsSync(abiDir)) {
        fs.mkdirSync(abiDir, { recursive: true });
    }

    for (const contractName of contracts) {
        console.log(`📝 Exporting ${contractName}...`);

        const artifact = await hre.artifacts.readArtifact(contractName);

        const abiPath = path.join(abiDir, `${contractName}.json`);
        fs.writeFileSync(abiPath, JSON.stringify(artifact.abi, null, 2));

        const fullArtifactPath = path.join(abiDir, `${contractName}.full.json`);
        fs.writeFileSync(fullArtifactPath, JSON.stringify(artifact, null, 2));

        console.log(`   ✅ ABI exported to: abi/${contractName}.json`);
        console.log(`   ✅ Full artifact exported to: abi/${contractName}.full.json`);
    }

    console.log("\n🎉 All ABIs exported successfully!");

    console.log("\n📌 Files created:");
    console.log("   - abi/PriceOracle.json");
    console.log("   - abi/EventManagement.json");
    console.log("   - abi/EventTicket.json");
    console.log("   - abi/*.full.json (contains bytecode and metadata)\n");

    console.log("💡 You can now import these ABIs in your frontend:");
    console.log('   import PriceOracleABI from "./abi/PriceOracle.json"');
    console.log('   import EventManagementABI from "./abi/EventManagement.json"');
    console.log('   import EventTicketABI from "./abi/EventTicket.json"\n');
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
