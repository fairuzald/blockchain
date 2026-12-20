/**
 * Example usage of contract error decoder
 *
 * This file shows how to use the error decoder in your API endpoints
 */

import {
  decodeError,
  decodePurchaseTicketsError,
  getErrorMessage,
  formatErrorForAPI,
  ERROR_SELECTORS,
} from './contract-error-decoder';

// ============================================================================
// Example 1: Decoding the error you encountered
// ============================================================================

const yourError = '0xcd1c8867';
console.log('Error selector:', yourError);
console.log('Decoded:', getErrorMessage(yourError));
// Output: "CapacityExceeded: Not enough tickets available - capacity exceeded"

// ============================================================================
// Example 2: Using in an API endpoint
// ============================================================================

export async function handlePurchaseTickets(
  eventId: number,
  tierId: number,
  quantity: number,
  value: bigint
) {
  try {
    // Call smart contract
    const tx = await eventTicketContract.write.purchaseTickets(
      [eventId, tierId, quantity],
      { value }
    );

    return {
      success: true,
      txHash: tx.hash,
    };
  } catch (error) {
    // Decode the contract error
    const decoded = decodeError(error, 'purchaseTickets', {
      eventId,
      tierId,
      quantity,
      valueSent: value,
    });

    console.error('Purchase failed:', decoded);

    // Return user-friendly error
    return {
      success: false,
      error: decoded.message,
      errorName: decoded.name,
      category: decoded.category,
    };
  }
}

// ============================================================================
// Example 3: Handling specific errors differently
// ============================================================================

export async function smartPurchaseHandler(
  eventId: number,
  tierId: number,
  quantity: number,
  value: bigint
) {
  try {
    const tx = await eventTicketContract.write.purchaseTickets(
      [eventId, tierId, quantity],
      { value }
    );

    return { success: true, txHash: tx.hash };
  } catch (error: any) {
    const errorData = error.data || error.message;

    // Check for specific errors and provide custom handling
    if (errorData.includes(ERROR_SELECTORS.CAPACITY_EXCEEDED)) {
      // Suggest alternative actions
      return {
        success: false,
        error: 'Not enough tickets available',
        suggestion: 'Try purchasing fewer tickets or check other tiers',
        code: 'CAPACITY_EXCEEDED',
      };
    }

    if (errorData.includes(ERROR_SELECTORS.INSUFFICIENT_PAYMENT)) {
      // Calculate correct amount and return it
      return {
        success: false,
        error: 'Insufficient payment',
        suggestion: 'Please check the ticket price',
        code: 'INSUFFICIENT_PAYMENT',
      };
    }

    if (errorData.includes(ERROR_SELECTORS.EVENT_NOT_ACTIVE)) {
      return {
        success: false,
        error: 'Event is not active',
        suggestion: 'This event may be sold out or cancelled',
        code: 'EVENT_NOT_ACTIVE',
      };
    }

    // Generic error handling
    const decoded = decodeError(error, 'purchaseTickets', {
      eventId,
      tierId,
      quantity,
      valueSent: value,
    });

    return {
      success: false,
      error: decoded.message,
      code: decoded.name,
    };
  }
}

// ============================================================================
// Example 4: Logging and monitoring
// ============================================================================

export async function purchaseWithLogging(
  eventId: number,
  tierId: number,
  quantity: number,
  value: bigint
) {
  const startTime = Date.now();

  try {
    const tx = await eventTicketContract.write.purchaseTickets(
      [eventId, tierId, quantity],
      { value }
    );

    console.log('[SUCCESS] Purchase completed', {
      txHash: tx.hash,
      eventId,
      tierId,
      quantity,
      duration: Date.now() - startTime,
    });

    return { success: true, txHash: tx.hash };
  } catch (error) {
    const decoded = decodeError(error, 'purchaseTickets', {
      eventId,
      tierId,
      quantity,
      valueSent: value,
    });

    // Structured logging for monitoring
    console.error('[ERROR] Purchase failed', {
      errorName: decoded.name,
      errorCategory: decoded.category,
      errorMessage: decoded.message,
      selector: decoded.selector,
      eventId,
      tierId,
      quantity,
      value: value.toString(),
      duration: Date.now() - startTime,
    });

    // Send to monitoring service (e.g., Sentry)
    // Sentry.captureException(error, { tags: { errorName: decoded.name } });

    return {
      success: false,
      error: decoded.message,
      code: decoded.name,
    };
  }
}

