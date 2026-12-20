// ============================================================================
// TYPES FOR MY TICKETS PAGE
// ============================================================================

export type TicketStatus = 'valid' | 'used' | 'expired' | 'refunded';
export type TicketFilter = 'all' | 'upcoming' | 'past' | 'refunded';

export interface Ticket {
  id: string;
  tokenId: string;
  eventId: string;
  eventName: string;
  eventImage: string;
  eventDate: Date;
  venue: string;
  section: string;
  row: string;
  seat: number;
  ticketType: 'vip' | 'standard' | 'economic';
  status: TicketStatus;
  purchaseDate: Date;
  price: number;
  qrCode?: string;
  transferable: boolean;
  transactionHash?: string;
}

export type TransactionType =
  | 'purchase'
  | 'refund'
  | 'transfer_in'
  | 'transfer_out';
export type TransactionStatus = 'completed' | 'pending' | 'failed';
export type TransactionFilter = 'all' | 'purchases' | 'refunds' | 'transfers';

export interface Transaction {
  id: string;
  type: TransactionType;
  eventName: string;
  eventId: string;
  amount: number;
  status: TransactionStatus;
  transactionHash: string;
  date: Date;
  ticketId?: string;
}
