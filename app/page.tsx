'use client';

/**
 * Community resource directory — full-fidelity Next.js page
 * =====================================================
 * Pixel-perfect recreation of the original HTML prototype.
 *
 * Setup
 * -----
 * 1.  npm install lucide-react
 * 2.  In app/globals.css, add:
 *       @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
 * 3.  In tailwind.config.ts extend theme.fontFamily:
 *       display: ['"DM Serif Display"', 'serif'],
 *       sans:    ['"DM Sans"', 'sans-serif'],
 *     Or just rely on the injected <style> below (works out of the box).
 */

import Link from 'next/link';
import { useState, useMemo, useCallback, useRef, useEffect, type RefObject } from 'react';
import {
  Layers, Phone, MapPin, Clock, Search, X, Zap, ExternalLink, Info,
  Share2, Check, Shield, LogOut,
} from 'lucide-react';
import { getSupabase } from '@/lib/supabaseClient';
import { AboutSection } from '@/components/about/AboutSection';
import { PortalSection } from '@/components/portal/PortalSection';
import type { FavoriteResource } from '@/components/portal/MyQuickList';
import { FavoriteHeart } from '@/components/favorites/FavoriteHeart';
import { AdminRequestsLink } from '@/components/admin/AdminRequestsLink';
import { useSessionUser } from '@/lib/auth/useSessionUser';
import { useFavorites } from '@/lib/auth/useFavorites';
import { InfoCanChangeNotice } from '@/components/directory/InfoCanChangeNotice';
import { HeaderDisclosuresLink } from '@/components/site/HeaderDisclosuresLink';
import { SiteFooter } from '@/components/site/SiteFooter';
import { googleMapsDirectionsUrl } from '@/lib/directions';
import { haversineMiles, hasVerifiedCoordinates, partitionByVerifiedDistance } from '@/lib/distance';
import { pathToTab, tabToPath } from '@/lib/navTabRoutes';
import {
  loadOfflineResources,
  saveOfflineResources,
} from '@/lib/offlineStore';
import { useTranslation } from '@/lib/LanguageContext';
import { formatCalendarDate } from '@/lib/formatCalendarDate';
import type { TranslationSchema } from '@/lib/translations';
import { translations } from '@/lib/translations';
import {
  EMERGENCY_HOTLINE_DISPLAY,
  EMERGENCY_HOTLINE_TEL,
  EMERGENCY_SHELTER_DISPLAY,
  EMERGENCY_SHELTER_TEL,
  SITE_CITY,
} from '@/lib/site';
// ─── types ────────────────────────────────────────────────────
type Cat =
  | 'hotline' | 'shelter' | 'meal'   | 'clinic'  | 'mental'  | 'drug'
  | 'counseling' | 'medicaid' | 'reentry' | 'utility' | 'legal'
  | 'jobs' | 'veteran' | 'lgbtq' | 'dropin' | 'food' | 'housing';

type Badge = 'free' | 'low' | 'hotline' | 'info';

type NavTab = 'directory' | 'portal' | 'about';

interface Resource {
  id: string | number;
  /** Original `category` from Supabase (trimmed) for case-insensitive chip filtering. */
  categoryRaw: string;
  cat: Cat;
  n: string;   // name
  a?: string;  // address
  p?: string;  // phone
  h?: string;  // hours
  d?: string;  // description
  b: Badge;
  u?: boolean; // urgent / priority
  yh?: string; // Y=accessible  H=Spanish
  t: string;   // search tags
  zip?: string;
  lat?: number;
  lng?: number;
  /** `Resources.last_verified` — calendar date, shown as "Last checked". */
  lastVerified?: string;
  /** `Resources.coords_verified` — true only after the geocode checks all pass. */
  coordsVerified: boolean;
}

// ─── category palette (labels come from translations at runtime) ─────
const CAT_META: Record<Cat, { icon: string; accent: string; bg: string }> = {
  hotline:    { icon: '📞', accent: '#C62828', bg: '#FFEBEE' },
  shelter:    { icon: '🏠', accent: '#1565C0', bg: '#E3F2FD' },
  meal:       { icon: '🍽️', accent: '#E65100', bg: '#FFF3E0' },
  clinic:     { icon: '🩺', accent: '#0077A8', bg: '#E1F5FE' },
  mental:     { icon: '🧠', accent: '#6A1B9A', bg: '#F3E5F5' },
  drug:       { icon: '💊', accent: '#4E342E', bg: '#EFEBE9' },
  counseling: { icon: '💬', accent: '#00838F', bg: '#E0F7FA' },
  medicaid:   { icon: '📋', accent: '#1B5E20', bg: '#E8F5E9' },
  reentry:    { icon: '🔓', accent: '#37474F', bg: '#ECEFF1' },
  utility:    { icon: '💡', accent: '#F57F17', bg: '#FFFDE7' },
  legal:      { icon: '⚖️', accent: '#283593', bg: '#E8EAF6' },
  jobs:       { icon: '💼', accent: '#00695C', bg: '#E0F2F1' },
  veteran:    { icon: '🎖️', accent: '#4527A0', bg: '#EDE7F6' },
  lgbtq:      { icon: '🏳️‍🌈', accent: '#AD1457', bg: '#FCE4EC' },
  dropin:     { icon: '🚪', accent: '#558B2F', bg: '#F1F8E9' },
  food:       { icon: '🥫', accent: '#2E7D32', bg: '#E8F5E9' },
  housing:    { icon: '🏘️', accent: '#B8470A', bg: '#FBE9E7' },
};

const ORDER: Cat[] = [
  'hotline','shelter','meal','clinic','mental','drug',
  'counseling','medicaid','reentry','utility','legal',
  'jobs','veteran','lgbtq','dropin','food','housing',
];

const BADGE_COLORS: Record<Badge, { bg: string; color: string }> = {
  free:    { bg: '#E8F5E9', color: '#2E7D32' },
  low:     { bg: '#FFF8E1', color: '#E65100' },
  hotline: { bg: '#FFEBEE', color: '#C62828' },
  info:    { bg: '#E1F5FE', color: '#0077A8' },
};

function buildCat(t: TranslationSchema): Record<Cat, { label: string; icon: string; accent: string; bg: string }> {
  const out = {} as Record<Cat, { label: string; icon: string; accent: string; bg: string }>;
  for (const cat of ORDER) {
    out[cat] = { ...CAT_META[cat], label: t.categories[cat] };
  }
  return out;
}

function buildBadgeStyle(t: TranslationSchema): Record<Badge, { bg: string; color: string; label: string }> {
  return {
    free:    { ...BADGE_COLORS.free, label: t.badges.free },
    low:     { ...BADGE_COLORS.low, label: t.badges.low },
    hotline: { ...BADGE_COLORS.hotline, label: t.badges.hotline },
    info:    { ...BADGE_COLORS.info, label: t.badges.info },
  };
}

const CATS = new Set<Cat>(ORDER);

/**
 * Maps each UI category to possible Supabase `category` strings (any casing).
 * Matching is case-insensitive; hyphens / `&` are normalized before compare.
 * Use overlapping phrases carefully — grouping uses longest-alias wins on ties.
 */
