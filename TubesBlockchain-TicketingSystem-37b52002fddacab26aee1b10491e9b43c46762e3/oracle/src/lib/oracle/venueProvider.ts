import { getCachedVenueData, setCachedVenueData } from './cache';
import { withTimeout } from './retry';

const CACHE_DURATION = 7200; // 2 hours

export interface VenueVerificationResult {
  exists: boolean;
  verified: boolean;
  venueId?: string;
  capacity?: number;
  address?: string;
  source?: string;
  error?: string;
}

/**
 * Verify venue using Ticketmaster Discovery API
 * API: https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/
 */
async function verifyVenueTicketmaster(
  venueName: string,
  location: string
): Promise<VenueVerificationResult> {
  const TICKETMASTER_API_KEY = process.env.TICKETMASTER_API_KEY;

  if (!TICKETMASTER_API_KEY) {
    throw new Error('TICKETMASTER_API_KEY not configured');
  }

  const apiUrl = 'https://app.ticketmaster.com/discovery/v2/venues';
  const url = `${apiUrl}?keyword=${encodeURIComponent(venueName)}&locale=*&apikey=${TICKETMASTER_API_KEY}`;

  const response = await withTimeout(
    fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    }),
    5000,
    'Ticketmaster API timeout'
  );

  if (!response.ok) {
    throw new Error(`Ticketmaster API error: ${response.status}`);
  }

  const data = await response.json();
  const venues = data._embedded?.venues || [];

  const match = venues.find((v: any) => {
    const nameMatch = v.name.toLowerCase().includes(venueName.toLowerCase());
    const locationMatch = v.city?.name?.toLowerCase().includes(location.toLowerCase()) ||
                          v.country?.name?.toLowerCase().includes(location.toLowerCase());
    return nameMatch && locationMatch;
  });

  if (match) {
    return {
      exists: true,
      verified: true,
      venueId: match.id,
      capacity: match.capacity || null,
      address: match.address?.line1,
      source: 'ticketmaster',
    };
  }

  return { exists: false, verified: false };
}

/**
 * Verify venue using Google Places API (fallback)
 */
async function verifyVenueGooglePlaces(
  venueName: string,
  location: string
): Promise<VenueVerificationResult> {
  const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

  if (!GOOGLE_PLACES_API_KEY) {
    throw new Error('GOOGLE_PLACES_API_KEY not configured');
  }

  const query = `${venueName} ${location}`;
  const url = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(query)}&inputtype=textquery&fields=place_id,name,formatted_address&key=${GOOGLE_PLACES_API_KEY}`;

  const response = await withTimeout(
    fetch(url),
    5000,
    'Google Places API timeout'
  );

  if (!response.ok) {
    throw new Error(`Google Places API error: ${response.status}`);
  }

  const data = await response.json();

  if (data.status === 'OK' && data.candidates?.length > 0) {
    const place = data.candidates[0];
    return {
      exists: true,
      verified: true,
      venueId: place.place_id,
      address: place.formatted_address,
      source: 'google_places',
    };
  }

  return { exists: false, verified: false };
}

/**
 * Verify venue with caching and multiple data sources
 */
export async function verifyVenue(
  venueName: string,
  location: string
): Promise<VenueVerificationResult> {
  const cached = getCachedVenueData(venueName, location);
  if (cached) {
    console.log(`[Venue] Cache hit for: ${venueName}, ${location}`);
    return cached;
  }

  console.log(`[Venue] Verifying: ${venueName}, ${location}`);

  try {
    const result = await verifyVenueTicketmaster(venueName, location);
    setCachedVenueData(venueName, location, result, CACHE_DURATION);
    return result;
  } catch (error) {
    console.warn('[Venue] Ticketmaster failed, trying Google Places:', error);

    try {
      const result = await verifyVenueGooglePlaces(venueName, location);
      setCachedVenueData(venueName, location, result, CACHE_DURATION);
      return result;
    } catch (fallbackError) {
      console.error('[Venue] All verification methods failed:', fallbackError);
      return {
        exists: false,
        verified: false,
        error: 'Verification services unavailable',
      };
    }
  }
}