// ============================================================================
// Example 5: Validating before transaction (prevent errors)
// ============================================================================

export async function validateBeforePurchase(
  eventId: number,
  tierId: number,
  quantity: number,
  value: bigint
) {
  // Get event and tier data from contract
  const event = await eventManagementContract.read.getEvent([eventId]);
  const tier = await eventManagementContract.read.getTier([eventId, tierId]);

  // Validation checks (prevent errors before transaction)
  const validations = {
    eventActive: event.isActive && !event.isCancelled,
    hasCapacity: tier.sold + BigInt(quantity) <= tier.capacity,
    correctQuantity: quantity >= 1 && quantity <= 10,
    correctPayment: value === tier.price * BigInt(quantity),
  };

  if (!validations.eventActive) {
    return {
      valid: false,
      error: 'Event is not active or has been cancelled',
      code: 'EVENT_NOT_ACTIVE',
    };
  }

  if (!validations.hasCapacity) {
    const available = Number(tier.capacity - tier.sold);
    return {
      valid: false,
      error: `Not enough tickets available. Only ${available} tickets left.`,
      code: 'CAPACITY_EXCEEDED',
      available,
    };
  }

  if (!validations.correctQuantity) {
    return {
      valid: false,
      error: 'Quantity must be between 1 and 10',
      code: 'INVALID_QUANTITY',
    };
  }

  if (!validations.correctPayment) {
    const expected = tier.price * BigInt(quantity);
    return {
      valid: false,
      error: 'Incorrect payment amount',
      code: 'INSUFFICIENT_PAYMENT',
      expected: expected.toString(),
      received: value.toString(),
    };
  }

  return { valid: true };
}

// ============================================================================
// Example 6: Usage in Hono API endpoint
// ============================================================================

import { Hono } from 'hono';

const app = new Hono();

app.post('/api/tickets/purchase', async (c) => {
  try {
    const { eventId, tierId, quantity, value } = await c.req.json();

    // Validate first
    const validation = await validateBeforePurchase(
      eventId,
      tierId,
      quantity,
      BigInt(value)
    );

    if (!validation.valid) {
      return c.json(
        {
          error: validation.error,
          code: validation.code,
          ...validation,
        },
        400
      );
    }

    // Execute transaction
    const result = await handlePurchaseTickets(
      eventId,
      tierId,
      quantity,
      BigInt(value)
    );

    if (!result.success) {
      return c.json(
        {
          error: result.error,
          errorName: result.errorName,
          category: result.category,
        },
        400
      );
    }

    return c.json(result, 200);
  } catch (error) {
    // Catch-all error handler
    const formatted = formatErrorForAPI(error as string);
    return c.json(formatted, 500);
  }
});

// ============================================================================
// Summary: Your specific error
// ============================================================================

/*
Your error: 0xcd1c8867

This is: CapacityExceeded()

Meaning: Not enough tickets available in this tier

Possible causes:
1. The tier has reached maximum capacity (tier.sold >= tier.capacity)
2. Someone else purchased the last available tickets before you
3. The event capacity was set incorrectly

To debug:
1. Check tier.sold vs tier.capacity on the contract
2. Verify the event is still ACTIVE
3. Check if the tier has enough seats for the quantity you're purchasing

Fix:
- Ensure the event has available capacity when testing
- Try purchasing fewer tickets
- Check that the event was created with correct tier capacities
*/