const CATEGORY_DB_ALIASES: Record<Cat, readonly string[]> = {
  hotline: [
    'hotline', 'hotlines', 'important hotline', 'crisis', 'crisis line', 'suicide',
    '988', '911', '211', 'helpline', 'phone line', 'warm line', 'national hotline',
  ],
  shelter: [
    'shelter', 'shelters', 'emergency shelter', 'homeless shelter', 'public shelter',
    'housing', 'housings', 'overnight shelter', 'warming shelter', 'respite shelter',
    'shelters and housing', 'shelters & housing',
  ],
  meal: [
    'meal', 'meals', 'meal site', 'meal sites', 'community meal', 'food service',
    'lunch', 'lunches', 'dinner', 'dinners', 'breakfast', 'soup kitchen',
    'food', 'foods', 'hot meal', 'hot meals', 'congregate meal',
  ],
  clinic: [
    'clinic', 'clinics', 'health clinic', 'fqhc', 'community health', 'medical',
    'primary care', 'walk in clinic', 'walk-in clinic', 'health center', 'health centres',
  ],
  mental: [
    'mental', 'mental health', 'behavioral health', 'behavioral', 'psychiatric',
    'psychiatry', 'therapy outpatient', 'counseling crisis', 'bhs',
  ],
  drug: [
    'drug', 'drugs', 'alcohol', 'substance', 'substances', 'addiction', 'addictions',
    'aod', 'mat program', 'medication assisted', 'detox', 'detoxification', 'recovery', 'opioid', 'opioids',
    'drug and alcohol', 'drug & alcohol', 'alcohol and drug', 'chemical dependency',
    'sober', 'sobriety',
  ],
  counseling: [
    'counseling', 'counseling services', 'therapy', 'therapist', 'therapists',
    'psychotherapy', 'talk therapy', 'mental health counseling',
  ],
  medicaid: [
    'medicaid', 'medicare', 'insurance enrollment', 'benefits enrollment',
    'coverage', 'health insurance help',
  ],
  reentry: [
    'reentry', 're-entry', 're entry', 'parole', 'probation', 'returning citizen',
    'formerly incarcerated', 'reintegration',
  ],
  utility: [
    'utility', 'utilities', 'utility assistance', 'energy assistance', 'heap',
    'electric bill', 'gas bill', 'weatherization', 'shutoff', 'disconnect',
  ],
  legal: [
    'legal', 'legal services', 'legal aid', 'lawyer', 'attorney', 'eviction',
    'tenant rights', 'housing court', 'civil legal',
  ],
  jobs: [
    'job', 'jobs', 'employment', 'workforce', 'career', 'careers', 'job training',
    'income support', 'unemployment',
  ],
  veteran: [
    'veteran', 'veterans', 'veterans affairs', 'va hospital', 'va medical',
    'military', 'service member', 'vet center', 'vosb',
  ],
  lgbtq: [
    'lgbtq', 'lgbtq+', 'lgbt', 'lgbt+', 'queer', 'transgender', 'trans', 'pride',
    'gender affirming',
  ],
  dropin: [
    'dropin', 'drop-in', 'drop in', 'drop in center', 'drop-in center', 'drop in centres',
    'day center', 'resource center walk in', 'walk in center',
  ],
  food: [
    'food bank', 'food banks', 'food pantry', 'food pantries', 'pantry', 'pantries',
    'groceries', 'hunger relief', 'snap', 'wic', 'commodities',
  ],
  housing: [
    'housing program', 'housing programs', 'section 8', 'section eight', 'voucher',
    'vouchers', 'hmud', 'public housing', 'affordable housing', 'supportive housing',
    'rapid rehousing', 'housing first', 'cmha', 'chn housing',
  ],
};

function cellStr(v: unknown): string | undefined {
  if (v == null) return undefined;
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return undefined;
}

function categoryFromRow(row: Record<string, unknown>): unknown {
  return row.category ?? row.Category;
}

