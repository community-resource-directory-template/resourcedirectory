'use client';

import { Heart } from 'lucide-react';
import { useTranslation } from '@/lib/LanguageContext';

type FavoriteHeartProps = {
  isFavorite: boolean;
  onToggle: () => void;
};

export function FavoriteHeart({ isFavorite, onToggle }: FavoriteHeartProps) {
  const { t } = useTranslation();
  const label = isFavorite ? t.removeFavorite : t.addFavorite;

  return (
    <button
      type="button"
      onClick={e => {
        e.stopPropagation();
        e.preventDefault();
        onToggle();
      }}
      aria-pressed={isFavorite}
      aria-label={label}
      title={label}
      style={{
        position: 'absolute',
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: isFavorite ? '#FFEBEE' : 'rgba(255,255,255,.95)',
        border: isFavorite ? '1px solid #FFCDD2' : '1px solid #E2DED7',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        padding: 0,
        zIndex: 2,
        boxShadow: '0 2px 8px rgba(10,35,66,.08)',
        transition: 'background .15s, transform .15s, border-color .15s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
      }}
    >
      <Heart
        size={16}
        strokeWidth={2.2}
        fill={isFavorite ? '#C62828' : 'none'}
        color={isFavorite ? '#C62828' : '#7A7269'}
      />
    </button>
  );
}
