import { EVENT_TICKET_ABI, EVENT_MANAGEMENT_ABI, PRICE_ORACLE_ABI } from './abis';

export const EVENT_TICKET_ADDRESS = (process.env.NEXT_PUBLIC_EVENT_TICKET_ADDRESS || '') as `0x${string}`;
export const EVENT_MANAGEMENT_ADDRESS = (process.env.NEXT_PUBLIC_EVENT_MANAGEMENT_ADDRESS || '') as `0x${string}`;
export const PRICE_ORACLE_ADDRESS = (process.env.NEXT_PUBLIC_PRICE_ORACLE_ADDRESS || '') as `0x${string}`;

export const eventTicketContract = {
  address: EVENT_TICKET_ADDRESS,
  abi: EVENT_TICKET_ABI,
} as const;

export const eventManagementContract = {
  address: EVENT_MANAGEMENT_ADDRESS,
  abi: EVENT_MANAGEMENT_ABI,
} as const;

export const priceOracleContract = {
  address: PRICE_ORACLE_ADDRESS,
  abi: PRICE_ORACLE_ABI,
} as const;
