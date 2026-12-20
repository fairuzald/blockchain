import { VenueConfig } from './types';

export const DEFAULT_VENUE_CONFIG: VenueConfig = {
  name: 'Main Hall',
  sections: [
    {
      id: 'SEC-A',
      name: 'VIP Left',
      rows: 5,
      seatsPerRow: 8,
      priceClass: 'VIP',
      position: 'left',
      verticalPosition: 'top',
    },
    {
      id: 'SEC-B',
      name: 'VIP Center',
      rows: 5,
      seatsPerRow: 12,
      priceClass: 'VIP',
      position: 'center',
      verticalPosition: 'top',
    },
    {
      id: 'SEC-C',
      name: 'VIP Right',
      rows: 5,
      seatsPerRow: 8,
      priceClass: 'VIP',
      position: 'right',
      verticalPosition: 'top',
    },
    {
      id: 'SEC-D',
      name: 'Premium Center',
      rows: 8,
      seatsPerRow: 16,
      priceClass: 'PREMIUM',
      position: 'center',
      verticalPosition: 'bottom',
    },
  ],
};

export const MOCK_RESERVED_SEATS = new Set([
  'SEC-B-1-5',
  'SEC-B-1-6',
  'SEC-A-2-3',
]);

// Placeholder event data - DEPRECATED, use API data
export const EVENT_DATA = {
  id: '1',
  name: 'Sample Event',
  date: new Date(),
  location: 'Venue',
  image: '',
  price: 0.1,
};
