import NodeCache from 'node-cache';

const cache = new NodeCache({
  stdTTL: 3600, // Default TTL: 1 hour
  checkperiod: 120, // Check for expired keys every 2 minutes
  useClones: false,
});

export interface CacheEntry<T> {
  value: T;
  cachedAt: number;
}

export function getCachedTaxRate(region: string): number | null {
  const key = `tax:${region}`;
  const value = cache.get<number>(key);
  return value ?? null;
}

export function setCachedTaxRate(region: string, value: number, ttlSeconds?: number): void {
  const key = `tax:${region}`;
  cache.set(key, value, ttlSeconds);
}

export function getCachedVenueData(venueName: string, location: string): any | null {
  const key = `venue:${venueName}:${location}`;
  return cache.get(key) ?? null;
}

export function setCachedVenueData(
  venueName: string,
  location: string,
  data: any,
  ttlSeconds?: number
): void {
  const key = `venue:${venueName}:${location}`;
  cache.set(key, data, ttlSeconds);
}

export function getCachedArtistData(artistName: string): any | null {
  const key = `artist:${artistName}`;
  return cache.get(key) ?? null;
}

export function setCachedArtistData(artistName: string, data: any, ttlSeconds?: number): void {
  const key = `artist:${artistName}`;
  cache.set(key, data, ttlSeconds);
}

export function clearCache(): void {
  cache.flushAll();
}

export function getCacheStats() {
  return cache.getStats();
}