/** Lowercase, collapse spaces, treat `-` and `&` like words for fuzzy DB matching. */
function normalizedDbCategory(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ');
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Phrase match: long needles use includes(); short needles use non-alphanumeric boundaries. */
function containsPhrase(haystack: string, needle: string): boolean {
  if (!needle) return false;
  if (needle.length >= 5) return haystack.includes(needle);
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(needle)}($|[^a-z0-9])`);
  return re.test(haystack);
}

/** True if normalized DB text matches a single alias (case-insensitive; `-` / `&` normalized). */
function tokenMatches(normDb: string, alias: string): boolean {
  const a = normalizedDbCategory(alias);
  if (!normDb || !a) return false;
  if (normDb === a) return true;
  if (containsPhrase(normDb, a)) return true;
  if (normDb.length >= 3 && containsPhrase(a, normDb)) return true;
  return false;
}

function dbMatchesAnyAlias(normDb: string, aliases: readonly string[]): boolean {
  return aliases.some(alias => tokenMatches(normDb, alias));
}

/** Map DB category text to a UI section (for “All” grouping). Longest matching alias wins ties. */
function resolveCatFromDbCategory(raw: unknown): Cat {
  const norm = normalizedDbCategory(cellStr(raw) ?? '');
  if (!norm) return 'hotline';
  if (CATS.has(norm as Cat)) return norm as Cat;
  for (const key of ORDER) {
    if (normalizedDbCategory(translations.en.categories[key]) === norm) return key;
  }

  let best: Cat = 'hotline';
  let bestLen = 0;
  for (const key of ORDER) {
    for (const alias of CATEGORY_DB_ALIASES[key]) {
      const an = normalizedDbCategory(alias);
      if (!an) continue;
      if (tokenMatches(norm, an) && an.length > bestLen) {
        bestLen = an.length;
        best = key;
      }
    }
  }
  if (bestLen > 0) return best;
  return 'hotline';
}

/** Chip filter: DB `category` string matches this UI bucket if it hits any mapped alias (case-insensitive). */
function categoryMatchesChip(categoryRaw: string, selected: Cat): boolean {
  const norm = normalizedDbCategory(categoryRaw);
  if (!norm) return false;
  if (norm === selected.toLowerCase()) return true;
  if (normalizedDbCategory(translations.en.categories[selected]) === norm) return true;
  return dbMatchesAnyAlias(norm, CATEGORY_DB_ALIASES[selected]);
}

function parseBadge(raw: unknown): Badge {
  const s = cellStr(raw)?.trim().toLowerCase();
  if (s === 'free' || s === 'low' || s === 'hotline' || s === 'info') return s;
  return 'info';
}

function yhFromRow(row: Record<string, unknown>): string | undefined {
  const direct = cellStr(row.yh)?.trim();
  if (direct) return direct;
  const acc = row.accessible ?? row.wheelchair_accessible;
  const spa = row.spanish ?? row.spanish_speaking;
  const y = acc === true || acc === 'true' || acc === 'Y' || acc === 'y';
  const h = spa === true || spa === 'true' || spa === 'H' || spa === 'h';
  if (y && h) return 'Y/H';
  if (y) return 'Y';
  if (h) return 'H';
  return undefined;
}

/** Maps `resources` table columns (name, category, phone, …) to the card model. */
function mapResourcesRow(row: Record<string, unknown>): Resource | null {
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
  const hours = cellStr(row.hours) ?? cellStr(row.hours_text);
  const description = cellStr(row.description) ?? cellStr(row.details);
  const tags =
    cellStr(row.tags) ??
    cellStr(row.search_tags) ??
    '';

  const urgent =
    row.urgent === true ||
    row.priority === true ||
    row.u === true ||
    cellStr(row.urgent)?.toLowerCase() === 'true';

  const catCell = categoryFromRow(row);
  const categoryRaw = cellStr(catCell)?.trim() ?? '';
  const zip = normalizeZip(row.zip_code ?? row.zip ?? row.zipCode);
  const lat = parseCoordinate(row.latitude ?? row.lat);
  const lng = parseCoordinate(row.longitude ?? row.lng ?? row.lon);

  return {
    id,
    categoryRaw,
    cat: resolveCatFromDbCategory(catCell),
    n: name,
    a: address,
    p: phone,
    h: hours,
    d: description,
    b: parseBadge(row.badge),
    u: urgent || undefined,
    yh: yhFromRow(row),
    t: tags,
    zip,
    lat,
    lng,
    lastVerified: cellStr(row.last_verified)?.trim().slice(0, 10),
    coordsVerified: row.coords_verified === true || row.coords_verified === 'true' || row.coords_verified === 1,
  };
}

// ─── helpers ──────────────────────────────────────────────────
function digits(p: string) { return p.replace(/\D/g, ''); }
function dialable(p: string) { return digits(p).length >= 7; }

function parseCoordinate(raw: unknown): number | undefined {
  if (raw == null || raw === '') return undefined;
  const n = typeof raw === 'number' ? raw : Number.parseFloat(String(raw).trim());
  return Number.isFinite(n) ? n : undefined;
}

function normalizeZip(raw: unknown): string | undefined {
  const s = cellStr(raw)?.trim();
  if (!s) return undefined;
  const d = s.replace(/\D/g, '').slice(0, 5);
  return d.length === 5 ? d : undefined;
}

function parseZipSearchQuery(q: string): string | null {
  const trimmed = q.trim();
  return /^\d{5}$/.test(trimmed) ? trimmed : null;
}

function resourceMatchesQuery(r: Resource, q: string): boolean {
  const trimmed = q.trim();
  if (!trimmed) return true;
  const zipQuery = parseZipSearchQuery(trimmed);
  if (zipQuery) return r.zip === zipQuery;
  const hay = `${r.n} ${r.d ?? ''} ${r.a ?? ''} ${r.p ?? ''} ${r.t} ${r.zip ?? ''}`.toLowerCase();
  return hay.includes(trimmed.toLowerCase());
}

function resourceDistanceMi(
  r: Resource,
  user: { lat: number; lng: number } | null,
): number | undefined {
  if (!user || !hasVerifiedCoordinates(r)) return undefined;
  return haversineMiles(user.lat, user.lng, r.lat, r.lng);
}

function formatDistanceMi(mi: number, t: TranslationSchema): string {
  if (mi < 0.1) return t.lessThanPointOneMiles;
  return `${mi.toFixed(1)} ${t.milesAway}`;
}

// ─── ShareButton (Web Share API + clipboard fallback) ─────────
type SharePayload = { title: string; text: string; url?: string };

function buildClipboardText(payload: SharePayload): string {
  const lines = [payload.text.trim()];
  if (payload.url) lines.push(payload.url);
  return lines.filter(Boolean).join('\n');
}

function ShareButton({
  payload,
  t,
  label,
}: {
  payload: SharePayload;
  t: TranslationSchema;
  label?: string;
}) {
  const buttonLabel = label ?? t.shareButton;
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const flashTooltip = useCallback((kind: 'copied' | 'error') => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (kind === 'copied') {
      setCopied(true);
      setError(false);
    } else {
      setError(true);
      setCopied(false);
    }
    timerRef.current = setTimeout(() => {
      setCopied(false);
      setError(false);
    }, 1600);
  }, []);

  const handleClick = useCallback(async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: payload.title,
          text: payload.text,
          ...(payload.url ? { url: payload.url } : {}),
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    const text = buildClipboardText(payload);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        flashTooltip('copied');
        return;
      }
      throw new Error('Clipboard unavailable');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        flashTooltip(ok ? 'copied' : 'error');
      } catch {
        flashTooltip('error');
      }
    }
  }, [payload, flashTooltip]);

  const tooltipText = error ? t.shareFailedTooltip : copied ? t.copiedTooltip : null;

  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        onClick={handleClick}
        aria-label={t.shareAria(payload.title)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          padding: '5px 11px', borderRadius: 7,
          fontSize: '.72rem', fontWeight: 600,
          background: '#F0EEE9', color: '#2E2B27',
          border: 'none', cursor: 'pointer', fontFamily: 'inherit',
          transition: 'background .15s',
        }}
        onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = '#E2DED7')}
        onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = '#F0EEE9')}
      >
        {copied ? <Check size={11} strokeWidth={2.5} /> : <Share2 size={11} strokeWidth={2.5} />}
        {copied ? t.copiedTooltip : buttonLabel}
      </button>
      {tooltipText && (
        <span
          role="status"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 6px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#0A2342',
            color: '#fff',
            fontSize: '.66rem',
            fontWeight: 600,
            padding: '4px 8px',
            borderRadius: 6,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            boxShadow: '0 4px 12px rgba(10,35,66,.2)',
            zIndex: 5,
          }}
        >
          {tooltipText}
        </span>
      )}
    </span>
  );
}

function buildResourceShareText(r: Resource): string {
  const parts = [r.n];
  if (r.p) parts.push(`Phone: ${r.p}`);
  if (r.a) parts.push(`Address: ${r.a}`);
  return parts.join('\n');
}

// ─── ResourceCard ─────────────────────────────────────────────
function ResourceCard({
  r,
  t,
  cat,
  badgeStyle,
  distanceMi,
  showCategory = false,
  showFavorite = false,
  isFavorite = false,
  onToggleFavorite,
}: {
  r: Resource;
  t: TranslationSchema;
  cat: Record<Cat, { label: string; icon: string; accent: string; bg: string }>;
  badgeStyle: Record<Badge, { bg: string; color: string; label: string }>;
  distanceMi?: number;
  showCategory?: boolean;
  showFavorite?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}) {
  const m  = cat[r.cat];
  const bs = badgeStyle[r.b];
  const ph = r.p ?? '';
  const directionsUrl = googleMapsDirectionsUrl(r.a);
  const distanceLabel = distanceMi != null ? formatDistanceMi(distanceMi, t) : null;
  const { locale } = useTranslation();
  const checkedOn = r.lastVerified ? formatCalendarDate(r.lastVerified, locale) : null;

  return (
    <article
      style={{
        background: '#fff',
        borderRadius: 11,
        border: '1.5px solid #E2DED7',
        padding: 14,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: 7,
        transition: 'box-shadow .2s, transform .15s',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 32px rgba(10,35,66,.13),0 4px 12px rgba(10,35,66,.08)';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = 'none';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
      }}
    >
      {/* 3 px accent bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: m.accent, borderRadius: '11px 11px 0 0',
      }} />

      {showFavorite && onToggleFavorite && (
        <FavoriteHeart isFavorite={isFavorite} onToggle={onToggleFavorite} />
      )}

      {/* name + badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 6,
          paddingRight: showFavorite ? 40 : 0,
        }}
      >
        <p style={{ fontWeight: 600, fontSize: '.86rem', color: '#0A2342', lineHeight: 1.3, flex: 1 }}>
          {r.n}
        </p>
        <span style={{
          fontSize: '.62rem', fontWeight: 700, padding: '2px 7px',
          borderRadius: 20, whiteSpace: 'nowrap', flexShrink: 0,
          background: bs.bg, color: bs.color,
        }}>
          {bs.label}
        </span>
      </div>

      {showCategory && (
        <span style={{
          display: 'inline-block',
          maxWidth: '100%',
          fontSize: '.62rem',
          fontWeight: 700,
          lineHeight: 1.35,
          color: m.accent,
          background: m.bg,
          borderRadius: 20,
          padding: '2px 7px',
          whiteSpace: 'normal',
          overflowWrap: 'anywhere',
        }}>
          <span aria-hidden="true">{m.icon} </span>
          {m.label}
        </span>
      )}

      {/* priority */}
      {r.u && (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          fontSize: '.62rem', fontWeight: 700,
          color: '#C62828', background: '#FFEBEE',
          border: '1px solid #FFCDD2', borderRadius: 20,
          padding: '2px 7px', width: 'fit-content',
        }}>
          <Zap size={9} strokeWidth={2.5} /> {t.priorityResource}
        </span>
      )}

      <InfoCanChangeNotice placement="listing" />

      {/* description */}
      {r.d && (
        <p style={{ fontSize: '.77rem', color: '#5C5650', lineHeight: 1.5 }}>{r.d}</p>
      )}

      {(distanceLabel || r.zip) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {distanceLabel && (
            <span style={{
              fontSize: '.7rem', fontWeight: 600, color: '#0077A8',
            }}>
              {distanceLabel}
            </span>
          )}
          {r.zip && (
            <span style={{
              fontSize: '.68rem', fontWeight: 600, color: '#5C5650',
              background: '#F0EEE9', borderRadius: 20, padding: '2px 8px',
            }}>
              {t.zipLabel} {r.zip}
            </span>
          )}
        </div>
      )}

      {/* meta: address / phone / hours */}
      {(r.a || r.p || r.h) && (
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 4,
          marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #F0EEE9',
        }}>
          {r.a && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: '.72rem', color: '#5C5650' }}>
              <MapPin size={12} strokeWidth={2.2} style={{ flexShrink: 0, marginTop: 2, opacity: .5 }} />
              <span>{r.a}</span>
            </div>
          )}
          {r.p && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: '.72rem', color: '#5C5650' }}>
              <Phone size={12} strokeWidth={2.2} style={{ flexShrink: 0, marginTop: 2, opacity: .5 }} />
              {dialable(ph) ? (
                <a
                  href={`tel:${digits(ph)}`}
                  style={{ color: 'inherit', textDecoration: 'underline dotted' }}
                >
                  {ph}
                </a>
              ) : <span>{ph}</span>}
            </div>
          )}
          {r.h && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: '.72rem', color: '#5C5650' }}>
              <Clock size={12} strokeWidth={2.2} style={{ flexShrink: 0, marginTop: 2, opacity: .5 }} />
              <span>{r.h}</span>
            </div>
          )}
        </div>
      )}

      {/* accessibility badges */}
      {r.yh && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {r.yh.includes('Y') && (
            <span style={{ fontSize: '.58rem', fontWeight: 700, padding: '1px 5px', borderRadius: 3, background: '#E3F2FD', color: '#1565C0' }}>
              {t.accessibleBadge}
            </span>
          )}
          {r.yh.includes('H') && (
            <span style={{ fontSize: '.58rem', fontWeight: 700, padding: '1px 5px', borderRadius: 3, background: '#E8F5E9', color: '#2E7D32' }}>
              {t.spanishBadge}
            </span>
          )}
        </div>
      )}

      {checkedOn && (
        <p style={{ margin: 0, fontSize: '.72rem', lineHeight: 1.4, color: '#5C5650' }}>
          {t.lastChecked(checkedOn)}
        </p>
      )}

      {/* action buttons */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
        {dialable(ph) && (
          <a
            href={`tel:${digits(ph)}`}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '5px 11px', borderRadius: 7,
              fontSize: '.72rem', fontWeight: 600,
              background: m.accent, color: '#fff',
              textDecoration: 'none', border: 'none',
              transition: 'opacity .15s',
            }}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.opacity = '.85')}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.opacity = '1')}
          >
            <Phone size={11} strokeWidth={2.5} /> {t.callButton}
          </a>
        )}
        {directionsUrl && (
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '5px 11px', borderRadius: 7,
              fontSize: '.72rem', fontWeight: 600,
              background: '#fff', color: '#2E2B27',
              textDecoration: 'none', border: `1.5px solid ${m.accent}`,
              transition: 'background .15s, color .15s',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.background = m.accent;
              el.style.color = '#fff';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.background = '#fff';
              el.style.color = '#2E2B27';
            }}
          >
            <MapPin size={11} strokeWidth={2.5} /> {t.getDirections}
          </a>
        )}
        <a
          href={`https://www.google.com/search?q=${encodeURIComponent(r.n + ' ' + SITE_CITY)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '5px 11px', borderRadius: 7,
            fontSize: '.72rem', fontWeight: 600,
            background: '#F0EEE9', color: '#2E2B27',
            textDecoration: 'none', border: 'none',
            transition: 'background .15s',
          }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = '#E2DED7')}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = '#F0EEE9')}
        >
          <ExternalLink size={11} strokeWidth={2.5} /> {t.infoButton}
        </a>
        <ShareButton
          t={t}
          payload={{
            title: r.n,
            text: buildResourceShareText(r),
          }}
        />
      </div>
    </article>
  );
}

