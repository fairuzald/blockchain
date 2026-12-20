// Extended ticket type matching the backend schema
export interface TicketDetail {
  // Core ticket info (from tickets table)
  id: string;
  tokenId: number;
  eventId: string;
  tierId: string;
  ownerId: string;
  purchasePrice: number;
  seatNumber?: string;
  seatRow?: string;
  seatSection?: string;
  qrCodeUrl: string;
  metadataUri?: string;
  isUsed: boolean;
  usedAt?: Date;
  txHash: string;
  status: 'VALID' | 'USED' | 'EXPIRED' | 'CANCELLED';
  createdAt: Date;
  updatedAt: Date;

  // Event info (from events table)
  event: {
    id: string;
    blockchainEventId?: number;
    name: string;
    description?: string;
    venue: string;
    city: string;
    address?: string;
    categoryId: string;
    eventStartDateTime: Date;
    eventEndDateTime: Date;
    taxRate: number;
    organizerId: string;
    ipfsMetadataHash?: string;
    status: 'DRAFT' | 'ACTIVE' | 'SOLD_OUT' | 'CANCELLED' | 'COMPLETED';
    isFeatured: boolean;
  };

  // Tier info (from ticket_tiers table)
  tier: {
    id: string;
    tierName: string;
    description?: string;
    price: number;
    maxCapacity: number;
    requiresSeat: boolean;
    isActive: boolean;
    saleStartDate?: Date;
    saleEndDate?: Date;
  };

  // Owner info (from users table)
  owner: {
    id: string;
    walletAddress: string;
    fullName?: string;
    displayName?: string;
    email: string;
    phone?: string;
    avatarUrl?: string;
    ensName?: string;
  };

  // Transaction info (from transactions table)
  transaction?: {
    id: string;
    txHash: string;
    type: 'PURCHASE' | 'REFUND' | 'TRANSFER_IN' | 'TRANSFER_OUT';
    amount: number;
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
    fromAddress: string;
    toAddress: string;
    blockNumber?: number;
    gasUsed?: number;
    gasFee?: number;
    createdAt: Date;
  };

  // Venue entry info (from venue_entries table)
  venueEntries?: {
    id: string;
    tokenId: number;
    eventId: string;
    buyerAddress: string;
    status: 'ADMITTED' | 'REJECTED';
    reason?: string;
    scannedBy: string;
    scannedAt: Date;
  }[];

  // Event images (from event_images table)
  eventImages?: {
    id: string;
    imageUrl: string;
    displayOrder: number;
    altText?: string;
  }[];

  // Organizer info
  organizer?: {
    id: string;
    displayName?: string;
    avatarUrl?: string;
  };

  // Category info
  category?: {
    id: string;
    name: string;
    iconUrl: string;
  };
}
