import type { CommunityProfile, MediaItem, SavedInquiry } from '../types/heritage';

const KEYS = {
  likedMedia: 'ncv_liked_media_v1',
  userMedia: 'ncv_user_media_v1',
  inquiries: 'ncv_inquiries_v1',
  profile: 'ncv_community_profile_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadLikedMedia(): string[] {
  return readJson<string[]>(KEYS.likedMedia, []);
}

export function saveLikedMedia(ids: string[]): void {
  writeJson(KEYS.likedMedia, ids);
}

export function loadUserMedia(): MediaItem[] {
  return readJson<MediaItem[]>(KEYS.userMedia, []);
}

export function saveUserMedia(items: MediaItem[]): boolean {
  return writeJson(KEYS.userMedia, items);
}

export function loadInquiries(): SavedInquiry[] {
  return readJson<SavedInquiry[]>(KEYS.inquiries, []);
}

export function saveInquiries(items: SavedInquiry[]): void {
  writeJson(KEYS.inquiries, items);
}

export function loadCommunityProfile(): CommunityProfile | null {
  return readJson<CommunityProfile | null>(KEYS.profile, null);
}

export function saveCommunityProfile(profile: CommunityProfile): void {
  writeJson(KEYS.profile, profile);
}

// Haversine great-circle distance in kilometers
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
