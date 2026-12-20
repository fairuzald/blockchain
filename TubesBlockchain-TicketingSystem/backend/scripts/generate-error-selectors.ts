/**
 * Generate error selectors from Errors.sol
 * Run: bun run scripts/generate-error-selectors.ts
 */

import { ethers } from 'ethers';

// All errors from your Errors.sol file
const errors = [
  'Unauthorized()',
  'EventNotActive()',
  'EventDatePassed()',
  'EventDateMustBeInFuture()',
  'InvalidEventDates()',
  'InvalidTierConfiguration()',
  'InvalidAccessCode()',
  'WithdrawalNotAllowed()',
  'NoFundsToWithdraw()',
  'InsufficientPayment()',
  'TicketAlreadyUsed()',
  'CapacityExceeded()',
  'InvalidQuantity()',
  'NotTicketOwner()',
  'NotListed()',
  'TicketUsed()',
  'EventNotCancelled()',
  'RefundAlreadyClaimed()',
  'IncorrectEvent()',
  'PriceMustMatchOriginal()',
  'InvalidOracleData()',
  'DataExpired()',
  'InvalidSignatureLength()',
];

console.log('Generating error selectors...\n');
console.log('| Selector | Error Name | Signature |');
console.log('|----------|------------|-----------|');

const selectors: Record<string, string> = {};

for (const error of errors) {
  const hash = ethers.id(error); // keccak256 hash
  const selector = hash.slice(0, 10); // First 4 bytes (0x + 8 hex chars)
  const name = error.replace('()', '');

  selectors[selector] = name;

  console.log(`| \`${selector}\` | **${name}** | \`${error}\` |`);
}

console.log('\n\nTypeScript mapping:');
console.log('```typescript');
console.log('export const CONTRACT_ERRORS: Record<string, ErrorInfo> = {');

for (const [selector, name] of Object.entries(selectors)) {
  console.log(`  '${selector}': {`);
  console.log(`    name: '${name}',`);
  console.log(`    signature: '${name}()',`);
  console.log(`    message: 'TODO: Add user-friendly message',`);
  console.log(`  },`);
}

console.log('};');
console.log('```');

// Check specific selectors
console.log('\n\nChecking your error codes:');
console.log('0xcd1c8867 =', selectors['0xcd1c8867'] || 'NOT FOUND');
console.log('0x0f0c1bc8 =', selectors['0x0f0c1bc8'] || 'NOT FOUND');
