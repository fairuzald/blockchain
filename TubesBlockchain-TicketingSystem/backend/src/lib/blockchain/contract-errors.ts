/**
 * Complete Contract Error Decoder
 * Generated from Errors.sol - All error selectors are calculated correctly
 */

export interface ErrorInfo {
  name: string;
  signature: string;
  message: string;
  category: 'EVENT' | 'TICKET' | 'AUTH' | 'PAYMENT' | 'VENUE' | 'ORACLE';
}

/**
 * ACTUAL error selectors from your smart contracts
 * Generated using keccak256(errorSignature)
 */
export const CONTRACT_ERRORS: Record<string, ErrorInfo> = {
  // Auth errors
  '0x82b42900': {
    name: 'Unauthorized',
    signature: 'Unauthorized()',
    message: 'You do not have permission to perform this action',
    category: 'AUTH',
  },

  // Event errors
  '0x0f0c1bc8': {
    name: 'EventNotActive',
    signature: 'EventNotActive()',
    message: 'This event is not active, has been cancelled, or sales have not started',
    category: 'EVENT',
  },
  '0x164db5b8': {
    name: 'EventDatePassed',
    signature: 'EventDatePassed()',
    message: 'Event date has already passed',
    category: 'EVENT',
  },
  '0x5dc9f335': {
    name: 'EventDateMustBeInFuture',
    signature: 'EventDateMustBeInFuture()',
    message: 'Event start date must be in the future',
    category: 'EVENT',
  },
  '0x6d07e3f0': {
    name: 'InvalidEventDates',
    signature: 'InvalidEventDates()',
    message: 'Event end date must be after start date',
    category: 'EVENT',
  },
  '0xbb1f270d': {
    name: 'EventNotCancelled',
    signature: 'EventNotCancelled()',
    message: 'This action can only be performed on cancelled events',
    category: 'EVENT',
  },

  // Tier configuration errors
  '0xadf8131b': {
    name: 'InvalidTierConfiguration',
    signature: 'InvalidTierConfiguration()',
    message: 'Invalid tier configuration - check capacity and pricing',
    category: 'EVENT',
  },

  // Payment errors
  '0xcd1c8867': {
    name: 'InsufficientPayment',
    signature: 'InsufficientPayment()',
    message: 'Insufficient payment - the amount sent does not match the total ticket price',
    category: 'PAYMENT',
  },
  '0x4134ed3a': {
    name: 'WithdrawalNotAllowed',
    signature: 'WithdrawalNotAllowed()',
    message: 'Withdrawal not allowed - event must be completed and grace period passed',
    category: 'PAYMENT',
  },
  '0x67e3990d': {
    name: 'NoFundsToWithdraw',
    signature: 'NoFundsToWithdraw()',
    message: 'No funds available to withdraw',
    category: 'PAYMENT',
  },
  '0x7697c5dd': {
    name: 'RefundAlreadyClaimed',
    signature: 'RefundAlreadyClaimed()',
    message: 'Refund has already been claimed for this ticket',
    category: 'PAYMENT',
  },

  // Ticket errors
  '0x9ff41fe0': {
    name: 'CapacityExceeded',
    signature: 'CapacityExceeded()',
    message: 'Not enough tickets available - tier capacity exceeded',
    category: 'TICKET',
  },
  '0x524f409b': {
    name: 'InvalidQuantity',
    signature: 'InvalidQuantity()',
    message: 'Invalid ticket quantity - must be between 1 and 10',
    category: 'TICKET',
  },
  '0xe18d39ad': {
    name: 'NotTicketOwner',
    signature: 'NotTicketOwner()',
    message: 'You do not own this ticket',
    category: 'TICKET',
  },
  '0x86977330': {
    name: 'TicketAlreadyUsed',
    signature: 'TicketAlreadyUsed()',
    message: 'This ticket has already been marked as used',
    category: 'TICKET',
  },
  '0xf37f8bbd': {
    name: 'TicketUsed',
    signature: 'TicketUsed()',
    message: 'This ticket has already been used and cannot be resold',
    category: 'TICKET',
  },
  '0x665c1c57': {
    name: 'NotListed',
    signature: 'NotListed()',
    message: 'This ticket is not listed for resale',
    category: 'TICKET',
  },
  '0xd3730d10': {
    name: 'PriceMustMatchOriginal',
    signature: 'PriceMustMatchOriginal()',
    message: 'Resale price must match the original ticket price',
    category: 'TICKET',
  },
  '0x6d469e63': {
    name: 'IncorrectEvent',
    signature: 'IncorrectEvent()',
    message: 'This ticket does not belong to this event',
    category: 'TICKET',
  },

  // Venue errors
  '0xd3fe197a': {
    name: 'InvalidAccessCode',
    signature: 'InvalidAccessCode()',
    message: 'Invalid venue access code',
    category: 'VENUE',
  },

  // Oracle errors
  '0xf1bccc72': {
    name: 'InvalidOracleData',
    signature: 'InvalidOracleData()',
    message: 'Invalid oracle data - tax rate or venue verification failed',
    category: 'ORACLE',
  },
  '0x54879ab0': {
    name: 'DataExpired',
    signature: 'DataExpired()',
    message: 'Oracle data has expired - please request fresh data',
    category: 'ORACLE',
  },
  '0x4be6321b': {
    name: 'InvalidSignatureLength',
    signature: 'InvalidSignatureLength()',
    message: 'Invalid signature length in oracle data',
    category: 'ORACLE',
  },
};

