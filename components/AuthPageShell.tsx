'use client';

import Link from 'next/link';
import { Layers } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { HeaderDisclosuresLink } from '@/components/site/HeaderDisclosuresLink';
import { SiteFooter } from '@/components/site/SiteFooter';
import { useTranslation } from '@/lib/LanguageContext';

const AUTH_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');
  .crd-auth-display { font-family: 'DM Serif Display', serif; }
  .crd-auth-input:focus {
    border-color: #0077A8 !important;
    box-shadow: 0 0 0 4px rgba(0,119,168,.15) !important;
    outline: none;
  }
  @media (max-width: 520px) {
    .crd-auth-header-row {
      flex-wrap: wrap;
      row-gap: 8px;
      padding-top: 8px;
      padding-bottom: 8px;
    }
    .crd-auth-header-actions { margin-left: auto; }
  }
`;

type AuthPageShellProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  contentMaxWidth?: number;
  /** Long pages should start at the top so the heading stays reachable. */
  align?: 'center' | 'start';
  /** Document pages skip the centered card and use a readable column. */
  layout?: 'card' | 'document';
};

export function AuthPageShell({
  title,
  subtitle,
  children,
  footer,
  contentMaxWidth = 420,
  align = 'center',
  layout = 'card',
}: AuthPageShellProps) {
  const { t, locale, toggleLocale } = useTranslation();
  const documentLayout = layout === 'document';

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: AUTH_CSS }} />
      <div
        style={{
          minHeight: '100vh',
          background: '#F7F4EF',
          color: '#2E2B27',
          fontFamily: "'DM Sans', sans-serif",
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <header
          style={{
            background: '#0A2342',
            padding: '0 16px',
            boxShadow: '0 2px 16px rgba(10,35,66,.3)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
          }}
        >
          <div
            className="crd-auth-header-row"
            style={{
              maxWidth: 960,
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              minHeight: 60,
              gap: 12,
            }}
          >
            <Link
              href="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                textDecoration: 'none',
                minWidth: 0,
                flex: '1 1 auto',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #009CC4, #0077A8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Layers size={18} color="white" strokeWidth={2.2} />
              </div>
              <span
                className="crd-auth-display"
                style={{
                  color: '#fff',
                  fontSize: '1rem',
                  lineHeight: 1.2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {t.siteTitle}
              </span>
            </Link>
            <div
              className="crd-auth-header-actions"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, flexShrink: 0, flexWrap: 'wrap' }}
            >
              <button
                type="button"
                onClick={toggleLocale}
                aria-label={t.langToggleAria}
                style={{
                  padding: '4px 8px',
                  borderRadius: 6,
                  border: '1px solid rgba(255,255,255,.35)',
                  background: 'rgba(255,255,255,.1)',
                  color: '#fff',
                  fontSize: '.68rem',
                  fontWeight: 700,
                  letterSpacing: '.04em',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {locale === 'en' ? t.langToggleToEs : t.langToggleToEn}
              </button>
              <HeaderDisclosuresLink />
              <Link
                href="/"
                style={{
                  fontSize: '.72rem',
                  fontWeight: 600,
                  color: 'rgba(255,255,255,.85)',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {t.authBackToDirectory}
              </Link>
            </div>
          </div>
        </header>

        <main
          style={{
            flex: 1,
            display: 'flex',
            alignItems: documentLayout || align === 'start' ? 'flex-start' : 'center',
            justifyContent: 'center',
            padding: documentLayout ? '28px 16px 48px' : align === 'start' ? '28px 16px 48px' : '32px 16px',
          }}
        >
          <div style={{ width: '100%', maxWidth: contentMaxWidth }}>
            <h1
              className="crd-auth-display"
              style={{
                color: '#0A2342',
                fontSize: documentLayout ? 'clamp(1.8rem, 4vw, 2.3rem)' : '1.65rem',
                lineHeight: 1.25,
                margin: documentLayout ? '0 0 18px' : '0 0 8px',
                textAlign: documentLayout ? 'left' : 'center',
              }}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                style={{
                  textAlign: documentLayout ? 'left' : 'center',
                  color: '#7A7269',
                  fontSize: '.88rem',
                  lineHeight: 1.5,
                  margin: '0 0 24px',
                }}
              >
                {subtitle}
              </p>
            )}
            {documentLayout ? (
              children
            ) : (
              <div
                style={{
                  background: '#fff',
                  border: '1.5px solid #E2DED7',
                  borderRadius: 12,
                  padding: '28px 24px',
                  boxShadow: '0 4px 20px rgba(10,35,66,.06)',
                }}
              >
                {children}
              </div>
            )}
            {footer && <div style={{ marginTop: 20, textAlign: 'center' }}>{footer}</div>}
          </div>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}

export const authFieldLabel: CSSProperties = {
  display: 'block',
  fontSize: '.72rem',
  fontWeight: 600,
  color: '#5C5650',
  marginBottom: 6,
  letterSpacing: '.03em',
  textTransform: 'uppercase',
};

export const authFieldInput: CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  border: '1.5px solid #E2DED7',
  background: '#fff',
  fontSize: '.92rem',
  color: '#2E2B27',
  fontFamily: 'inherit',
  marginBottom: 16,
};

export const authPrimaryButton: CSSProperties = {
  width: '100%',
  padding: '13px 16px',
  borderRadius: 10,
  border: 'none',
  background: '#0A2342',
  color: '#fff',
  fontSize: '.92rem',
  fontWeight: 600,
  fontFamily: 'inherit',
  cursor: 'pointer',
};

export const authMessageBox = (
  type: 'error' | 'success' | 'warning',
): CSSProperties => ({
  padding: '12px 14px',
  borderRadius: 10,
  fontSize: '.82rem',
  lineHeight: 1.5,
  marginBottom: 16,
  background: type === 'error' ? '#FFEBEE' : type === 'warning' ? '#FFF8E1' : '#E8F5E9',
  border: `1.5px solid ${type === 'error' ? '#FFCDD2' : type === 'warning' ? '#FFE082' : '#C8E6C9'}`,
  color: type === 'error' ? '#C62828' : type === 'warning' ? '#E65100' : '#2E7D32',
});
