'use client';

import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { AuthPageShell } from '@/components/AuthPageShell';
import { useTranslation } from '@/lib/LanguageContext';
import { communityFormPath } from '@/lib/navTabRoutes';

const PAGE_CSS = `
  .crd-about-info a:focus-visible {
    outline: 2px solid #0077A8;
    outline-offset: 2px;
    border-radius: 2px;
  }
`;

const linkStyle: CSSProperties = {
  color: '#0077A8',
  fontWeight: 600,
  textDecoration: 'underline',
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 20 }}>
      <h2
        style={{
          fontSize: '1.05rem',
          fontWeight: 700,
          color: '#0A2342',
          margin: '0 0 6px',
          lineHeight: 1.35,
        }}
      >
        {title}
      </h2>
      <div style={{ fontSize: '.92rem', color: '#3C3833', lineHeight: 1.6 }}>{children}</div>
    </section>
  );
}

export function AboutThisInformationContent() {
  const { t } = useTranslation();

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />
      <AuthPageShell title={t.aboutInfoTitle} contentMaxWidth={640} align="start">
        <div className="crd-about-info">
          <Section title={t.aboutInfoWhatTitle}>
            <p style={{ margin: 0 }}>{t.aboutInfoWhatBody}</p>
          </Section>
          <Section title={t.aboutInfoCurrentTitle}>
            <p style={{ margin: 0 }}>{t.aboutInfoCurrentBody}</p>
          </Section>
          <Section title={t.aboutInfoSeparateTitle}>
            <p style={{ margin: 0 }}>{t.aboutInfoSeparateBody}</p>
          </Section>
          <Section title={t.aboutInfoLimitsTitle}>
            <p style={{ margin: 0 }}>{t.aboutInfoLimitsBody}</p>
          </Section>
          <Section title={t.aboutInfoEmergencyTitle}>
            <p style={{ margin: 0 }}>
              {t.aboutInfoEmergencyBefore}
              <a href="tel:911" style={linkStyle}>911</a>
              {t.aboutInfoEmergencyMid}
              <a href="tel:988" style={linkStyle}>988</a>
              {t.aboutInfoEmergencyAfter}
            </p>
          </Section>
          <Section title={t.aboutInfoHelpTitle}>
            <p style={{ margin: 0 }}>
              {t.aboutInfoHelpBefore}
              <Link href={communityFormPath('report')} style={linkStyle}>
                {t.aboutInfoReportLink}
              </Link>
              {t.aboutInfoHelpMid}
              <Link href={communityFormPath('suggest')} style={linkStyle}>
                {t.aboutInfoSuggestLink}
              </Link>
              {t.aboutInfoHelpAfter}
            </p>
          </Section>
          <p style={{ fontSize: '.82rem', color: '#7A7269', margin: '4px 0 0' }}>
            {t.aboutInfoLastReviewedLabel}{' '}
            <time dateTime="2026-10">{t.aboutInfoLastReviewedDate}</time>
          </p>
        </div>
      </AuthPageShell>
    </>
  );
}
