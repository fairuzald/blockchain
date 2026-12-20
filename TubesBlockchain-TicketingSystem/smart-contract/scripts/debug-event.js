// Debug script to check event state on blockchain
const hre = require("hardhat");

async function main() {
  // Get contract addresses from deployment
  const eventManagementAddress = process.env.EVENT_MANAGEMENT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const eventTicketAddress = process.env.EVENT_TICKET_ADDRESS || "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
  
  // Get contract instances
  const EventManagement = await hre.ethers.getContractAt("EventManagement", eventManagementAddress);
  const EventTicket = await hre.ethers.getContractAt("EventTicket", eventTicketAddress);
  
  const eventId = 0; // First event
  const tierId = 0;   // First tier
  
  console.log("=== Checking Event ID:", eventId, "===\n");
  
  try {
    // Get event details
    const event = await EventManagement.getEvent(eventId);
    console.log("Event Details:");
    console.log("- Is Active:", event.isActive);
    console.log("- Is Cancelled:", event.isCancelled);
    console.log("- Event Start Timestamp:", event.eventStartDate.toString());
    console.log("- Event Start Date:", new Date(Number(event.eventStartDate) * 1000).toISOString());
    console.log("- Current Block Timestamp:", (await hre.ethers.provider.getBlock('latest')).timestamp);
    console.log("- Current Time:", new Date((await hre.ethers.provider.getBlock('latest')).timestamp * 1000).toISOString());
    console.log("");
    
    // Check if event has started
    const currentTimestamp = (await hre.ethers.provider.getBlock('latest')).timestamp;
    if (event.eventStartDate <= currentTimestamp) {
      console.log("⚠️  EVENT HAS ALREADY STARTED (or starting now)!");
      console.log("   The contract won't allow ticket purchases for events that have started.");
    } else {
      console.log("✅ Event hasn't started yet, ticket purchase should be allowed");
    }
    console.log("");
    
    // Get tier details
    const tier = await EventManagement.getTier(eventId, tierId);
    console.log("Tier", tierId, "Details:");
    console.log("- Name:", tier.name);
    console.log("- Price (WEI):", tier.price.toString());
    console.log("- Price (ETH):", hre.ethers.formatEther(tier.price));
    console.log("- Capacity:", tier.capacity.toString());
    console.log("- Sold:", tier.sold.toString());
    console.log("- Available:", (Number(tier.capacity) - Number(tier.sold)));
    console.log("");
    
    if (tier.sold >= tier.capacity) {
      console.log("⚠️  TIER IS SOLD OUT!");
    } else {
      console.log("✅ Tier has", (Number(tier.capacity) - Number(tier.sold)), "tickets available");
    }
    
  } catch (error) {
    console.error("Error:", error.message);
    if (error.data) {
      console.error("Error Data:", error.data);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
