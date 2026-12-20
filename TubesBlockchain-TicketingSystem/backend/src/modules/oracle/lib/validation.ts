const VALID_REGIONS = [
  'DKI_Jakarta',
  'Jawa_Barat',
  'Jawa_Tengah',
  'Jawa_Timur',
  'Bali',
  'Sumatera_Utara',
  'Sumatera_Barat',
  'Sumatera_Selatan',
  'Kalimantan_Timur',
  'Kalimantan_Barat',
  'Sulawesi_Selatan',
  'Sulawesi_Utara',
  'Papua',
  'Aceh',
  'Riau',
];

export function validateRegion(region: string | null | undefined): boolean {
  if (!region || typeof region !== 'string') return false;
  if (region.length > 50) return false;
  if (!/^[a-zA-Z_]+$/.test(region)) return false;

  return VALID_REGIONS.includes(region);
}

export function sanitizeRegion(region: string): string {
  return region.trim().replace(/[^a-zA-Z_]/g, '_');
}

export function validateVenueName(venueName: string | null | undefined): boolean {
  if (!venueName || typeof venueName !== 'string') return false;
  if (venueName.length < 3 || venueName.length > 100) return false;

  return true;
}

export function validateArtistName(artistName: string | null | undefined): boolean {
  if (!artistName || typeof artistName !== 'string') return false;
  if (artistName.length < 2 || artistName.length > 100) return false;

  return true;
}

export function validateLocation(location: string | null | undefined): boolean {
  if (!location || typeof location !== 'string') return false;
  if (location.length < 2 || location.length > 100) return false;

  return true;
}

export function getAvailableRegions(): string[] {
  return [...VALID_REGIONS];
}
