import { getCachedArtistData, setCachedArtistData } from './cache';
import { withTimeout } from './retry';

const CACHE_DURATION = 7200; // 2 hours

export interface ArtistVerificationResult {
  verified: boolean;
  artistId?: string;
  followers?: number;
  genres?: string[];
  popularity?: number;
  imageUrl?: string;
  source?: string;
  error?: string;
}

interface SpotifyAuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface SpotifySearchResponse {
  artists: {
    items: Array<{
      id: string;
      name: string;
      followers: { total: number };
      genres: string[];
      popularity: number;
      images: Array<{ url: string }>;
    }>;
  };
}

let spotifyAccessToken: string | null = null;
let tokenExpiresAt: number = 0;

/**
 * Get Spotify access token using Client Credentials flow
 */
async function getSpotifyAccessToken(): Promise<string> {
  if (spotifyAccessToken && Date.now() < tokenExpiresAt) {
    return spotifyAccessToken;
  }

  const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
  const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;

  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET) {
    throw new Error('Spotify credentials not configured');
  }

  const credentials = Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString('base64');

  const response = await withTimeout(
    fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    }),
    5000,
    'Spotify auth timeout'
  );

  if (!response.ok) {
    throw new Error(`Spotify auth failed: ${response.status}`);
  }

  const data: SpotifyAuthResponse = await response.json();
  spotifyAccessToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in * 1000) - 60000; // Refresh 1 minute before expiry

  return spotifyAccessToken;
}

/**
 * Verify artist using Spotify Web API
 * API: https://developer.spotify.com/documentation/web-api/
 */
async function verifyArtistSpotify(artistName: string): Promise<ArtistVerificationResult> {
  const accessToken = await getSpotifyAccessToken();

  const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(artistName)}&type=artist&limit=5`;

  const response = await withTimeout(
    fetch(url, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    }),
    5000,
    'Spotify API timeout'
  );

  if (!response.ok) {
    throw new Error(`Spotify API error: ${response.status}`);
  }

  const data: SpotifySearchResponse = await response.json();
  const artists = data.artists.items;

  if (artists.length === 0) {
    return { verified: false };
  }

  const exactMatch = artists.find(
    (a) => a.name.toLowerCase() === artistName.toLowerCase()
  ) || artists[0];

  return {
    verified: true,
    artistId: `spotify:artist:${exactMatch.id}`,
    followers: exactMatch.followers.total,
    genres: exactMatch.genres,
    popularity: exactMatch.popularity,
    imageUrl: exactMatch.images[0]?.url,
    source: 'spotify',
  };
}

/**
 * Verify artist with caching
 */
export async function verifyArtist(artistName: string): Promise<ArtistVerificationResult> {
  const cached = getCachedArtistData(artistName);
  if (cached) {
    console.log(`[Artist] Cache hit for: ${artistName}`);
    return cached;
  }

  console.log(`[Artist] Verifying: ${artistName}`);

  try {
    const result = await verifyArtistSpotify(artistName);
    setCachedArtistData(artistName, result, CACHE_DURATION);
    return result;
  } catch (error) {
    console.error('[Artist] Verification failed:', error);
    return {
      verified: false,
      error: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}
