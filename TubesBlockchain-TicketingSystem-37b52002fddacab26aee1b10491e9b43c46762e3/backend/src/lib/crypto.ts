import { ethers } from 'ethers';

/**
 * Normalize wallet address to lowercase with checksum
 */
export function normalizeAddress(address: string): string {
  try {
    return ethers.getAddress(address.toLowerCase());
  } catch {
    return address.toLowerCase();
  }
}

/**
 * Verify a signed message and recover the signer's address
 */
export function verifySignedMessage(
  message: string,
  signature: string
): string | null {
  try {
    const recoveredAddress = ethers.verifyMessage(message, signature);
    return normalizeAddress(recoveredAddress);
  } catch {
    return null;
  }
}
