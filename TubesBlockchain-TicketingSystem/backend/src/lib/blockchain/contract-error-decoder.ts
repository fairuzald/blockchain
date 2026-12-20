import { keccak256, toHex } from 'viem';

/**
 * Contract Error Selector Mapping
 * Maps 4-byte error selectors to error names and messages
 */

interface ErrorInfo {
  name: string;
  message: string;
  signature: string;
  category: 'EVENT' | 'TICKET' | 'AUTH' | 'PAYMENT' | 'VENUE' | 'ORACLE';
}

// Calculate error selector: first 4 bytes of keccak256 hash
function getErrorSelector(signature: string): string {
  return keccak256(toHex(signature)).slice(0, 10);
}

/**
 * Complete mapping of all custom errors from Errors.sol
 */
export const CONTRACT_ERRORS: Record<string, ErrorInfo> = {
  // EventManagement & General errors
  '0x82b42900': {
    name: 'Unauthorized',
    signature: 'Unauthorized()',
    message: 'You do not have permission to perform this action',
    category: 'AUTH',
  },
  '0x5fc483c5': {
    name: 'EventNotActive',
    signature: 'EventNotActive()',
    message: 'This event is not active, has been cancelled, or sales have ended',
    category: 'EVENT',
  },
  '0x4e9a42c5': {
    name: 'EventNotCancelled',
    signature: 'EventNotCancelled()',
    message: 'This event has not been cancelled',
    category: 'EVENT',
  },
  '0x1a8f8a7e': {
    name: 'EventDateMustBeInFuture',
    signature: 'EventDateMustBeInFuture()',
    message: 'Event start date must be in the future',
    category: 'EVENT',
  },
  '0x3f6cc768': {
    name: 'InvalidEventDates',
    signature: 'InvalidEventDates()',
    message: 'Event end date must be after start date',
    category: 'EVENT',
  },
  '0x9f4aa0b5': {
    name: 'InvalidTierConfiguration',
    signature: 'InvalidTierConfiguration()',
    message: 'Invalid tier configuration - check capacity and pricing',
    category: 'EVENT',
  },
  '0xf0a92e8e': {
    name: 'InvalidOracleData',
    signature: 'InvalidOracleData()',
    message: 'Invalid oracle data - tax rate or venue verification failed',
    category: 'ORACLE',
  },
  '0x4c036e49': {
    name: 'InvalidAccessCode',
    signature: 'InvalidAccessCode()',
    message: 'Invalid venue access code',
    category: 'VENUE',
  },
  '0x5c427cd9': {
    name: 'WithdrawalNotAllowed',
    signature: 'WithdrawalNotAllowed()',
    message: 'Withdrawal not allowed - event must be complete and grace period passed',
    category: 'PAYMENT',
  },
  '0x19f4896d': {
    name: 'NoFundsToWithdraw',
    signature: 'NoFundsToWithdraw()',
    message: 'No funds available to withdraw',
    category: 'PAYMENT',
  },

  // EventTicket errors
  '0xee0c0e16': {
    name: 'InvalidQuantity',
    signature: 'InvalidQuantity()',
    message: 'Invalid ticket quantity - must be between 1 and 10',
    category: 'TICKET',
  },
  '0xcd1c8867': {
    name: 'CapacityExceeded',
    signature: 'CapacityExceeded()',
    message: 'Not enough tickets available - capacity exceeded',
    category: 'TICKET',
  },
  '0x356680b7': {
    name: 'InsufficientPayment',
    signature: 'InsufficientPayment()',
    message: 'Insufficient payment - please check the ticket price',
    category: 'PAYMENT',
  },
  '0xc19f17a9': {
    name: 'NotTicketOwner',
    signature: 'NotTicketOwner()',
    message: 'You do not own this ticket',
    category: 'AUTH',
  },
  '0x3515933e': {
    name: 'TicketUsed',
    signature: 'TicketUsed()',
    message: 'This ticket has already been used',
    category: 'TICKET',
  },
  '0x4a623704': {
    name: 'TicketAlreadyUsed',
    signature: 'TicketAlreadyUsed()',
    message: 'This ticket has already been marked as used',
    category: 'TICKET',
  },
  '0x8baa579f': {
    name: 'PriceMustMatchOriginal',
    signature: 'PriceMustMatchOriginal()',
    message: 'Resale price must match the original ticket price',
    category: 'TICKET',
  },
  '0xc184b0d7': {
    name: 'NotListed',
    signature: 'NotListed()',
    message: 'This ticket is not listed for resale',
    category: 'TICKET',
  },
  '0xbf2c4b8e': {
    name: 'RefundAlreadyClaimed',
    signature: 'RefundAlreadyClaimed()',
    message: 'Refund has already been claimed for this ticket',
    category: 'PAYMENT',
  },
  '0x4c70a652': {
    name: 'IncorrectEvent',
    signature: 'IncorrectEvent()',
    message: 'This ticket does not belong to this event',
    category: 'TICKET',
  },
};

