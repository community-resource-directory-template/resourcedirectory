'use client';

import Link from 'next/link';
import { Layers } from 'lucide-react';
import { HeaderDisclosuresLink } from '@/components/site/HeaderDisclosuresLink';
import { SiteFooter } from '@/components/site/SiteFooter';
import { useTranslation } from '@/lib/LanguageContext';

export function OfflinePageContent() {
  const { t } = useTranslation();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#F7F4EF',
        color: '#2E2B27',
        fontFamily: '"DM Sans", system-ui, -apple-system, sans-serif',
      }}
    >
      <header style={{ background: '#0A2342', padding: '0 16px' }}>
        <div
          style={{
            maxWidth: 960,
            margin: '0 auto',
            minHeight: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', minWidth: 0 }}>
            <span
              aria-hidden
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
            </span>
            <span style={{ color: '#fff', fontSize: '1rem', lineHeight: 1.2 }}>{t.siteTitle}</span>
          </Link>
          <HeaderDisclosuresLink />
        </div>
      </header>
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
        }}
      >
      <div
        style={{
          maxWidth: 420,
          width: '100%',
          textAlign: 'center',
          background: '#fff',
          border: '1.5px solid #E2DED7',
          borderRadius: 12,
          padding: '36px 28px',
          boxShadow: '0 4px 20px rgba(10,35,66,.06)',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            margin: '0 auto 18px',
            borderRadius: 12,
            background: 'linear-gradient(135deg, #009CC4, #0077A8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
          }}
          aria-hidden
        >
          📡
        </div>
        <h1
          style={{
            fontFamily: '"DM Serif Display", Georgia, serif',
            color: '#0A2342',
            fontSize: '1.35rem',
            lineHeight: 1.3,
            margin: '0 0 10px',
          }}
        >
          {t.offlineTitle}
        </h1>
        <p style={{ fontSize: '.9rem', color: '#5C5650', lineHeight: 1.6, margin: '0 0 20px' }}>
          {t.offlineBodyFull}
        </p>
        <Link
          href="/"
          style={{
            display: 'inline-block',
            padding: '10px 20px',
            borderRadius: 8,
            background: '#0A2342',
            color: '#fff',
            fontSize: '.88rem',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          {t.offlineRetry}
        </Link>
      </div>
      </div>
      <SiteFooter />
    </div>
  );
}
