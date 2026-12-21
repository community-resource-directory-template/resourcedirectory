'use client';

import Link from 'next/link';
import { type CSSProperties } from 'react';
import { PortalDashboard } from '@/components/portal/PortalDashboard';
import { useTranslation } from '@/lib/LanguageContext';
import type { FavoriteResource } from '@/components/portal/MyQuickList';

type Status =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'pending' }
  | {
      kind: 'ready';
      displayName: string;
      orgName: string;
    };

const messageCard: CSSProperties = {
  background: '#fff',
  border: '1.5px solid #E2DED7',
  borderRadius: 12,
  padding: '32px 28px',
  boxShadow: '0 4px 20px rgba(10,35,66,.06)',
  maxWidth: 520,
  margin: '0 auto',
  textAlign: 'center',
};

type PortalSectionProps = {
  status: Status;
  favorites: FavoriteResource[];
  onRemoveFavorite: (id: string | number) => void;
};

export function PortalSection({ status, favorites, onRemoveFavorite }: PortalSectionProps) {
  const { t } = useTranslation();

  return (
    <div
      style={{
        flex: 1,
        width: '100%',
        padding: '24px 16px 32px',
        minHeight: 'min(400px, 50vh)',
      }}
    >
      <div style={{ maxWidth: 960, margin: '0 auto', width: '100%' }}>
        {status.kind === 'loading' && (
          <div style={{ textAlign: 'center', padding: '48px 20px' }}>
            <p style={{ fontSize: '2.5rem', marginBottom: 10 }}>⏳</p>
            <p style={{ color: '#5C5650', fontSize: '.88rem', margin: 0 }}>
              {t.portalCheckingAccess}
            </p>
          </div>
        )}

        {status.kind === 'signed-out' && (
          <div style={messageCard}>
            <p
              className="crd-display"
              style={{
                color: '#0A2342',
                fontSize: '1.15rem',
                margin: '0 0 10px',
                lineHeight: 1.35,
              }}
            >
              {t.portalTitle}
            </p>
            <p
              style={{
                fontSize: '.88rem',
                color: '#5C5650',
                lineHeight: 1.55,
                margin: '0 0 20px',
              }}
            >
              {t.portalSignedOutBody}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                href="/login"
                style={{
                  display: 'inline-block',
                  padding: '10px 18px',
                  borderRadius: 9,
                  background: '#0A2342',
                  color: '#fff',
                  fontSize: '.85rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                {t.signIn}
              </Link>
              <Link
                href="/request-access"
                style={{
                  display: 'inline-block',
                  padding: '10px 18px',
                  borderRadius: 9,
                  background: '#fff',
                  color: '#0A2342',
                  border: '1.5px solid #E2DED7',
                  fontSize: '.85rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                {t.portalRequestAccess}
              </Link>
            </div>
          </div>
        )}

        {status.kind === 'pending' && (
          <div style={messageCard}>
            <p
              className="crd-display"
              style={{
                color: '#0A2342',
                fontSize: '1.15rem',
                margin: '0 0 10px',
                lineHeight: 1.35,
              }}
            >
              {t.portalPendingTitle}
            </p>
            <p
              style={{
                fontSize: '.88rem',
                color: '#5C5650',
                lineHeight: 1.55,
                margin: 0,
              }}
            >
              {t.portalPendingBody}
            </p>
          </div>
        )}

        {status.kind === 'ready' && (
          <>
            <p
              style={{
                fontSize: '.68rem',
                fontWeight: 600,
                letterSpacing: '.08em',
                textTransform: 'uppercase',
                color: '#009CC4',
                margin: '0 0 6px',
              }}
            >
              {status.orgName}
            </p>
            <h1
              className="crd-display"
              style={{
                color: '#0A2342',
                fontSize: 'clamp(1.35rem, 4.5vw, 1.75rem)',
                lineHeight: 1.2,
                margin: '0 0 10px',
              }}
            >
              {t.portalWelcome(status.displayName)}
            </h1>
            <p
              style={{
                fontSize: '.88rem',
                color: '#5C5650',
                lineHeight: 1.55,
                margin: '0 0 20px',
                maxWidth: 560,
              }}
            >
              {t.portalSignedInBody(status.orgName)}
            </p>

            <PortalDashboard
              favorites={favorites}
              onRemoveFavorite={onRemoveFavorite}
            />
          </>
        )}
      </div>
    </div>
  );
}
