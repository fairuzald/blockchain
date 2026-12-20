import { ethers } from 'ethers';
import EventManagementABI from './abis/EventManagement.json';
import EventTicketABI from './abis/EventTicket.json';
import PriceOracleABI from './abis/PriceOracle.json';

const RPC_URL = process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545';
const EVENT_MANAGEMENT_ADDRESS = process.env.EVENT_MANAGEMENT_ADDRESS;
const EVENT_TICKET_ADDRESS = process.env.EVENT_TICKET_ADDRESS;
const PRICE_ORACLE_ADDRESS = process.env.PRICE_ORACLE_ADDRESS;

export const provider = new ethers.JsonRpcProvider(RPC_URL);

export function getEventManagementContract() {
  if (!EVENT_MANAGEMENT_ADDRESS || EVENT_MANAGEMENT_ADDRESS === '0x0000000000000000000000000000000000000000') {
    throw new Error('EVENT_MANAGEMENT_ADDRESS not configured in .env');
  }
  return new ethers.Contract(EVENT_MANAGEMENT_ADDRESS, EventManagementABI.abi, provider);
}

export function getEventTicketContract() {
  if (!EVENT_TICKET_ADDRESS || EVENT_TICKET_ADDRESS === '0x0000000000000000000000000000000000000000') {
    throw new Error('EVENT_TICKET_ADDRESS not configured in .env');
  }
  return new ethers.Contract(EVENT_TICKET_ADDRESS, EventTicketABI.abi, provider);
}

export function getPriceOracleContract() {
  if (!PRICE_ORACLE_ADDRESS || PRICE_ORACLE_ADDRESS === '0x0000000000000000000000000000000000000000') {
    throw new Error('PRICE_ORACLE_ADDRESS not configured in .env');
  }
  return new ethers.Contract(PRICE_ORACLE_ADDRESS, PriceOracleABI.abi, provider);
}

export async function isBlockchainConnected(): Promise<boolean> {
  try {
    await provider.getBlockNumber();
    return true;
  } catch (error) {
    console.error('[Blockchain] Connection failed:', error);
    return false;
  }
}

export {
  EventManagementABI,
  EventTicketABI,
  PriceOracleABI,
};
