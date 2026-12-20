import { ethers } from 'ethers';

/**
 * Normalize wallet address to lowercase (for consistent database storage)
 */
export function normalizeAddress(address: string): string {
  // Always return lowercase for consistent database queries
  // Checksummed addresses (mixed case) cause lookup mismatches
  return address.toLowerCase();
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
