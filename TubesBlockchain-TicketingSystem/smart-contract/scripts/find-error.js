const { keccak256, toUtf8Bytes } = require("ethers");

const errors = [
  "Unauthorized()",
  "EventNotActive()",
  "EventDatePassed()",
  "EventDateMustBeInFuture()",
  "InvalidEventDates()",
  "InvalidTierConfiguration()",
  "InvalidAccessCode()",
  "WithdrawalNotAllowed()",
  "NoFundsToWithdraw()",
  "InsufficientPayment()",
  "TicketAlreadyUsed()",
  "CapacityExceeded()",
  "InvalidQuantity()",
  "NotTicketOwner()",
  "NotListed()",
  "TicketUsed()",
  "EventNotCancelled()",
  "RefundAlreadyClaimed()",
  "IncorrectEvent()",
  "PriceMustMatchOriginal()",
  "InvalidOracleData()",
  "DataExpired()",
  "InvalidSignatureLength()",
];

const targetSelector = "0xcd1c8867";

console.log("Finding error for selector:", targetSelector);
console.log("");

for (const error of errors) {
  const selector = keccak256(toUtf8Bytes(error)).slice(0, 10);
  if (selector.toLowerCase() === targetSelector.toLowerCase()) {
    console.log("✅ FOUND:", error);
    console.log("   Selector:", selector);
  }
}
