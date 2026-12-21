import { digits } from '@/lib/phone';
import { parseResourceRow } from '@/lib/resourceCheck/parseResourceRow';
import type { FlaggedResource, IssueType, ResourceRecord } from '@/lib/resourceCheck/types';
import { RESOURCE_CHECK_USER_AGENT } from '@/lib/site';

const WEBSITE_TIMEOUT_MS = 12_000;
const WEBSITE_CONCURRENCY = 6;

type WebsiteProbe = {
  ok: boolean;
  status: number | null;
  html: string | null;
  error: string | null;
};

function normalizeKey(value: string | null | undefined): string {
  return (value ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function duplicateKey(resource: ResourceRecord): string {
  return `${normalizeKey(resource.name)}|${normalizeKey(resource.address)}`;
}

function isMalformedPhone(phone: string | null): boolean {
  if (!phone) return false;
  const trimmed = phone.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();
  if (/^(n\/a|na|none|unknown|—|-|\.)$/.test(lower)) return true;

  const digitCount = digits(trimmed).length;
  if (digitCount === 0) return true;
  return digitCount < 7;
}

function phoneAppearsInHtml(phone: string, html: string): boolean {
  const phoneDigits = digits(phone);
  if (phoneDigits.length < 7) return false;

  const htmlDigits = digits(html);
  if (htmlDigits.includes(phoneDigits)) return true;

  const last10 = phoneDigits.slice(-10);
  if (last10.length === 10 && htmlDigits.includes(last10)) return true;

  const last7 = phoneDigits.slice(-7);
  if (last7.length === 7 && htmlDigits.includes(last7)) return true;

  return false;
}

function normalizeWebsiteUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function probeWebsite(url: string): Promise<WebsiteProbe> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEBSITE_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'User-Agent': RESOURCE_CHECK_USER_AGENT,
      },
    });

    const contentType = response.headers.get('content-type') ?? '';
    let html: string | null = null;
    if (contentType.includes('text/html') || contentType.includes('text/plain')) {
      html = await response.text();
    }

    return {
      ok: response.ok && response.status === 200,
      status: response.status,
      html,
      error: response.ok ? null : `HTTP ${response.status}`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Request failed';
    return { ok: false, status: null, html: null, error: message };
  } finally {
    clearTimeout(timer);
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current]);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

function pushFlag(
  flags: FlaggedResource[],
  resource: ResourceRecord,
  issue: IssueType,
  detail: string,
) {
  flags.push({ ...resource, issue, detail });
}

function findDuplicateFlags(resources: ResourceRecord[]): FlaggedResource[] {
  const groups = new Map<string, ResourceRecord[]>();
  for (const resource of resources) {
    const key = duplicateKey(resource);
    const group = groups.get(key) ?? [];
    group.push(resource);
    groups.set(key, group);
  }

  const flags: FlaggedResource[] = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const ids = group.map(r => String(r.id)).join(', ');
    for (const resource of group) {
      pushFlag(
        flags,
        resource,
        'duplicate',
        `Shares name and address with ${group.length - 1} other resource(s): ${ids}`,
      );
    }
  }
  return flags;
}

export type ResourceCheckSummary = {
  totalResources: number;
  flaggedCount: number;
  flags: FlaggedResource[];
  checkedAt: string;
};

export async function checkResources(rows: Record<string, unknown>[]): Promise<ResourceCheckSummary> {
  const resources = rows
    .map(parseResourceRow)
    .filter((r): r is ResourceRecord => r != null);

  const flags: FlaggedResource[] = [];

  for (const resource of resources) {
    if (!resource.phone && !resource.address) {
      pushFlag(
        flags,
        resource,
        'missing_contact_info',
        'Resource has no phone number and no address.',
      );
    }

    if (isMalformedPhone(resource.phone)) {
      pushFlag(
        flags,
        resource,
        'malformed_phone',
        resource.phone
          ? `Phone "${resource.phone}" has fewer than 7 digits or looks invalid.`
          : 'Phone field is present but invalid.',
      );
    }
  }

  flags.push(...findDuplicateFlags(resources));

  const withWebsites = resources.filter(r => r.websiteUrl);
  const probes = await mapWithConcurrency(withWebsites, WEBSITE_CONCURRENCY, async resource => {
    const url = normalizeWebsiteUrl(resource.websiteUrl!);
    if (!url) {
      return {
        resource,
        probe: { ok: false, status: null, html: null, error: 'Invalid website URL' } satisfies WebsiteProbe,
      };
    }
    const probe = await probeWebsite(url);
    return { resource, probe };
  });

  for (const { resource, probe } of probes) {
    const url = normalizeWebsiteUrl(resource.websiteUrl!) ?? resource.websiteUrl!;
    if (!probe.ok) {
      pushFlag(
        flags,
        resource,
        'website_down',
        probe.error
          ? `Could not reach ${url}: ${probe.error}`
          : `Could not reach ${url}.`,
      );
      continue;
    }

    if (resource.phone && probe.html && !phoneAppearsInHtml(resource.phone, probe.html)) {
      pushFlag(
        flags,
        resource,
        'phone_not_on_website',
        `Phone "${resource.phone}" was not found on ${url}.`,
      );
    }
  }

  return {
    totalResources: resources.length,
    flaggedCount: flags.length,
    flags,
    checkedAt: new Date().toISOString(),
  };
}
