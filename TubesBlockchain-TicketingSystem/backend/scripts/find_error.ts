import { id } from "ethers";

const target = "0xadf8131b";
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
  "InvalidSignatureLength()"
];

console.log(`Looking for ${target}...`);

let found = false;
errors.forEach(err => {
  const hash = id(err);
  const selector = hash.slice(0, 10);
  if (selector === target) {
      console.log(`\n✅ MATCH FOUND: ${selector} -> ${err}\n`);
      found = true;
  }
});

if (!found) {
    console.log("❌ No match found in the list.");
}
