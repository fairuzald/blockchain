import dotenv from 'dotenv';
import { ContractFactory, formatEther, JsonRpcProvider, Wallet } from 'ethers';
import fs from 'fs';
import hre from 'hardhat';
import path from 'path';
import { fileURLToPath } from 'url';

// In ESM, derive __dirname from import.meta.url
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the smart-contract/.env file
dotenv.config({ path: path.resolve(__dirname, '../.env') });

type DeployedContracts = {
  priceOracle: any;
  eventManagement: any;
  eventTicket: any;
};

async function maybeWaitForDeployment(contract: any) {
  if (!contract) return;
  if (typeof contract.waitForDeployment === 'function') {
    await contract.waitForDeployment();
  } else if (typeof contract.deployed === 'function') {
    await contract.deployed();
  }
}

async function main(): Promise<DeployedContracts> {
  console.log('Starting deployment...\n');

  // Connect to the JSON-RPC provider (url can be configured via .env)
  const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || 'http://127.0.0.1:8545';
  const provider = new JsonRpcProvider(rpcUrl);

  // Prefer an explicit private key for deploys when provided (useful for CI/local reproducibility)
  const deployerPrivateKey = process.env.DEPLOYER_PRIVATE_KEY;
  let signer: Wallet | any;
  let deployerAddress: string;

  if (deployerPrivateKey) {
    signer = new Wallet(deployerPrivateKey, provider);
    deployerAddress = await signer.getAddress();
    console.log('Using DEPLOYER_PRIVATE_KEY from .env');
  } else {
    const accounts = await provider.listAccounts();
    deployerAddress = accounts[0] as string;
    signer = (provider as any).getSigner
      ? (provider as any).getSigner(deployerAddress)
      : signer;
  }

  // Ensure deployerAddress is a string (guard for different provider implementations)
  if (!deployerAddress || typeof deployerAddress !== 'string') {
    if (signer && typeof (signer as any).getAddress === 'function') {
      deployerAddress = await (signer as any).getAddress();
    } else {
      throw new Error('Could not determine deployer address');
    }
  }

  console.log('Deploying contracts with account:', deployerAddress);

  const balance = await provider.getBalance(
    deployerAddress as unknown as string
  );
  console.log('Account balance:', formatEther(balance), 'ETH\n');

  const oracleSignerAddress =
    process.env.ORACLE_SIGNER_ADDRESS || deployerAddress;
  console.log(`Using Oracle Signer Address: ${oracleSignerAddress}\n`);

  console.log('📝 Deploying PriceOracle...');
  const PriceOracleArtifact = await hre.artifacts.readArtifact('PriceOracle');
  const PriceOracleFactory = new ContractFactory(
    PriceOracleArtifact.abi,
    PriceOracleArtifact.bytecode,
    signer
  );
  let currentNonce = await provider.getTransactionCount(deployerAddress);
  const priceOracle = await PriceOracleFactory.deploy(oracleSignerAddress, {
    nonce: currentNonce++,
  });
  await maybeWaitForDeployment(priceOracle);
  const priceOracleAddress =
    (priceOracle as any).target ?? (priceOracle as any).address;
  console.log(`✅ PriceOracle deployed to: ${priceOracleAddress}`);

  console.log('\n📝 Deploying EventManagement...');
  const EventManagementArtifact = await hre.artifacts.readArtifact(
    'EventManagement'
  );
  const EventManagementFactory = new ContractFactory(
    EventManagementArtifact.abi,
    EventManagementArtifact.bytecode,
    signer
  );
  const eventManagement = await EventManagementFactory.deploy(
    priceOracleAddress,
    { nonce: currentNonce++ }
  );
  await maybeWaitForDeployment(eventManagement);
  const eventManagementAddress =
    (eventManagement as any).target ?? (eventManagement as any).address;
  console.log(`✅ EventManagement deployed to: ${eventManagementAddress}`);

  console.log('\n📝 Deploying EventTicket...');
  const EventTicketArtifact = await hre.artifacts.readArtifact('EventTicket');
  const EventTicketFactory = new ContractFactory(
    EventTicketArtifact.abi,
    EventTicketArtifact.bytecode,
    signer
  );
  const eventTicket = await EventTicketFactory.deploy(eventManagementAddress, {
    nonce: currentNonce++,
  });
  await maybeWaitForDeployment(eventTicket);
  const eventTicketAddress =
    (eventTicket as any).target ?? (eventTicket as any).address;
  console.log(`✅ EventTicket deployed to: ${eventTicketAddress}`);

  console.log('\n🔗 Linking EventTicket to EventManagement...');
  console.log(`EventTicket address: ${eventTicketAddress}`);

  // Wait a bit to ensure all previous transactions are fully mined
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Refresh nonce and send linking transaction
  const linkTx = await (eventManagement as any).setTicketContract(
    eventTicketAddress,
    { nonce: currentNonce++ }
  );
  await linkTx.wait?.(1);
  console.log('✅ Contracts linked successfully');

  console.log('\n👥 Setting up roles...');

  const ORGANIZER_ROLE = await (eventManagement as any).ORGANIZER_ROLE();
  const ADMIN_ROLE = await (eventManagement as any).ADMIN_ROLE();

  console.log('   - Deployer already has DEFAULT_ADMIN_ROLE and ADMIN_ROLE');

  const networkName =
    hre.network?.name || process.env.HARDHAT_NETWORK || 'localhost';

  console.log('\n📋 Deployment Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`PriceOracle:      ${priceOracleAddress}`);
  console.log(`EventManagement:  ${eventManagementAddress}`);
  console.log(`EventTicket:      ${eventTicketAddress}`);
  console.log(`Oracle Signer:    ${oracleSignerAddress}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('💾 Saving deployment addresses...');

  const deploymentInfo = {
    network: networkName,
    deployer: deployerAddress,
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

  const deploymentsDir = path.join(__dirname, '../deployments');
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const filename = `deployment-${networkName}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentsDir, filename),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log(`✅ Deployment info saved to: deployments/${filename}\n`);

  console.log('🎉 Deployment completed successfully!\n');

  return { priceOracle, eventManagement, eventTicket };
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
