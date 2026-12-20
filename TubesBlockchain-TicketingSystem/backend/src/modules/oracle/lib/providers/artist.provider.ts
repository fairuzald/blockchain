import { getCachedArtistData, setCachedArtistData } from "../cache";
import { withTimeout } from "../retry";

const CACHE_DURATION = 7200;

export interface ArtistVerificationResult {
  verified: boolean;
  confidence?: number; // Match confidence score (0-100)
  artistId?: string;
  followers?: number;
  genres?: string[];
  popularity?: number;
  imageUrl?: string;
  source?: string;
  error?: string;
}

interface MusicBrainzSearchResponse {
  artists: Array<{
    id: string;
    name: string;
    type?: string;
    "life-span"?: {
      begin?: string;
      ended?: boolean;
    };
    tags?: Array<{ name: string; count: number }>;
    score: number;
  }>;
}

interface LastFmArtistResponse {
  artist?: {
    name: string;
    mbid?: string;
    stats: {
      listeners: string;
      playcount: string;
    };
    tags?: {
      tag: Array<{ name: string }>;
    };
    image?: Array<{ "#text": string; size: string }>;
  };
}

async function verifyArtistMusicBrainz(
  artistName: string
): Promise<ArtistVerificationResult> {
  const url = `https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(artistName)}&fmt=json&limit=5`;

  const response = await withTimeout(
    fetch(url, {
      headers: {
        "User-Agent": "TicketingSystemBackend/1.0.0 (contact@example.com)",
      },
    }),
    5000,
    "MusicBrainz API timeout"
  );

  if (!response.ok) {
    throw new Error(`MusicBrainz API error: ${response.status}`);
  }

  const data = (await response.json()) as MusicBrainzSearchResponse;
  const artists = data.artists;

  if (artists.length === 0) {
    return { verified: false };
  }

  const exactMatch =
    artists.find((a) => a.name.toLowerCase() === artistName.toLowerCase()) ||
    artists[0]!;

  const genres = exactMatch.tags?.slice(0, 5).map((tag) => tag.name) || [];
  const popularity = Math.min(100, exactMatch.score);
  const confidence = exactMatch.score;

  return {
    verified: confidence >= 90, // 90% threshold for verification
    confidence,
    artistId: `musicbrainz:artist:${exactMatch.id}`,
    genres,
    popularity,
    source: "musicbrainz",
  };
}

async function verifyArtistLastFm(
  artistName: string
): Promise<ArtistVerificationResult> {
  const LASTFM_API_KEY = process.env.LASTFM_API_KEY;

  if (!LASTFM_API_KEY) {
    throw new Error("Last.fm API key not configured");
  }

  const url = `https://ws.audioscrobbler.com/2.0/?method=artist.getinfo&artist=${encodeURIComponent(artistName)}&api_key=${LASTFM_API_KEY}&format=json`;

  const response = await withTimeout(fetch(url), 5000, "Last.fm API timeout");

  if (!response.ok) {
    throw new Error(`Last.fm API error: ${response.status}`);
  }

  const data = (await response.json()) as LastFmArtistResponse;

  if (!data.artist) {
    return { verified: false };
  }

  const artist = data.artist;
  const listeners = parseInt(artist.stats.listeners);

  const popularity = Math.min(100, Math.floor(Math.log10(listeners + 1) * 10));
  const genres = artist.tags?.tag.slice(0, 5).map((tag) => tag.name) || [];
  const imageUrl = artist.image?.find(
    (img) => img.size === "large" || img.size === "extralarge"
  )?.[`#text`];

  return {
    verified: true,
    confidence: 100, // Last.fm returns exact matches, so 100% confidence
    artistId: artist.mbid
      ? `lastfm:artist:${artist.mbid}`
      : `lastfm:artist:${artist.name}`,
    followers: listeners,
    genres,
    popularity,
    imageUrl,
    source: "lastfm",
  };
}

export async function verifyArtist(
  artistName: string
): Promise<ArtistVerificationResult> {
  const cached = getCachedArtistData(artistName);
  if (cached) {
    console.log(`[Artist] Cache hit for: ${artistName}`);
    return cached as ArtistVerificationResult;
  }

  console.log(`[Artist] Verifying: ${artistName}`);

  let result: ArtistVerificationResult;

  try {
    if (process.env.LASTFM_API_KEY) {
      console.log("[Artist] Using Last.fm API");
      result = await verifyArtistLastFm(artistName);
    } else {
      console.log("[Artist] Using MusicBrainz API (no API key required)");
      result = await verifyArtistMusicBrainz(artistName);
    }

    setCachedArtistData(artistName, result, CACHE_DURATION);
    return result;
  } catch (error) {
    console.error(
      "[Artist] Primary verification failed, trying fallback:",
      error
    );

    try {
      result = await verifyArtistMusicBrainz(artistName);
      setCachedArtistData(artistName, result, CACHE_DURATION);
      return result;
    } catch (fallbackError) {
      console.error("[Artist] All verification methods failed:", fallbackError);
      return {
        verified: false,
        error:
          fallbackError instanceof Error
            ? fallbackError.message
            : "Verification failed",
      };
    }
  }
}

