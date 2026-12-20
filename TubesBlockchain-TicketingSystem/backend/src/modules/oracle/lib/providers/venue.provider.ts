import { getCachedVenueData, setCachedVenueData } from "../cache";
import { withTimeout } from "../retry";
import {
  VENUE_CACHE_DURATION_SECONDS,
  ORACLE_PROVIDER_TIMEOUT_MS,
} from "./venue-constants";

export interface VenueVerificationResult {
  exists: boolean;
  verified: boolean;
  venueId?: string;
  capacity?: number;
  address?: string;
  source?: string;
  error?: string;
}

async function verifyVenueTicketmaster(
  venueName: string,
  location: string
): Promise<VenueVerificationResult> {
  const TICKETMASTER_API_KEY = process.env.TICKETMASTER_API_KEY;

  if (!TICKETMASTER_API_KEY) {
    throw new Error("TICKETMASTER_API_KEY not configured");
  }

  const apiUrl = "https://app.ticketmaster.com/discovery/v2/venues";
  const url = `${apiUrl}?keyword=${encodeURIComponent(venueName)}&locale=*&apikey=${TICKETMASTER_API_KEY}`;

  const response = await withTimeout(
    fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }),
    ORACLE_PROVIDER_TIMEOUT_MS,
    "Ticketmaster API timeout"
  );

  if (!response.ok) {
    throw new Error(`Ticketmaster API error: ${response.status}`);
  }

  const data = (await response.json()) as Record<string, unknown>;
  const embedded = data._embedded as Record<string, unknown> | undefined;
  const venues = (embedded?.venues as Array<Record<string, unknown>>) || [];

  const match = venues.find((v) => {
    const name = v.name as string;
    const city = v.city as { name?: string } | undefined;
    const country = v.country as { name?: string } | undefined;

    const nameMatch = name.toLowerCase().includes(venueName.toLowerCase());
    const locationMatch =
      city?.name?.toLowerCase().includes(location.toLowerCase()) ||
      country?.name?.toLowerCase().includes(location.toLowerCase());
    return nameMatch && locationMatch;
  });

  if (match) {
    const address = match.address as { line1?: string } | undefined;
    return {
      exists: true,
      verified: true,
      venueId: match.id as string,
      capacity: match.capacity as number | undefined,
      address: address?.line1,
      source: "ticketmaster",
    };
  }

  return { exists: false, verified: false };
}

async function verifyVenueGooglePlaces(
  venueName: string,
  location: string
): Promise<VenueVerificationResult> {
  const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

  if (!GOOGLE_PLACES_API_KEY) {
    throw new Error("GOOGLE_PLACES_API_KEY not configured");
  }

  const query = `${venueName} ${location}`;
  const url = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(query)}&inputtype=textquery&fields=place_id,name,formatted_address&key=${GOOGLE_PLACES_API_KEY}`;

  const response = await withTimeout(
    fetch(url),
    ORACLE_PROVIDER_TIMEOUT_MS,
    "Google Places API timeout"
  );

  if (!response.ok) {
    throw new Error(`Google Places API error: ${response.status}`);
  }

  const data = (await response.json()) as Record<string, unknown>;

  if (
    data.status === "OK" &&
    Array.isArray(data.candidates) &&
    data.candidates.length > 0
  ) {
    const place = data.candidates[0] as {
      place_id: string;
      formatted_address: string;
    };
    return {
      exists: true,
      verified: true,
      venueId: place.place_id,
      address: place.formatted_address,
      source: "google_places",
    };
  }

  return { exists: false, verified: false };
}

export async function verifyVenue(
  venueName: string,
  location: string
): Promise<VenueVerificationResult> {
  const cached = getCachedVenueData(venueName, location);
  if (cached) {
    console.log(`[Venue] Cache hit for: ${venueName}, ${location}`);
    return cached as VenueVerificationResult;
  }

  console.log(`[Venue] Verifying: ${venueName}, ${location}`);

  try {
    const result = await verifyVenueTicketmaster(venueName, location);
    setCachedVenueData(
      venueName,
      location,
      result,
      VENUE_CACHE_DURATION_SECONDS
    );
    return result;
  } catch (error) {
    console.warn("[Venue] Ticketmaster failed, trying Google Places:", error);

    try {
      const result = await verifyVenueGooglePlaces(venueName, location);
      setCachedVenueData(
        venueName,
        location,
        result,
        VENUE_CACHE_DURATION_SECONDS
      );
      return result;
    } catch (fallbackError) {
      console.error("[Venue] All verification methods failed:", fallbackError);
      return {
        exists: false,
        verified: false,
        error: "Verification services unavailable",
      };
    }
  }
}