// ─── Directory search input (sticky) ──────────────────────────
function DirectorySearchBar({
  query,
  onChange,
  onClear,
  inputRef,
  t,
}: {
  query: string;
  onChange: (value: string) => void;
  onClear: () => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  t: TranslationSchema;
}) {
  return (
    <div style={{ position: 'relative', maxWidth: 560, width: '100%' }}>
      <Search
        size={16} strokeWidth={2}
        style={{
          position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
          color: '#9D9590', pointerEvents: 'none',
        }}
      />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={e => onChange(e.target.value)}
        placeholder={t.searchPlaceholder}
        autoComplete="off"
        className="crd-input"
        style={{
          width: '100%',
          padding: '13px 14px 13px 44px',
          borderRadius: 12,
          border: '2px solid transparent',
          background: '#fff',
          fontSize: '.92rem',
          color: '#2E2B27',
          fontFamily: 'inherit',
          boxShadow: '0 4px 12px rgba(10,35,66,.10), 0 2px 6px rgba(10,35,66,.07)',
          transition: 'border-color .2s, box-shadow .2s',
        }}
      />
      {query && (
        <button
          type="button"
          onClick={onClear}
          style={{
            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
            background: '#E2DED7', border: 'none', borderRadius: '50%',
            width: 22, height: 22, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#5C5650', fontSize: '.75rem',
          }}
          onMouseEnter={e => ((e.currentTarget as HTMLElement).style.background = '#9D9590')}
          onMouseLeave={e => ((e.currentTarget as HTMLElement).style.background = '#E2DED7')}
          aria-label={t.clearSearchAria}
        >
          <X size={12} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────
export default function CommunityResourceDirectory() {
  const { t, locale, toggleLocale } = useTranslation();
  const CAT = useMemo(() => buildCat(t), [t]);
  const BADGE_STYLE = useMemo(() => buildBadgeStyle(t), [t]);
  const [query,  setQuery]  = useState('');
  const [active, setActive] = useState<Cat | 'all'>('all');
  const stickyInputRef = useRef<HTMLInputElement>(null);
  const logoClickTimesRef = useRef<number[]>([]);
  const [easterEggOpen, setEasterEggOpen] = useState(false);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [navTab, setNavTab] = useState<NavTab>('directory');
  const { user, profile, loading: sessionLoading, signOut } = useSessionUser();
  const isSignedIn = !!user;
  const { isFavorite, toggleFavorite, removeFavorite } = useFavorites(user);
  const portalStatus = sessionLoading
    ? { kind: 'loading' as const }
    : !user
      ? { kind: 'signed-out' as const }
      : !profile?.approved
        ? { kind: 'pending' as const }
        : {
            kind: 'ready' as const,
            displayName: profile.name?.trim() || user.email || 'there',
            orgName: profile.organizationName?.trim() || t.portalYourOrg,
          };

  // Switch tab and update the browser URL (no full reload).
  // Uses `history.replaceState` so we don't accumulate a history entry per tap.
  const navigateToTab = useCallback((tab: NavTab) => {
    setNavTab(tab);
    if (typeof window === 'undefined') return;
    const path = tabToPath(tab);
    if (window.location.pathname !== path) {
      window.history.replaceState(null, '', path);
    }
  }, []);

  // On mount: hydrate the initial tab from the URL, and subscribe to
  // back/forward navigation so the tab follows browser history.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const initial = pathToTab(window.location.pathname);
      if (initial) setNavTab(initial);
    });
    const onPop = () => {
      const next = pathToTab(window.location.pathname);
      if (next) setNavTab(next);
    };
    window.addEventListener('popstate', onPop);
    return () => {
      cancelled = true;
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  useEffect(() => {
    if (navTab === 'portal' && !sessionLoading && !user) {
      queueMicrotask(() => navigateToTab('directory'));
    }
  }, [navTab, sessionLoading, user, navigateToTab]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [sortByDistance, setSortByDistance] = useState(false);
  const [sortLocationMessage, setSortLocationMessage] = useState(false);
  const sortRequestRef = useRef(0);

  const requestDistanceSort = useCallback(() => {
    if (sortByDistance) {
      sortRequestRef.current += 1;
      setSortByDistance(false);
      setSortLocationMessage(false);
      return;
    }
    setSortLocationMessage(false);
    if (typeof navigator === 'undefined' || typeof navigator.geolocation?.getCurrentPosition !== 'function') {
      setSortByDistance(false);
      setSortLocationMessage(true);
      return;
    }
    const requestId = sortRequestRef.current + 1;
    sortRequestRef.current = requestId;
    navigator.geolocation.getCurrentPosition(
      pos => {
        if (sortRequestRef.current !== requestId) return;
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSortByDistance(true);
        setSortLocationMessage(false);
      },
      () => {
        if (sortRequestRef.current !== requestId) return;
        setSortByDistance(false);
        setSortLocationMessage(true);
      },
      { timeout: 10_000 },
    );
  }, [sortByDistance]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadState('loading');
      setLoadError(null);
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('Resources')
        .select('id, created_at, name, category, address, phone, description, hours, Website_URL, latitude, longitude, file_urls, zip_code, last_verified, coords_verified');
      if (cancelled) return;
      if (error) {
        const cached = loadOfflineResources();
        if (cached?.length) {
          const next: Resource[] = [];
          for (const row of cached) {
            const r = mapResourcesRow(row as Record<string, unknown>);
            if (r) next.push(r);
          }
          setResources(next);
          setLoadState('ready');
          return;
        }
        setLoadError(error.message);
        setResources([]);
        setLoadState('error');
        return;
      }
      saveOfflineResources(data ?? []);
      const next: Resource[] = [];
      for (const row of data ?? []) {
        const r = mapResourcesRow(row as Record<string, unknown>);
        if (r) next.push(r);
      }
      setResources(next);
      setLoadState('ready');
    })();
    return () => { cancelled = true; };
  }, []);

  const favoriteResources = useMemo<FavoriteResource[]>(() => {
    const order = new Map<string, number>();
    let i = 0;
    for (const r of resources) {
      if (isFavorite(r.id)) {
        order.set(String(r.id), i++);
      }
    }
    return resources
      .filter(r => isFavorite(r.id))
      .sort((a, b) => (order.get(String(a.id)) ?? 0) - (order.get(String(b.id)) ?? 0))
      .map(r => ({ id: r.id, name: r.n, phone: r.p, address: r.a }));
  }, [resources, isFavorite]);

  const grouped = useMemo(() => {
    const map = new Map<Cat, Resource[]>();
    ORDER.forEach(c => map.set(c, []));
    resources.forEach(r => {
      if (active !== 'all' && !categoryMatchesChip(r.categoryRaw, active)) return;
      if (!resourceMatchesQuery(r, query)) return;
      map.get(r.cat)!.push(r);
    });
    return map;
  }, [query, active, resources]);

  const distanceSorted = useMemo(() => {
    if (!sortByDistance || !userLocation) return null;
    const ordered: Resource[] = [];
    for (const cat of ORDER) ordered.push(...(grouped.get(cat) ?? []));
    return partitionByVerifiedDistance(ordered, userLocation);
  }, [grouped, sortByDistance, userLocation]);


  const distanceById = useMemo(() => {
    const out = new Map<string | number, number>();
    if (!userLocation) return out;
    for (const r of resources) {
      const d = resourceDistanceMi(r, userLocation);
      if (d != null) out.set(r.id, d);
    }
    return out;
  }, [resources, userLocation]);

  const total = useMemo(
    () => [...grouped.values()].reduce((s, a) => s + a.length, 0),
    [grouped],
  );

  const clear = useCallback(() => {
    setQuery('');
    stickyInputRef.current?.focus();
  }, []);

  const handleLogoClick = useCallback(() => {
    const now = Date.now();
    const windowMs = 3000;
    logoClickTimesRef.current = logoClickTimesRef.current.filter(t => now - t < windowMs);
    logoClickTimesRef.current.push(now);
    if (logoClickTimesRef.current.length >= 7) {
      logoClickTimesRef.current = [];
      setEasterEggOpen(true);
    }
  }, []);

  // ── inline global styles injected once ────────────────────
  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
    *, *::before, *::after { box-sizing: border-box; }
    body { font-family: 'DM Sans', sans-serif; background: #F7F4EF; margin: 0; -webkit-font-smoothing: antialiased; }
    .crd-display { font-family: 'DM Serif Display', serif; }
    .crd-input:focus {
      border-color: #0077A8 !important;
      box-shadow: 0 0 0 4px rgba(0,119,168,.15),
                  0 4px 12px rgba(10,35,66,.10),
                  0 2px 6px rgba(10,35,66,.07) !important;
      outline: none;
    }
    @keyframes crd-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.8)} }
    .crd-dot { animation: crd-pulse 2s infinite; }
    .crd-pill:hover { border-color: #0077A8 !important; color: #0077A8 !important; background: #E1F5FE !important; }
    .crd-pill-active { background: #0A2342 !important; border-color: #0A2342 !important; color: #fff !important; }
    .crd-header-inner { min-width: 0; }
    .crd-header-brand { min-width: 0; }
    .crd-header-title {
      font-size: clamp(0.68rem, 3.6vw, 1rem);
      line-height: 1.15;
      white-space: nowrap;
    }
    .crd-header-subtitle {
      font-size: clamp(0.45rem, 2.2vw, 0.62rem);
      line-height: 1.2;
      letter-spacing: 0.06em;
      white-space: nowrap;
    }
    @media (max-width: 479px) {
      .crd-header-user { display: none !important; }
    }
    @media (max-width: 399px) {
      .crd-header-inner { padding-top: 6px; padding-bottom: 6px; min-height: 52px; height: auto; }
      .crd-header-brand { gap: 6px !important; }
      .crd-header-icon { width: 28px !important; height: 28px !important; }
      .crd-header-subtitle { letter-spacing: 0.04em; }
      .crd-header-signout-label { display: none !important; }
    }
    @media (max-width: 359px) {
      .crd-header-title { font-size: clamp(0.62rem, 3.2vw, 0.68rem); }
      .crd-header-subtitle { font-size: clamp(0.42rem, 2vw, 0.48rem); letter-spacing: 0.03em; }
    }
    .crd-info-notice a:focus-visible {
      outline: 2px solid #0077A8;
      outline-offset: 2px;
      border-radius: 2px;
    }
    @media (max-width: 520px) {
      .crd-header-inner {
        height: auto !important;
        flex-wrap: wrap;
        row-gap: 6px;
        padding-top: 8px;
        padding-bottom: 8px;
      }
      .crd-header-brand { flex: 1 1 100% !important; }
      .crd-header-actions {
        flex: 1 1 auto;
        margin-left: auto;
      }
    }
    .crd-search-sticky-wrap {
      position: sticky;
      top: 60px;
      z-index: 99;
      background: #F7F4EF;
      border-bottom: 1px solid #E2DED7;
      padding: 10px 16px;
    }
    @media (max-width: 520px) {
      .crd-search-sticky-wrap {
        top: 83px;
      }
    }
    @keyframes crd-egg-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .crd-egg-overlay {
      animation: crd-egg-fade-in 0.35s ease forwards;
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div style={{
        minHeight: '100vh',
        background: '#F7F4EF',
        color: '#2E2B27',
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: 'calc(56px + env(safe-area-inset-bottom, 12px))',
      }}>

        {/* ════════════════════════════════════
            HEADER
        ════════════════════════════════════ */}
        <header style={{
          background: '#0A2342',
          position: 'sticky', top: 0, zIndex: 100,
          boxShadow: '0 2px 16px rgba(10,35,66,.3)',
          padding: '0 12px',
        }}>
          <div
            className="crd-header-inner"
            style={{
              maxWidth: 960, margin: '0 auto',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 8,
              minHeight: 60,
              height: 60,
            }}
          >
            {/* Logo */}
            <button
              type="button"
              onClick={handleLogoClick}
              className="crd-header-brand"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                minWidth: 0,
                flex: 1,
                overflow: 'hidden',
                background: 'none',
                border: 'none',
                padding: 0,
                margin: 0,
                cursor: 'default',
                fontFamily: 'inherit',
                textAlign: 'left',
                color: 'inherit',
              }}
            >
              <div
                className="crd-header-icon"
                style={{
                  width: 34, height: 34, borderRadius: 8,
                  background: 'linear-gradient(135deg, #009CC4, #0077A8)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}
              >
                <Layers size={18} color="white" strokeWidth={2.2} />
              </div>
              <div style={{ minWidth: 0, overflow: 'hidden' }}>
                <div className="crd-display crd-header-title" style={{ color: '#fff', margin: 0 }}>
                  {t.siteTitle}
                </div>
                <div
                  className="crd-header-subtitle"
                  style={{ color: '#009CC4', fontWeight: 600, textTransform: 'uppercase', margin: 0 }}
                >
                  {t.siteSubtitle}
                </div>
              </div>
            </button>

            <div
              className="crd-header-actions"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexShrink: 0,
              }}
            >
              <button
                type="button"
                onClick={toggleLocale}
                aria-label={t.langToggleAria}
                style={{
                  background: 'rgba(255,255,255,.12)',
                  border: '1px solid rgba(255,255,255,.25)',
                  borderRadius: 8,
                  padding: '6px 10px',
                  fontSize: '.72rem',
                  fontWeight: 700,
                  color: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  letterSpacing: '.06em',
                  minWidth: 36,
                }}
              >
                {locale === 'en' ? t.langToggleToEs : t.langToggleToEn}
              </button>
              <HeaderDisclosuresLink />
            {isSignedIn ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flexShrink: 0,
                  minWidth: 0,
                }}
              >
                <span
                  className="crd-header-user"
                  style={{
                    fontSize: '.74rem',
                    fontWeight: 600,
                    color: 'rgba(255,255,255,.85)',
                    maxWidth: 140,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {profile?.name?.trim().split(/\s+/)[0] || user?.email}
                </span>
                <AdminRequestsLink
                  role={profile?.role ?? null}
                  approved={Boolean(profile?.approved)}
                />
                <button
                  type="button"
                  onClick={() => {
                    signOut().then(() => navigateToTab('directory'));
                  }}
                  aria-label={t.signOutAria}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'rgba(255,255,255,.12)',
                    border: '1px solid rgba(255,255,255,.25)',
                    borderRadius: 8,
                    padding: '6px 10px',
                    fontSize: '.72rem',
                    fontWeight: 600,
                    color: '#fff',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <LogOut size={12} strokeWidth={2.4} />
                  <span className="crd-header-signout-label">{t.signOut}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                style={{
                  flexShrink: 0,
                  background: 'rgba(255,255,255,.12)',
                  border: '1px solid rgba(255,255,255,.25)',
                  borderRadius: 8,
                  padding: '6px 12px',
                  fontSize: '.72rem',
                  fontWeight: 600,
                  color: '#fff',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {t.signIn}
              </Link>
            )}
            </div>
          </div>
        </header>

        {navTab === 'directory' && (
        <>
        {/* ════════════════════════════════════
            EMERGENCY BAR
        ════════════════════════════════════ */}
        <div style={{ background: '#C62828', padding: '0 16px' }}>
          <div style={{
            maxWidth: 960, margin: '0 auto',
            padding: '9px 0',
            display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
          }}>
            <span style={{
              background: 'rgba(255,255,255,.2)', borderRadius: 4,
              padding: '2px 7px', fontSize: '.64rem', fontWeight: 700,
              color: '#fff', letterSpacing: '.06em', textTransform: 'uppercase', flexShrink: 0,
            }}>⚡ {t.emergency}</span>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              {[
                { l: t.emergencyPolice, n: '911',        d: '911' },
                { l: t.emergencyCrisis,  n: '988',        d: '988' },
                { l: t.emergencySocial, n: '211',        d: '211' },
                { l: t.emergencyShelter, n: EMERGENCY_SHELTER_TEL, d: EMERGENCY_SHELTER_DISPLAY },
                { l: t.emergencyDv,      n: EMERGENCY_HOTLINE_TEL, d: EMERGENCY_HOTLINE_DISPLAY },
              ].map(({ l, n, d }) => (
                <span key={n} style={{ fontSize: '.78rem', color: '#fff', fontWeight: 600 }}>
                  {l}:{' '}
                  <a href={`tel:${n}`} style={{ color: '#fff', textDecoration: 'none', borderBottom: '1px solid rgba(255,255,255,.4)' }}>
                    {d}
                  </a>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Sticky search ── */}
        <div className="crd-search-sticky-wrap">
          <div style={{ maxWidth: 960, margin: '0 auto' }}>
            <DirectorySearchBar
              query={query}
              onChange={setQuery}
              onClear={clear}
              inputRef={stickyInputRef}
              t={t}
            />
            <InfoCanChangeNotice />
          </div>
        </div>

        {/* ════════════════════════════════════
            HERO
        ════════════════════════════════════ */}
        <section style={{
          background: 'linear-gradient(160deg, #123566 0%, #0A2342 55%, #071C36 100%)',
          padding: '32px 16px 48px', position: 'relative', overflow: 'hidden',
        }}>
          {/* radial glow overlay */}
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'radial-gradient(ellipse 70% 60% at 80% 40%, rgba(0,156,196,.12) 0%, transparent 70%)',
          }} />

          <div style={{ maxWidth: 960, margin: '0 auto', position: 'relative' }}>

            {/* eyebrow */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(0,156,196,.15)', border: '1px solid rgba(0,156,196,.35)',
              borderRadius: 20, padding: '4px 12px',
              fontSize: '.68rem', fontWeight: 600, color: '#009CC4',
              letterSpacing: '.07em', textTransform: 'uppercase', marginBottom: 14,
            }}>
              <span className="crd-dot" style={{
                width: 6, height: 6, background: '#009CC4',
                borderRadius: '50%', display: 'inline-block',
              }} />
              {t.heroEyebrow}
            </div>

            {/* headline */}
            <h1 className="crd-display" style={{
              color: '#fff',
              fontSize: 'clamp(1.65rem, 5vw, 2.4rem)',
              lineHeight: 1.2, marginBottom: 8,
            }}>
              {t.heroHeadlineBefore}
              <em style={{ fontStyle: 'italic', color: '#009CC4' }}>{t.heroHeadlineEmphasis}</em>
              {t.heroHeadlineAfter}
            </h1>

            {/* sub */}
            <p style={{
              color: 'rgba(255,255,255,.65)', fontSize: '.88rem',
              lineHeight: 1.6, maxWidth: 520, marginBottom: 20,
            }}>
              {t.heroSub}
              <strong style={{ color: '#fff' }}>{t.heroSubBold}</strong>
              {t.heroSubAfter}
            </p>

          </div>
        </section>

        {/* ════════════════════════════════════
            STATS BAR
        ════════════════════════════════════ */}
        <div style={{ background: '#fff', borderBottom: '1px solid #E2DED7', padding: '0 16px' }}>
          <div style={{
            maxWidth: 960, margin: '0 auto',
            padding: '10px 0',
            display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
          }}>
            <div>
              <span style={{ fontWeight: 700, color: '#0A2342', fontSize: '.88rem' }}>
                {loadState === 'loading' ? '—' : resources.length}
              </span>
              <span style={{ color: '#9D9590', fontSize: '.78rem', marginLeft: 3 }}>{t.statsResources}</span>
            </div>
            <span style={{ color: '#E2DED7' }}>·</span>
            <div>
              <span style={{ fontWeight: 700, color: '#0A2342', fontSize: '.88rem' }}>17</span>
              <span style={{ color: '#9D9590', fontSize: '.78rem', marginLeft: 3 }}>{t.statsCategories}</span>
            </div>
            <span style={{ color: '#E2DED7' }}>·</span>
            <span style={{ color: '#9D9590', fontSize: '.76rem' }}>{t.statsAccessible}</span>
            <span style={{ color: '#E2DED7' }}>·</span>
            <span style={{ color: '#9D9590', fontSize: '.76rem' }}>{t.statsSpanish}</span>
            {query && loadState === 'ready' && (
              <span style={{ marginLeft: 'auto', fontSize: '.78rem', color: '#9D9590', fontWeight: 500 }}>
                {t.resultsFor(total, query)}
              </span>
            )}
          </div>
        </div>

        {/* ════════════════════════════════════
            MAIN
        ════════════════════════════════════ */}
        <main style={{ maxWidth: 960, margin: '0 auto', padding: '20px 16px 60px' }}>


          {loadState === 'loading' && (
            <div style={{ textAlign: 'center', padding: '48px 20px' }}>
              <p style={{ fontSize: '2.5rem', marginBottom: 10 }}>⏳</p>
              <h3 className="crd-display" style={{ color: '#0A2342', fontSize: '1.25rem', marginBottom: 6 }}>
                {t.loadingDirectory}
              </h3>
              <p style={{ color: '#9D9590', fontSize: '.88rem' }}>
                {t.loadingDirectorySub}
              </p>
            </div>
          )}

          {loadError && (
            <div style={{
              background: '#FFEBEE', border: '1.5px solid #FFCDD2', borderRadius: 10,
              padding: '14px 16px', marginBottom: 18, fontSize: '.82rem', color: '#5C5650',
            }}>
              <strong style={{ color: '#C62828' }}>{t.loadResourcesError}</strong>{' '}
              {loadError}
            </div>
          )}

          {loadState === 'ready' && !loadError && (
            <>
              {/* ── FILTER PILLS ── */}
              <div style={{ marginBottom: 18 }}>
                <p style={{
                  fontSize: '.66rem', fontWeight: 600, letterSpacing: '.08em',
                  textTransform: 'uppercase', color: '#9D9590', marginBottom: 8,
                }}>
                  {t.filterByCategory}
                </p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {/* All */}
                  <button
                    onClick={() => {
                      setActive('all');
                    }}
                    className={`crd-pill ${active === 'all' ? 'crd-pill-active' : ''}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      padding: '5px 11px', borderRadius: 999,
                      border: '1.5px solid #E2DED7', background: '#fff',
                      fontSize: '.74rem', fontWeight: 500, color: '#5C5650',
                      cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit',
                      transition: 'all .15s',
                    }}
                  >
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#0077A8', flexShrink: 0, display: 'inline-block' }} />
                    {t.filterAll}
                  </button>

                  {ORDER.map(cat => {
                    const m = CAT[cat];
                    const isActive = active === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          setActive(cat);
                        }}
                        className={`crd-pill ${isActive ? 'crd-pill-active' : ''}`}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 5,
                          padding: '5px 11px', borderRadius: 999,
                          border: '1.5px solid #E2DED7', background: '#fff',
                          fontSize: '.74rem', fontWeight: 500, color: '#5C5650',
                          cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit',
                          transition: 'all .15s',
                        }}
                      >
                        <span style={{
                          width: 7, height: 7, borderRadius: '50%',
                          background: m.accent, flexShrink: 0, display: 'inline-block',
                        }} />
                        {m.label}
                      </button>
                    );
                  })}
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  marginTop: 12,
                  paddingTop: 12,
                  borderTop: '1px solid #F0EEE9',
                }}>
                  <p style={{
                    fontSize: '.66rem', fontWeight: 600, letterSpacing: '.08em',
                    textTransform: 'uppercase', color: '#9D9590', margin: 0,
                  }}>
                    {t.location}
                  </p>
                  <button
                    type="button"
                    onClick={requestDistanceSort}
                    aria-pressed={sortByDistance}
                    className={`crd-pill ${sortByDistance ? 'crd-pill-active' : ''}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 12px', borderRadius: 999,
                      border: '1.5px solid #E2DED7', background: '#fff',
                      fontSize: '.74rem', fontWeight: 600, color: '#5C5650',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap', fontFamily: 'inherit',
                      transition: 'all .15s',
                    }}
                  >
                    <MapPin size={13} strokeWidth={2.2} />
                    {t.sortByDistance}
                  </button>
                </div>
                {sortLocationMessage && (
                  <p style={{
                    fontSize: '.75rem', color: '#5C5650', lineHeight: 1.45,
                    margin: '8px 0 0', maxWidth: '100%',
                  }}>
                    {t.locationUnavailable}
                  </p>
                )}
              </div>

              {/* ── RESOURCE SECTIONS ── */}
              {total === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 20px' }}>
                  <p style={{ fontSize: '2.5rem', marginBottom: 10 }}>🔍</p>
                  <h3 className="crd-display" style={{ color: '#0A2342', fontSize: '1.25rem', marginBottom: 6 }}>
                    {t.noMatchingResources}
                  </h3>
                  <p style={{ color: '#9D9590', fontSize: '.88rem' }}>
                    {t.noMatchingResourcesSub}
                  </p>
                </div>
              ) : distanceSorted ? (
                <>
                  {distanceSorted.nearest.length > 0 && (
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))',
                      gap: 9,
                      marginBottom: 4,
                    }}>
                      {distanceSorted.nearest.map(r => (
                        <ResourceCard
                          key={r.id}
                          r={r}
                          t={t}
                          cat={CAT}
                          badgeStyle={BADGE_STYLE}
                          distanceMi={distanceById.get(r.id)}
                          showCategory
                          showFavorite={isSignedIn}
                          isFavorite={isFavorite(r.id)}
                          onToggleFavorite={() => toggleFavorite(r.id, { name: r.n, phone: r.p, address: r.a })}
                        />
                      ))}
                    </div>
                  )}
                  {distanceSorted.unavailable.length > 0 && (
                    <div>
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        marginBottom: 11, marginTop: distanceSorted.nearest.length > 0 ? 26 : 0,
                      }}>
                        <h2 className="crd-display" style={{ fontSize: '1rem', color: '#0A2342', margin: 0, minWidth: 0 }}>
                          {t.distanceNotAvailable}
                        </h2>
                        <span style={{
                          fontSize: '.7rem', fontWeight: 600, color: '#9D9590',
                          background: '#F0EEE9', borderRadius: 20, padding: '2px 8px',
                        }}>
                          {distanceSorted.unavailable.length}
                        </span>
                      </div>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))',
                        gap: 9,
                        marginBottom: 4,
                      }}>
                        {distanceSorted.unavailable.map(r => (
                          <ResourceCard
                            key={r.id}
                            r={r}
                            t={t}
                            cat={CAT}
                            badgeStyle={BADGE_STYLE}
                            showCategory
                            showFavorite={isSignedIn}
                            isFavorite={isFavorite(r.id)}
                            onToggleFavorite={() => toggleFavorite(r.id, { name: r.n, phone: r.p, address: r.a })}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                ORDER.map((cat, idx) => {
                  const items = grouped.get(cat) ?? [];
                  if (!items.length) return null;
                  const m = CAT[cat];

                  return (
                    <div key={cat}>
                      {/* section header */}
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        marginBottom: 11, marginTop: idx === 0 ? 0 : 26,
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '.9rem', background: m.bg, color: m.accent,
                          }}>
                            {m.icon}
                          </div>
                          <h2 className="crd-display" style={{ fontSize: '1rem', color: '#0A2342' }}>
                            {m.label}
                          </h2>
                        </div>
                        <span style={{
                          fontSize: '.7rem', fontWeight: 600, color: '#9D9590',
                          background: '#F0EEE9', borderRadius: 20, padding: '2px 8px',
                        }}>
                          {items.length}
                        </span>
                      </div>

                      {/* responsive card grid — matches original breakpoints exactly */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: 9,
                        marginBottom: 4,
                      }}>
                        {items.map(r => (
                          <ResourceCard
                            key={r.id}
                            r={r}
                            t={t}
                            cat={CAT}
                            badgeStyle={BADGE_STYLE}
                            distanceMi={distanceById.get(r.id)}
                            showFavorite={isSignedIn}
                            isFavorite={isFavorite(r.id)}
                            onToggleFavorite={() => toggleFavorite(r.id, { name: r.n, phone: r.p, address: r.a })}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* Source credit — bottom of directory main so listings appear first */}
          <div style={{
            background: '#fff', border: '1.5px solid #E2DED7', borderRadius: 10,
            padding: '12px 16px', marginTop: 28,
            display: 'flex', alignItems: 'flex-start', gap: 10,
            fontSize: '.78rem', color: '#5C5650',
          }}>
            <div style={{
              width: 34, height: 34, background: '#1565C0', borderRadius: 6,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '.68rem', fontWeight: 800, color: '#fff',
              flexShrink: 0, letterSpacing: '-.5px', textAlign: 'center', lineHeight: 1.2,
            }}>NEO<br />CH</div>
            <p>
              {t.sourceCredit}
            </p>
          </div>
        </main>
        </>
        )}


        {navTab === 'portal' && (
          <PortalSection
            status={portalStatus}
            favorites={favoriteResources}
            onRemoveFavorite={removeFavorite}
          />
        )}

        {navTab === 'about' && <AboutSection />}

        {/* ════════════════════════════════════
            FOOTER
        ════════════════════════════════════ */}
        <SiteFooter />

        <nav
          role="navigation"
          aria-label={t.navMainAria}
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 200,
            background: '#fff',
            borderTop: '1px solid #E2DED7',
            boxShadow: '0 -4px 24px rgba(10,35,66,.1)',
            paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div style={{
            maxWidth: 960,
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'stretch',
            gap: 4,
            padding: '6px 8px 0',
          }}>
            <button
              type="button"
              onClick={() => navigateToTab('directory')}
              aria-current={navTab === 'directory' ? 'page' : undefined}
              style={{
                flex: 1,
                maxWidth: 200,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                padding: '8px 6px 10px',
                border: 'none',
                borderRadius: 10,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '.65rem',
                fontWeight: 600,
                letterSpacing: '.02em',
                color: navTab === 'directory' ? '#0077A8' : '#7A7269',
                background: navTab === 'directory' ? '#E1F5FE' : 'transparent',
                transition: 'background .15s, color .15s',
              }}
            >
              <Layers size={22} strokeWidth={navTab === 'directory' ? 2.4 : 2} />
              {t.navDirectory}
            </button>
            {isSignedIn && (
              <button
                type="button"
                onClick={() => navigateToTab('portal')}
                aria-current={navTab === 'portal' ? 'page' : undefined}
                style={{
                  flex: 1,
                  maxWidth: 200,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                  padding: '8px 6px 10px',
                  border: 'none',
                  borderRadius: 10,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: '.65rem',
                  fontWeight: 600,
                  letterSpacing: '.02em',
                  color: navTab === 'portal' ? '#0077A8' : '#7A7269',
                  background: navTab === 'portal' ? '#E1F5FE' : 'transparent',
                  transition: 'background .15s, color .15s',
                }}
              >
                <Shield size={22} strokeWidth={navTab === 'portal' ? 2.4 : 2} />
                {t.navPortal}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateToTab('about')}
              aria-current={navTab === 'about' ? 'page' : undefined}
              style={{
                flex: 1,
                maxWidth: 200,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                padding: '8px 6px 10px',
                border: 'none',
                borderRadius: 10,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '.65rem',
                fontWeight: 600,
                letterSpacing: '.02em',
                color: navTab === 'about' ? '#0077A8' : '#7A7269',
                background: navTab === 'about' ? '#E1F5FE' : 'transparent',
                transition: 'background .15s, color .15s',
              }}
            >
              <Info size={22} strokeWidth={navTab === 'about' ? 2.4 : 2} />
              {t.navAbout}
            </button>
          </div>
        </nav>

      </div>

      {easterEggOpen && (
        <div
          className="crd-egg-overlay"
          role="presentation"
          onClick={() => setEasterEggOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: 'rgba(0, 0, 0, 0.88)',
            cursor: 'pointer',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/6%207.gif"
            alt=""
            style={{
              maxWidth: 'min(92vw, 520px)',
              maxHeight: 'min(85vh, 720px)',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              pointerEvents: 'none',
            }}
          />
        </div>
      )}

    </>
  );
}