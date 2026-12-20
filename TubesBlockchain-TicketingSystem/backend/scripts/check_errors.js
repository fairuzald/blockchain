const ethers = require('ethers');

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

console.log("Error Selectors:");
errors.forEach(err => {
  const hash = ethers.id(err);
  const selector = hash.slice(0, 10);
  console.log(`${selector} : ${err}`);
  if (selector === "0xf1bccc72") {
      console.log(`\nMATCH FOUND: ${err}\n`);
  }
});