/**
 * Decode error from hex selector
 */
export function decodeContractError(errorData: string): ErrorInfo | null {
  const selector = errorData.slice(0, 10).toLowerCase();
  return CONTRACT_ERRORS[selector] || null;
}

/**
 * Get user-friendly error message
 */
export function getErrorMessage(errorData: string): string {
  const error = decodeContractError(errorData);
  return error ? `${error.name}: ${error.message}` : `Unknown error (${errorData})`;
}

/**
 * Check if error is a specific type
 */
export function isErrorType(errorData: string, errorName: string): boolean {
  const error = decodeContractError(errorData);
  return error?.name === errorName;
}

/**
 * Extract error data from various error formats
 */
export function extractErrorData(error: unknown): string | null {
  if (typeof error === 'object' && error !== null) {
    // From contract revert
    if ('data' in error && typeof error.data === 'string') {
      return error.data;
    }

    // From error message
    if ('message' in error && typeof error.message === 'string') {
      const match = error.message.match(/0x[a-fA-F0-9]{8,}/);
      if (match) return match[0];
    }
  }

  if (typeof error === 'string') {
    const match = error.match(/0x[a-fA-F0-9]{8,}/);
    if (match) return match[0];
  }

  return null;
}

/**
 * Context-aware error messages
 */
interface PurchaseContext {
  eventId: number;
  tierId: number;
  quantity: number;
  valueSent: string | bigint;
  expectedPrice?: string | bigint;
}

export function decodePurchaseError(errorData: string, context: PurchaseContext): string {
  const error = decodeContractError(errorData);
  if (!error) return `Transaction failed: ${errorData}`;

  switch (error.name) {
    case 'InsufficientPayment':
      if (context.expectedPrice) {
        const sent = Number(context.valueSent) / 1e18;
        const expected = Number(context.expectedPrice) / 1e18;
        return `Insufficient payment: You sent ${sent.toFixed(4)} ETH but need ${expected.toFixed(4)} ETH (${(expected / context.quantity).toFixed(4)} ETH × ${context.quantity} tickets)`;
      }
      return 'Insufficient payment: Please check the ticket price and amount sent';

    case 'CapacityExceeded':
      return `Not enough tickets available. Tried to purchase ${context.quantity} tickets but tier capacity exceeded`;

    case 'InvalidQuantity':
      return `Invalid quantity: ${context.quantity}. Must be between 1 and 10 tickets`;

    case 'EventNotActive':
      return `Event #${context.eventId} is not active. Sales may not have started, or the event is sold out/cancelled`;

    case 'EventDatePassed':
      return 'Cannot purchase tickets - the event has already started or ended';

    default:
      return error.message;
  }
}

/**
 * Complete error decoder
 */
export function decodeError(error: unknown, context?: PurchaseContext): {
  name: string;
  message: string;
  category: string;
  selector?: string;
} {
  const errorData = extractErrorData(error);

  if (!errorData) {
    return {
      name: 'UnknownError',
      message: 'An unexpected error occurred',
      category: 'UNKNOWN',
    };
  }

  const decoded = decodeContractError(errorData);

  if (!decoded) {
    return {
      name: 'UnrecognizedError',
      message: `Unrecognized error: ${errorData}`,
      category: 'UNKNOWN',
      selector: errorData.slice(0, 10),
    };
  }

  let message = decoded.message;
  if (context) {
    message = decodePurchaseError(errorData, context);
  }

  return {
    name: decoded.name,
    message,
    category: decoded.category,
    selector: errorData.slice(0, 10),
  };
}

/**
 * Format error for API response
 */
export function formatErrorResponse(error: unknown, context?: PurchaseContext) {
  const decoded = decodeError(error, context);

  return {
    error: decoded.message,
    errorName: decoded.name,
    code: `${decoded.category}_ERROR`,
    category: decoded.category,
    ...(process.env.NODE_ENV === 'development' && {
      debug: {
        selector: decoded.selector,
        raw: extractErrorData(error),
      },
    }),
  };
}

// Export error selectors for quick checks
export const ERROR_SELECTORS = {
  INSUFFICIENT_PAYMENT: '0xcd1c8867',
  EVENT_NOT_ACTIVE: '0x0f0c1bc8',
  CAPACITY_EXCEEDED: '0x9ff41fe0',
  INVALID_QUANTITY: '0x524f409b',
  UNAUTHORIZED: '0x82b42900',
  TICKET_ALREADY_USED: '0x86977330',
  EVENT_DATE_PASSED: '0x164db5b8',
  INVALID_ORACLE_DATA: '0xf1bccc72',
} as const;
