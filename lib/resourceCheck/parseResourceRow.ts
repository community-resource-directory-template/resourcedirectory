import type { ResourceRecord } from '@/lib/resourceCheck/types';

function cellStr(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed || null;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return null;
}

function websiteFromRow(row: Record<string, unknown>): string | null {
  return (
    cellStr(row.Website_URL)
    ?? cellStr(row.website_url)
    ?? cellStr(row.website)
    ?? cellStr(row.Website)
    ?? cellStr(row.url)
    ?? null
  );
}

/** Maps a Supabase `Resources` row into the fields used by the checker. */
export function parseResourceRow(row: Record<string, unknown>): ResourceRecord | null {
  const name = cellStr(row.name)?.trim();
  if (!name) return null;

  const idRaw = row.id;
  const id: string | number =
    idRaw !== undefined && idRaw !== null
      ? (typeof idRaw === 'string' || typeof idRaw === 'number' ? idRaw : String(idRaw))
      : name;

  const address =
    cellStr(row.address) ?? cellStr(row.location) ?? cellStr(row.street);
  const phone = cellStr(row.phone) ?? cellStr(row.phone_number);

  return {
    id,
    name,
    address,
    phone,
    websiteUrl: websiteFromRow(row),
  };
}
