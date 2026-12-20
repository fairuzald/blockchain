import { ethers } from "ethers";
import { env } from "../config";
import EventManagementABI from "../lib/blockchain/abis/EventManagement.json";
import EventTicketABI from "../lib/blockchain/abis/EventTicket.json";

const provider = new ethers.JsonRpcProvider(env.BLOCKCHAIN_RPC_URL);

const eventManagementContract = new ethers.Contract(
  env.EVENT_MANAGEMENT_ADDRESS || "0x0000000000000000000000000000000000000000",
  EventManagementABI.abi,
  provider
);

const eventTicketContract = new ethers.Contract(
  env.EVENT_TICKET_ADDRESS || "0x0000000000000000000000000000000000000000",
  EventTicketABI.abi,
  provider
);

export interface TransactionReceipt {
  txHash: string;
  status: boolean;
  blockNumber: number;
  gasUsed: string;
  from: string;
  to: string;
}

export interface BlockchainEvent {
  id: bigint;
  organizer: string;
  name: string;
  totalCapacity: bigint;
  startTime: bigint;
  endTime: bigint;
  active: boolean;
}

export interface TicketDetails {
  eventId: bigint;
  tierId: bigint;
  seat: string;
  isUsed: boolean;
}

export interface TierInfo {
  name: string;
  price: bigint;
  maxCapacity: bigint;
  sold: bigint;
  requiresSeat: boolean;
}

export async function verifyTransaction(
  txHash: string
): Promise<TransactionReceipt> {
  const receipt = await provider.getTransactionReceipt(txHash);

  if (!receipt) {
    throw new Error("Transaction not found");
  }

  if (!receipt.status) {
    throw new Error("Transaction failed");
  }

  return {
    txHash: receipt.hash,
    status: Boolean(receipt.status),
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString(),
    from: receipt.from,
    to: receipt.to || "",
  };
}

export async function getEventFromBlockchain(
  blockchainEventId: number
): Promise<BlockchainEvent> {
  try {
    const getEventFn = (
      eventManagementContract as unknown as Record<string, unknown>
    )["getEvent"] as unknown as (id: number) => Promise<unknown>;
    const eventData = (await getEventFn(
      blockchainEventId as unknown as number
    )) as unknown as BlockchainEvent;
    return {
      id: eventData.id,
      organizer: eventData.organizer,
      name: eventData.name,
      totalCapacity: eventData.totalCapacity,
      startTime: eventData.startTime,
      endTime: eventData.endTime,
      active: eventData.active,
    };
  } catch (error) {
    throw new Error(`Failed to fetch event from blockchain: ${error}`);
  }
}

export async function getTierInfoFromBlockchain(
  eventId: number,
  tierId: number
): Promise<TierInfo> {
  try {
    const getTierInfoFn = (
      eventManagementContract as unknown as Record<string, unknown>
    )["getTierInfo"] as unknown as (e: number, t: number) => Promise<unknown>;
    const tierData = (await getTierInfoFn(
      eventId as unknown as number,
      tierId as unknown as number
    )) as unknown as TierInfo;
    return {
      name: tierData.name,
      price: tierData.price,
      maxCapacity: tierData.maxCapacity,
      sold: tierData.sold,
      requiresSeat: tierData.requiresSeat,
    };
  } catch (error) {
    throw new Error(`Failed to fetch tier info from blockchain: ${error}`);
  }
}

export async function getTicketFromBlockchain(
  tokenId: number
): Promise<{ details: TicketDetails; owner: string; tokenURI: string }> {
  try {
    const getTicketDetailsFn = (
      eventTicketContract as unknown as Record<string, unknown>
    )["getTicketDetails"] as unknown as (id: number) => Promise<unknown>;
    const ownerOfFn = (
      eventTicketContract as unknown as Record<string, unknown>
    )["ownerOf"] as unknown as (id: number) => Promise<string>;
    const tokenURIFn = (
      eventTicketContract as unknown as Record<string, unknown>
    )["tokenURI"] as unknown as (id: number) => Promise<string>;

    const [details, owner, tokenURI] = (await Promise.all([
      getTicketDetailsFn(tokenId as unknown as number),
      ownerOfFn(tokenId as unknown as number),
      tokenURIFn(tokenId as unknown as number),
    ])) as unknown as [TicketDetails, string, string];

    return {
      details: {
        eventId: details.eventId,
        tierId: details.tierId,
        seat: details.seat,
        isUsed: details.isUsed,
      },
      owner,
      tokenURI,
    };
  } catch (error) {
    throw new Error(`Failed to fetch ticket from blockchain: ${error}`);
  }
}

