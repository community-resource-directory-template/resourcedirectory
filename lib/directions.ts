/**
 * Google Maps directions from the address text only.
 * Coordinates are never part of the link.
 */
const MULTI_ADDRESS = /\d[^/\d]*\/[^/\d]*\d|\d[^0-9]*\band\b[^0-9]*\d/i;
const VAGUE_PLACE = /\b(?:multiple|various)\b/i;
const ADDRESS_URL = /http|www\.|\.(?:com|org|gov)\//i;

export function googleMapsDirectionsUrl(address: string | null | undefined): string | undefined {
  const trimmed = address?.trim() ?? '';
  if (!trimmed) return undefined;
  if (MULTI_ADDRESS.test(trimmed) || VAGUE_PLACE.test(trimmed) || ADDRESS_URL.test(trimmed)) return undefined;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(trimmed)}`;
}
