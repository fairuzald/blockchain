import { ethers } from 'ethers';

const ORACLE_PRIVATE_KEY = process.env.ORACLE_PRIVATE_KEY;

if (!ORACLE_PRIVATE_KEY) {
  throw new Error('ORACLE_PRIVATE_KEY not set in environment variables');
}

const wallet = new ethers.Wallet(ORACLE_PRIVATE_KEY);

export interface TaxDataPayload {
  taxRate: number;
  region: string;
  timestamp: number;
}

export async function signTaxData(payload: TaxDataPayload): Promise<string> {
  const messageHash = ethers.solidityPackedKeccak256(
    ['uint256', 'string', 'uint256'],
    [payload.taxRate, payload.region, payload.timestamp]
  );

  const signature = await wallet.signMessage(ethers.getBytes(messageHash));

  // Validate signature length (should be 132 chars = 0x + 130 hex chars = 65 bytes)
  if (signature.length !== 132) {
    console.error(`❌ Invalid signature length: ${signature.length} (expected 132)`);
    console.error(`   Signature: ${signature}`);
  } else {
    console.log(`✅ Oracle signature generated (${signature.length} chars / 65 bytes)`);
  }

  return signature;
}

export function getOracleAddress(): string {
  return wallet.address;
}

export function verifySignature(
  payload: TaxDataPayload,
  signature: string
): string {
  const messageHash = ethers.solidityPackedKeccak256(
    ['uint256', 'string', 'uint256'],
    [payload.taxRate, payload.region, payload.timestamp]
  );

  const recoveredAddress = ethers.verifyMessage(
    ethers.getBytes(messageHash),
    signature
  );

  return recoveredAddress;
}
