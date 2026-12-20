import { ethers } from 'ethers';

console.log('🔐 Generating Oracle Wallet...\n');

const wallet = ethers.Wallet.createRandom();

console.log('✅ Oracle Wallet Generated Successfully!\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📍 Address:', wallet.address);
console.log('🔑 Private Key:', wallet.privateKey);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('⚠️  CRITICAL SECURITY WARNINGS:\n');
console.log('1. 🚨 NEVER commit the private key to git');
console.log('2. 🚨 NEVER share the private key with anyone');
console.log('3. 🚨 NEVER expose it in your code or logs');
console.log('4. ✅ Store it securely in environment variables\n');

console.log('📝 Next Steps:\n');
console.log('1. Add to backend/.env:');
console.log(`   ORACLE_PRIVATE_KEY=${wallet.privateKey}\n`);

console.log('2. Use this address when deploying smart contracts:');
console.log(`   npm run deploy -- --oracle-signer ${wallet.address}\n`);

console.log('   Or set as environment variable:');
console.log(`   export ORACLE_SIGNER_ADDRESS=${wallet.address}\n`);

console.log('3. In your smart contract deployment, pass this address to PriceOracle constructor\n');

console.log('4. Verify the oracle address matches:');
console.log('   - In smart contract: await priceOracle.oracleSigner()');
console.log('   - In backend oracle: GET http://localhost:3001/api/oracle/info\n');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('💡 Tip: Save this output somewhere safe, then clear your terminal history!\n');
