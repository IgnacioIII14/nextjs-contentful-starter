// Coordinate helpers for points of sale (pure, testable).

export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapPoint extends LatLng {
  id: string;
  name: string;
  typeLabel: string;
  address: string;
  municipality: string;
  directionsUrl: string;
  placeUrl: string;
}

/** Default map center: Girardota town center. */
export const GIRARDOTA: LatLng = { lat: 6.3788, lng: -75.4467 };

const valid = (lat: number, lng: number) =>
  Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

const PATTERNS = [
  /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/, // .../@6.37,-75.44,17z
  /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/, // ...!3d6.37!4d-75.44 (exact place pin)
  /[?&](?:q|query|destination|ll)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/, // ?q=6.37,-75.44
];

/** Extracts coordinates from a long Google Maps URL. Short links (maps.app.goo.gl) carry none. */
export function coordsFromMapsUrl(url?: string): LatLng | null {
  if (!url) return null;
  const decoded = decodeURIComponent(url);
  // Prefer the exact pin (!3d!4d) over the viewport center (@).
  for (const re of [PATTERNS[1], PATTERNS[2], PATTERNS[0]]) {
    const m = decoded.match(re);
    if (m) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (valid(lat, lng)) return { lat, lng };
    }
  }
  return null;
}

/** Explicit lat/lng win; otherwise try the Google Maps link. */
export function pointCoords(p: { lat?: number; lng?: number; mapUrl?: string }): LatLng | null {
  if (p.lat !== undefined && p.lng !== undefined && valid(p.lat, p.lng)) return { lat: p.lat, lng: p.lng };
  return coordsFromMapsUrl(p.mapUrl);
}

export function directionsUrl(c: LatLng): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;
}

export function searchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