/**
 * Decode error from hex selector
 */
export function decodeContractError(errorData: string): ErrorInfo | null {
  // Extract error selector (first 10 chars: 0x + 8 hex chars)
  const selector = errorData.slice(0, 10).toLowerCase();

  return CONTRACT_ERRORS[selector] || null;
}

/**
 * Get user-friendly error message
 */
export function getErrorMessage(errorData: string): string {
  const error = decodeContractError(errorData);

  if (error) {
    return `${error.name}: ${error.message}`;
  }

  return `Unknown contract error (${errorData})`;
}

/**
 * Check if error is a specific type
 */
export function isErrorType(errorData: string, errorName: string): boolean {
  const error = decodeContractError(errorData);
  return error?.name === errorName;
}

/**
 * Get debugging info for error
 */
export function getErrorDebugInfo(errorData: string) {
  const error = decodeContractError(errorData);

  if (!error) {
    return {
      selector: errorData.slice(0, 10),
      fullData: errorData,
      decoded: null,
      hint: 'Unknown error - check if contract ABI is up to date',
    };
  }

  return {
    selector: errorData.slice(0, 10),
    name: error.name,
    signature: error.signature,
    message: error.message,
    category: error.category,
    fullData: errorData,
  };
}

/**
 * Context-aware error messages for specific functions
 */

interface PurchaseTicketsContext {
  eventId: number;
  tierId: number;
  quantity: number;
  valueSent: bigint;
  expectedPrice?: bigint;
}

export function decodePurchaseTicketsError(
  errorData: string,
  context: PurchaseTicketsContext
): string {
  const error = decodeContractError(errorData);

  if (!error) {
    return `Transaction failed: ${errorData}`;
  }

  switch (error.name) {
    case 'CapacityExceeded':
      return `Not enough tickets available. You tried to purchase ${context.quantity} ticket(s), but the event has reached maximum capacity or doesn't have enough seats left in this tier.`;

    case 'InvalidQuantity':
      return `Invalid quantity: ${context.quantity}. You can purchase between 1 and 10 tickets per transaction.`;

    case 'InsufficientPayment':
      if (context.expectedPrice) {
        const sent = Number(context.valueSent) / 1e18;
        const expected = Number(context.expectedPrice) / 1e18;
        return `Insufficient payment: You sent ${sent} ETH, but need ${expected} ETH (${expected / context.quantity} ETH per ticket × ${context.quantity} tickets).`;
      }
      return `Insufficient payment: The amount sent doesn't match the total ticket price. Please check the price per ticket and try again.`;

    case 'EventNotActive':
      return `Event #${context.eventId} is not active. The event may be cancelled, sold out, or ticket sales have ended.`;

    case 'Unauthorized':
      return 'Transaction unauthorized. Make sure you have connected the correct wallet.';

    default:
      return error.message;
  }
}

