/** Mean Earth radius in miles. Straight-line distance, not a walking route. */
const EARTH_RADIUS_MI = 3958.8;

export type DistancePoint = {
  coordsVerified: boolean;
  lat?: number;
  lng?: number;
};

export function haversineMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return EARTH_RADIUS_MI * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function hasVerifiedCoordinates<T extends DistancePoint>(
  row: T,
): row is T & { lat: number; lng: number } {
  return row.coordsVerified === true
    && typeof row.lat === 'number'
    && Number.isFinite(row.lat)
    && typeof row.lng === 'number'
    && Number.isFinite(row.lng);
}

/**
 * Verified coordinates sort nearest first.
 * Every other row stays in the Distance not available group, in the order given.
 */
export function partitionByVerifiedDistance<T extends DistancePoint>(
  rows: readonly T[],
  user: { lat: number; lng: number },
): { nearest: T[]; unavailable: T[] } {
  const nearest: Array<T & { lat: number; lng: number }> = [];
  const unavailable: T[] = [];
  for (const row of rows) {
    if (hasVerifiedCoordinates(row)) nearest.push(row);
    else unavailable.push(row);
  }
  nearest.sort((a, b) =>
    haversineMiles(user.lat, user.lng, a.lat, a.lng) - haversineMiles(user.lat, user.lng, b.lat, b.lng),
  );
  return { nearest, unavailable };
}
