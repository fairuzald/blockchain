import NodeCache from 'node-cache';

const cache = new NodeCache({
  stdTTL: 3600,
  checkperiod: 120,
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
  if (ttlSeconds !== undefined) {
    cache.set(key, value, ttlSeconds);
  } else {
    cache.set(key, value);
  }
}

export function getCachedVenueData(venueName: string, location: string): unknown | null {
  const key = `venue:${venueName}:${location}`;
  return cache.get(key) ?? null;
}

export function setCachedVenueData(
  venueName: string,
  location: string,
  data: unknown,
  ttlSeconds?: number
): void {
  const key = `venue:${venueName}:${location}`;
  if (ttlSeconds !== undefined) {
    cache.set(key, data, ttlSeconds);
  } else {
    cache.set(key, data);
  }
}

export function getCachedArtistData(artistName: string): unknown | null {
  const key = `artist:${artistName}`;
  return cache.get(key) ?? null;
}

export function setCachedArtistData(artistName: string, data: unknown, ttlSeconds?: number): void {
  const key = `artist:${artistName}`;
  if (ttlSeconds !== undefined) {
    cache.set(key, data, ttlSeconds);
  } else {
    cache.set(key, data);
  }
}

export function clearCache(): void {
  cache.flushAll();
}

export function getCacheStats(): {
  keys: number;
  hits: number;
  misses: number;
  ksize: number;
  vsize: number;
} {
  return cache.getStats();
}
