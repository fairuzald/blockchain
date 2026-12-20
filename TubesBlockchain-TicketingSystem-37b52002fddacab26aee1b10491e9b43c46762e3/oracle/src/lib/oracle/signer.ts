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

/**
 * Sign tax data using the oracle's private key
 * This signature will be verified on-chain by the PriceOracle smart contract
 *
 * The signing process:
 * 1. Create a hash of the data (taxRate, region, timestamp)
 * 2. Sign the hash with the oracle's private key
 * 3. Return the signature
 *
 * The smart contract will use ecrecover to verify this signature matches
 * the trusted oracle signer address
 */
export async function signTaxData(payload: TaxDataPayload): Promise<string> {
  const messageHash = ethers.solidityPackedKeccak256(
    ['uint256', 'string', 'uint256'],
    [payload.taxRate, payload.region, payload.timestamp]
  );

  const signature = await wallet.signMessage(ethers.getBytes(messageHash));

  return signature;
}

/**
 * Get the oracle's public address
 * This address must match the one set in the PriceOracle smart contract
 */
export function getOracleAddress(): string {
  return wallet.address;
}

/**
 * Verify a signature (for testing purposes)
 */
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
