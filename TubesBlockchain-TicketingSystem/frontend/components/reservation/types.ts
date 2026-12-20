import {
  GetApiEventsByEventIdResponse,
  GetApiEventsByEventIdTiersResponse,
} from '../../sdk/output/types.gen';

export type EventResponse = GetApiEventsByEventIdResponse['data'];
export type TicketTierResponse =
  GetApiEventsByEventIdTiersResponse['data']['tiers'][0];

export type TierType = 'VIP' | 'PREMIUM' | 'REGULAR'; // Keeping this for now if used by constants

export interface Seat {
  id: string;
  row: string;
  number: number;
  section: string;
  tier: string; // Tier ID or name
  price: number;
  status: 'available' | 'reserved' | 'sold';
}

export interface SectionConfig {
  id: string;
  name: string;
  rows: number;
  seatsPerRow: number;
  priceClass: string; // tier name/id
  position?: 'left' | 'center' | 'right';
  verticalPosition?: 'top' | 'bottom';
}

export interface VenueConfig {
  name: string;
  sections: SectionConfig[];
}
