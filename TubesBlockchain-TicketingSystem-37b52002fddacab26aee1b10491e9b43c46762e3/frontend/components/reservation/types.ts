// ============================================================================
// TYPES & INTERFACES FOR SEAT RESERVATION
// ============================================================================

export type SeatStatus = 'available' | 'selected' | 'reserved';
export type TicketType = 'vip' | 'standard' | 'economic';

export interface Seat {
  id: string;
  row: string;
  number: number;
  status: SeatStatus;
  price: number;
  section: string;
  ticketType: TicketType;
}

export interface SectionConfig {
  id: string;
  name: string;
  position: 'left' | 'center' | 'right';
  verticalPosition: 'top' | 'bottom';
  rows: number;
  seatsPerRow: number;
  ticketType: TicketType;
  curved?: boolean;
  curveDirection?: 'left' | 'right';
}

export interface EventData {
  id: number;
  name: string;
  subtitle: string;
  startDate: Date;
  endDate: Date;
  venue: string;
  venueAddress: string;
  imageUrl: string;
}

export interface VenueData {
  id: string;
  name: string;
  sections: SectionConfig[];
  reservedSeats: Set<string>;
}
