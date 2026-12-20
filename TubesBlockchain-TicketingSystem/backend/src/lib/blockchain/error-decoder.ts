import { ethers } from 'ethers';

// Custom error signatures from Errors.sol
const ERROR_SIGNATURES: Record<string, string> = {
  '0x82b42900': 'Unauthorized()',
  '0x6d07e3f0': 'Unauthorized()',
  '0x8358abad': 'EventNotActive()',
  '0x27f83705': 'EventDatePassed()',
  '0x0f45b810': 'EventDateMustBeInFuture()',
  '0x2cd0ac1a': 'InvalidEventDates()',
  '0x08e8e5b1': 'InvalidTierConfiguration()',
  '0x634d8e1a': 'InvalidAccessCode()',
  '0xabb4bd7f': 'WithdrawalNotAllowed()',
  '0x4e23ca0c': 'NoFundsToWithdraw()',
  '0x356680b7': 'InsufficientPayment()',
  '0x00a08c24': 'TicketAlreadyUsed()',
  '0x8a164f63': 'CapacityExceeded()',
  '0x2c5211c6': 'InvalidQuantity()',
  '0xf80dbaea': 'NotTicketOwner()',
  '0x6fe60a7c': 'NotListed()',
  '0xd92e233d': 'TicketUsed()',
  '0x9c7a7e1c': 'EventNotCancelled()',
  '0xfb6d7f4e': 'RefundAlreadyClaimed()',
  '0x0605fbd8': 'IncorrectEvent()',
  '0xf9f7bf66': 'PriceMustMatchOriginal()',
  '0x1f4c2a1e': 'InvalidOracleData()',
  '0x8baa579f': 'DataExpired()',
  '0xf1bccc72': 'InvalidSignatureLength()', // ← Added
  '0xe2517d3f': 'AccessControlUnauthorizedAccount(address,bytes32)',
  '0xf92ee8a9': 'AccessControlBadConfirmation()',
};

/**
 * Decode contract error from revert data
 */
export function decodeContractError(errorData: string): string {
  if (!errorData || errorData === '0x') {
    return 'Unknown error (no revert data)';
  }

  // Extract error signature (first 4 bytes / 10 characters including 0x)
  const errorSig = errorData.slice(0, 10);
  
  const errorName = ERROR_SIGNATURES[errorSig];
  
  if (errorName) {
    // If error has parameters, try to decode them
    if (errorName.includes('(') && errorData.length > 10) {
      const paramData = '0x' + errorData.slice(10);
      
      // AccessControlUnauthorizedAccount(address,bytes32)
      if (errorSig === '0xe2517d3f') {
        try {
          const decoded = ethers.AbiCoder.defaultAbiCoder().decode(
            ['address', 'bytes32'],
            paramData
          );
          return `AccessControlUnauthorizedAccount(account: ${decoded[0]}, role: ${decoded[1]})`;
        } catch {
          return errorName;
        }
      }
      
      return errorName;
    }
    
    return errorName;
  }

  return `Unknown error (${errorSig})`;
}

/**
 * Wrap contract calls with error decoding
 */
export async function safeContractCall<T>(
  fn: () => Promise<T>,
  context?: string
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorMsg = decodeContractError(error.data || error.error?.data?.data || '0x');
    
    const contextMsg = context ? `[${context}] ` : '';
    console.error(`${contextMsg}Contract error: ${errorMsg}`);
    
    if (error.data) {
      console.error(`  Raw error data: ${error.data}`);
    }
    
    throw new Error(`${contextMsg}${errorMsg}`);
  }
}