export async function verifyTicketOwnership(
  tokenId: number,
  walletAddress: string
): Promise<boolean> {
  try {
    const ownerOfFn2 = (
      eventTicketContract as unknown as Record<string, unknown>
    )["ownerOf"] as unknown as (id: number) => Promise<string>;
    const owner = await ownerOfFn2(tokenId);
    return owner.toLowerCase() === walletAddress.toLowerCase();
  } catch (error) {
    return false;
  }
}

export async function getBuyerFromTransaction(txHash: string): Promise<string> {
  const tx = await provider.getTransaction(txHash);
  if (!tx) {
    throw new Error("Transaction not found");
  }
  return tx.from;
}

export interface MintedTicketInfo {
  tokenId: number;
  eventId: number;
  tierId: number;
  seat: string;
  buyer: string;
  price: string;
}

export async function getTicketsFromTransaction(
  txHash: string
): Promise<MintedTicketInfo[]> {
  console.log('[GetTickets] Fetching receipt for tx:', txHash);
  const receipt = await provider.getTransactionReceipt(txHash);

  if (!receipt) {
    console.error('[GetTickets] Transaction not found');
    throw new Error("Transaction not found");
  }

  if (!receipt.status) {
    console.error('[GetTickets] Transaction failed');
    throw new Error("Transaction failed");
  }

  console.log('[GetTickets] Receipt found, logs count:', receipt.logs.length);

  const tickets: MintedTicketInfo[] = [];

  for (const log of receipt.logs) {
    try {
      const parsedLog = eventTicketContract.interface.parseLog({
        topics: [...log.topics],
        data: log.data,
      });

      console.log('[GetTickets] Parsed log:', parsedLog?.name);

      if (parsedLog && parsedLog.name === "TicketMinted") {
        console.log('[GetTickets] Found TicketMinted event:', parsedLog.args);
        tickets.push({
          tokenId: Number(parsedLog.args.tokenId),
          eventId: Number(parsedLog.args.eventId),
          tierId: Number(parsedLog.args.tierId),
          seat: parsedLog.args.seat,
          buyer: parsedLog.args.buyer,
          price: parsedLog.args.price.toString(),
        });
      }
    } catch (error) {
      console.log('[GetTickets] Failed to parse log, skipping');
      continue;
    }
  }

  console.log('[GetTickets] Total tickets found:', tickets.length);

  if (tickets.length === 0) {
    console.error('[GetTickets] No TicketMinted events found!');
    throw new Error("No TicketMinted events found in transaction");
  }

  return tickets;
}

export async function updateTicketMetadataHash(
  tokenId: number,
  metadataUri: string
): Promise<string> {
  console.log('[UpdateMetadata] Updating metadata hash for token:', tokenId);
  console.log('[UpdateMetadata] Metadata URI:', metadataUri);

  // Extract IPFS hash from URI (remove "ipfs://" prefix)
  const metadataHash = metadataUri.replace(/^ipfs:\/\//, '');
  console.log('[UpdateMetadata] Extracted hash:', metadataHash);

  // Create wallet from backend private key (should have ADMIN_ROLE)
  if (!env.BACKEND_WALLET_PRIVATE_KEY) {
    throw new Error('BACKEND_WALLET_PRIVATE_KEY not configured');
  }

  const wallet = new ethers.Wallet(env.BACKEND_WALLET_PRIVATE_KEY, provider);
  console.log('[UpdateMetadata] Using wallet:', wallet.address);

  // Connect to EventTicket contract with signer
  const ticketContractWithSigner = new ethers.Contract(
    env.EVENT_TICKET_ADDRESS || "0x0000000000000000000000000000000000000000",
    EventTicketABI.abi,
    wallet
  );

  try {
    // Call setMetadataHash on the contract
    const setMetadataHashFn = (
      ticketContractWithSigner as unknown as Record<string, unknown>
    )["setMetadataHash"] as unknown as (
      tokenId: number,
      hash: string
    ) => Promise<{ wait: () => Promise<unknown> }>;

    console.log('[UpdateMetadata] Calling setMetadataHash...');
    const tx = await setMetadataHashFn(tokenId, metadataHash);
    
    console.log('[UpdateMetadata] Transaction sent:', tx);
    await tx.wait();
    
    console.log('[UpdateMetadata] Transaction confirmed');
    return metadataHash;
  } catch (error) {
    console.error('[UpdateMetadata] Failed to update metadata hash:', error);
    throw new Error(`Failed to update metadata hash: ${error}`);
  }
}

export function getEventManagementContract() {
  return eventManagementContract;
}

export function getEventTicketContract() {
  return eventTicketContract;
}

export function getProvider() {
  return provider;
}
