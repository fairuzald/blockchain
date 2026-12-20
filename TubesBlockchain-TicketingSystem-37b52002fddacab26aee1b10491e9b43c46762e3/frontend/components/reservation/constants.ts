import { SeatStatus, TicketType } from './types';

// ============================================================================
// SEAT COLORS - Based on status AND ticket type
// ============================================================================

// Status colors (when not available)
export const STATUS_COLORS: Record<SeatStatus, string> = {
  available: '', // Will use tier color instead
  reserved: '#5C5FCC', // Primary-400 - Dark purple (sold)
  selected: '#FB4F4F', // Danger-200 - Red (user selected)
};

// Ticket tier colors (for available seats)
export const TIER_COLORS: Record<
  TicketType,
  { available: string; label: string }
> = {
  vip: {
    available: '#F59E0B', // Amber - VIP available
    label: 'VIP',
  },
  standard: {
    available: '#8B5CF6', // Purple - Standard available
    label: 'Standard',
  },
  economic: {
    available: '#C2C3EC', // Light purple - Economic available
    label: 'Economic',
  },
};

export const TICKET_PRICES: Record<TicketType, number> = {
  vip: 399,
  standard: 299,
  economic: 199,
};

// ============================================================================
// DYNAMIC VENUE CONFIGURATION
// This would typically come from an API based on the event/venue
// ============================================================================

export interface VenueConfig {
  id: string;
  name: string;
  sections: VenueSectionConfig[];
}

export interface VenueSectionConfig {
  id: string;
  name: string;
  position: 'left' | 'center' | 'right';
  verticalPosition: 'top' | 'bottom';
  rows: number;
  seatsPerRow: number;
  ticketType: TicketType;
  curved?: boolean; // For wing sections
  curveDirection?: 'left' | 'right';
}

// Example venue configuration - In production, this comes from API
export const DEFAULT_VENUE_CONFIG: VenueConfig = {
  id: 'venue-1',
  name: 'Royal Albert Hall',
  sections: [
    {
      id: 'section-1',
      name: 'Section 1',
      position: 'center',
      verticalPosition: 'top',
      rows: 4,
      seatsPerRow: 11,
      ticketType: 'vip',
    },
    {
      id: 'section-2',
      name: 'Section 2',
      position: 'center',
      verticalPosition: 'bottom',
      rows: 4,
      seatsPerRow: 11,
      ticketType: 'standard',
    },
    {
      id: 'section-3',
      name: 'Section 3',
      position: 'left',
      verticalPosition: 'top',
      rows: 8,
      seatsPerRow: 7,
      ticketType: 'economic',
      curved: true,
      curveDirection: 'left',
    },
    {
      id: 'section-4',
      name: 'Section 4',
      position: 'right',
      verticalPosition: 'top',
      rows: 8,
      seatsPerRow: 7,
      ticketType: 'economic',
      curved: true,
      curveDirection: 'right',
    },
  ],
};

// Mock reserved seats - In production, this comes from API
export const MOCK_RESERVED_SEATS = new Set([
  // Section 1 - VIP
  'section-1-A-3',
  'section-1-A-4',
  'section-1-B-5',
  'section-1-B-6',
  'section-1-C-2',
  'section-1-C-7',
  'section-1-D-4',
  'section-1-D-8',
  // Section 2 - Standard
  'section-2-A-1',
  'section-2-A-2',
  'section-2-A-10',
  'section-2-A-11',
  'section-2-B-5',
  'section-2-B-6',
  'section-2-C-3',
  'section-2-D-1',
  // Section 3 - Left Wing
  'section-3-A-1',
  'section-3-A-7',
  'section-3-B-3',
  'section-3-C-5',
  'section-3-D-2',
  'section-3-E-4',
  'section-3-F-6',
  'section-3-G-1',
  // Section 4 - Right Wing
  'section-4-A-2',
  'section-4-B-5',
  'section-4-C-3',
  'section-4-D-7',
  'section-4-E-1',
  'section-4-F-4',
  'section-4-G-6',
  'section-4-H-2',
]);

// Event mock data
export const EVENT_DATA = {
  id: 1,
  name: 'Taylor Swift Concert "The Eras Tour"',
  subtitle: 'The Eras Tour: Taylor Swift',
  startDate: new Date('2026-06-04T20:00:00'),
  endDate: new Date('2026-06-04T23:00:00'),
  venue: 'Royal Albert Hall',
  venueAddress: 'Kensington Gore, London SW7 2AP',
  imageUrl:
    'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=1000&auto=format&fit=crop',
};
