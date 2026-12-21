'use client';

import { Check, Copy, MapPin, Phone, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from '@/lib/LanguageContext';
import type { TranslationSchema } from '@/lib/translations';
import { dialable, digits } from '@/lib/phone';

export type FavoriteResource = {
  id: string | number;
  name: string;
  phone?: string;
  address?: string;
};

type MyQuickListProps = {
  favorites: FavoriteResource[];
  onRemove: (id: string | number) => void;
};

function formatQuickListText(favorites: FavoriteResource[], t: TranslationSchema): string {
  const blocks = favorites.map(f => {
    const lines = [f.name];
    if (f.phone) lines.push(`${t.quickListPhoneLabel}: ${f.phone}`);
    if (f.address) lines.push(`${t.quickListAddressLabel}: ${f.address}`);
    return lines.join('\n');
  });
  return `${t.quickListExportTitle}\n\n${blocks.join('\n\n')}`;
}

function ShareAllButton({ favorites }: { favorites: FavoriteResource[] }) {
  const { t } = useTranslation();
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const flash = useCallback((next: 'copied' | 'error') => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setState(next);
    timerRef.current = setTimeout(() => setState('idle'), 1800);
  }, []);

  const handleClick = useCallback(async () => {
    if (favorites.length === 0) return;
    const text = formatQuickListText(favorites, t);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        flash('copied');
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
        flash(ok ? 'copied' : 'error');
      } catch {
        flash('error');
      }
    }
  }, [favorites, flash, t]);

  const disabled = favorites.length === 0;
  const label =
    state === 'copied' ? t.shareAllCopied : state === 'error' ? t.shareAllFailed : t.shareAll;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={t.shareAllAria}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '7px 13px',
        borderRadius: 8,
        fontSize: '.75rem',
        fontWeight: 600,
        background: disabled ? '#F0EEE9' : state === 'copied' ? '#E8F5E9' : '#0A2342',
        color: disabled ? '#9D9590' : state === 'copied' ? '#2E7D32' : '#fff',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        transition: 'background .15s, color .15s',
      }}
    >
      {state === 'copied' ? (
        <Check size={13} strokeWidth={2.5} />
      ) : (
        <Copy size={13} strokeWidth={2.5} />
      )}
      {label}
    </button>
  );
}

function QuickListItem({
  favorite,
  onRemove,
}: {
  favorite: FavoriteResource;
  onRemove: (id: string | number) => void;
}) {
  const { t } = useTranslation();
  const ph = favorite.phone ?? '';
  const canDial = dialable(ph);

  return (
    <article
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        background: '#fff',
        border: '1.5px solid #E2DED7',
        borderRadius: 10,
        padding: '12px 14px',
      }}
    >
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <p
          style={{
            fontWeight: 600,
            fontSize: '.88rem',
            color: '#0A2342',
            margin: 0,
            lineHeight: 1.3,
          }}
        >
          {favorite.name}
        </p>
        {favorite.address && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 6,
              fontSize: '.74rem',
              color: '#5C5650',
              lineHeight: 1.4,
            }}
          >
            <MapPin
              size={12}
              strokeWidth={2.2}
              style={{ flexShrink: 0, marginTop: 2, opacity: 0.55 }}
            />
            <span>{favorite.address}</span>
          </div>
        )}
        {favorite.phone && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '.74rem',
              color: '#5C5650',
            }}
          >
            <Phone
              size={12}
              strokeWidth={2.2}
              style={{ flexShrink: 0, opacity: 0.55 }}
            />
            {canDial ? (
              <a
                href={`tel:${digits(ph)}`}
                style={{ color: 'inherit', textDecoration: 'underline dotted' }}
              >
                {ph}
              </a>
            ) : (
              <span>{ph}</span>
            )}
          </div>
        )}
        {canDial && (
          <a
            href={`tel:${digits(ph)}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 11px',
              borderRadius: 7,
              fontSize: '.72rem',
              fontWeight: 600,
              background: '#0077A8',
              color: '#fff',
              textDecoration: 'none',
              border: 'none',
              alignSelf: 'flex-start',
              marginTop: 2,
            }}
          >
            <Phone size={11} strokeWidth={2.5} /> {t.callButton}
          </a>
        )}
      </div>
      <button
        type="button"
        onClick={() => onRemove(favorite.id)}
        aria-label={t.removeFavoriteAria(favorite.name)}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          border: '1px solid #E2DED7',
          background: '#fff',
          color: '#7A7269',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
          padding: 0,
          transition: 'background .15s, color .15s, border-color .15s',
        }}
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLElement;
          el.style.background = '#FFEBEE';
          el.style.color = '#C62828';
          el.style.borderColor = '#FFCDD2';
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLElement;
          el.style.background = '#fff';
          el.style.color = '#7A7269';
          el.style.borderColor = '#E2DED7';
        }}
      >
        <Trash2 size={14} strokeWidth={2.2} />
      </button>
    </article>
  );
}

export function MyQuickList({ favorites, onRemove }: MyQuickListProps) {
  const { t } = useTranslation();

  return (
    <section
      aria-label={t.quickListTitle}
      style={{
        background: '#fff',
        border: '1.5px solid #E2DED7',
        borderRadius: 12,
        padding: '20px 20px 22px',
        boxShadow: '0 4px 20px rgba(10,35,66,.06)',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 14,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <p
            className="crd-display"
            style={{
              color: '#0A2342',
              fontSize: '1.1rem',
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            {t.quickListTitle}
          </p>
          <p
            style={{
              fontSize: '.74rem',
              color: '#7A7269',
              margin: '2px 0 0',
              lineHeight: 1.45,
            }}
          >
            {favorites.length === 0
              ? t.quickListEmptySub
              : t.quickListSaved(favorites.length)}
          </p>
        </div>
        <ShareAllButton favorites={favorites} />
      </header>

      {favorites.length === 0 ? (
        <p
          style={{
            fontSize: '.84rem',
            color: '#5C5650',
            lineHeight: 1.55,
            margin: 0,
            background: '#F7F4EF',
            border: '1px dashed #E2DED7',
            borderRadius: 10,
            padding: '14px 16px',
          }}
        >
          {t.quickListEmptyHint}
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {favorites.map(f => (
            <QuickListItem key={String(f.id)} favorite={f} onRemove={onRemove} />
          ))}
        </div>
      )}
    </section>
  );
}