export function decodeMarkAsUsedError(errorData: string, tokenId: number): string {
  const error = decodeContractError(errorData);

  if (!error) {
    return `Failed to verify ticket #${tokenId}: ${errorData}`;
  }

  switch (error.name) {
    case 'TicketAlreadyUsed':
      return `Ticket #${tokenId} has already been scanned and cannot be used again.`;

    case 'Unauthorized':
      return `You are not authorized to scan tickets at this venue. Please register as venue staff first.`;

    case 'IncorrectEvent':
      return `Ticket #${tokenId} does not belong to this event.`;

    default:
      return error.message;
  }
}

export function decodeCreateEventError(errorData: string): string {
  const error = decodeContractError(errorData);

  if (!error) {
    return `Failed to create event: ${errorData}`;
  }

  switch (error.name) {
    case 'Unauthorized':
      return 'You do not have organizer role. Please register as an organizer on the smart contract first.';

    case 'InvalidEventDates':
      return 'Invalid event dates: Start date must be in the future, and end date must be after start date.';

    case 'InvalidTierConfiguration':
      return 'Invalid tier configuration: Each tier must have a valid capacity (> 0) and price.';

    case 'InvalidOracleData':
      return 'Invalid oracle data: Tax rate verification failed. Please ensure oracle signature is valid.';

    default:
      return error.message;
  }
}

/**
 * Export formatted error for API responses
 */
export function formatErrorForAPI(errorData: string, context?: Record<string, unknown>) {
  const error = decodeContractError(errorData);

  if (!error) {
    return {
      error: 'Transaction failed',
      code: 'UNKNOWN_ERROR',
      details: errorData,
      ...(process.env.NODE_ENV === 'development' && { debug: getErrorDebugInfo(errorData) }),
    };
  }

  return {
    error: error.message,
    errorName: error.name,
    code: error.category + '_ERROR',
    category: error.category,
    ...(context && { context }),
    ...(process.env.NODE_ENV === 'development' && {
      debug: {
        selector: errorData.slice(0, 10),
        signature: error.signature,
        fullData: errorData,
      },
    }),
  };
}

/**
 * Helper to extract error from various error formats
 */
export function extractErrorData(error: unknown): string | null {
  // From viem error
  if (typeof error === 'object' && error !== null) {
    // Check for data property
    if ('data' in error && typeof error.data === 'string') {
      return error.data;
    }

    // Check for message containing hex data
    if ('message' in error && typeof error.message === 'string') {
      const match = error.message.match(/0x[a-fA-F0-9]+/);
      if (match) {
        return match[0];
      }
    }
  }

  // From string error
  if (typeof error === 'string') {
    const match = error.match(/0x[a-fA-F0-9]+/);
    if (match) {
      return match[0];
    }
  }

  return null;
}

/**
 * Complete error decoder with context
 */
export function decodeError(
  error: unknown,
  functionName?: string,
  context?: Record<string, unknown>
): {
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
      message: `Unrecognized contract error: ${errorData}`,
      category: 'UNKNOWN',
      selector: errorData.slice(0, 10),
    };
  }

  // Apply context-specific messages
  let message = decoded.message;

  if (functionName === 'purchaseTickets' && context) {
    message = decodePurchaseTicketsError(errorData, context as PurchaseTicketsContext);
  } else if (functionName === 'markAsUsed' && context?.tokenId) {
    message = decodeMarkAsUsedError(errorData, context.tokenId as number);
  } else if (functionName === 'createEvent') {
    message = decodeCreateEventError(errorData);
  }

  return {
    name: decoded.name,
    message,
    category: decoded.category,
    selector: errorData.slice(0, 10),
  };
}

// Export specific error selectors for quick reference
export const ERROR_SELECTORS = {
  CAPACITY_EXCEEDED: '0xcd1c8867',
  INVALID_QUANTITY: '0xee0c0e16',
  INSUFFICIENT_PAYMENT: '0x356680b7',
  EVENT_NOT_ACTIVE: '0x5fc483c5',
  UNAUTHORIZED: '0x82b42900',
  TICKET_ALREADY_USED: '0x4a623704',
} as const;
