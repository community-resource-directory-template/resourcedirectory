'use client';

import Link from 'next/link';
import { useTranslation } from '@/lib/LanguageContext';

const FOOTER_CSS = `
  .crd-site-footer a {
    color: rgba(255,255,255,.92);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .crd-site-footer a:hover { color: #fff; }
  .crd-site-footer a:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 2px;
    border-radius: 2px;
  }
`;

export function SiteFooter() {
  const { t } = useTranslation();

  return (
    <footer
      className="crd-site-footer"
      style={{
        marginTop: 'auto',
        background: '#0A2342',
        color: 'rgba(255,255,255,.5)',
        textAlign: 'center',
        padding: 18,
        fontSize: '.72rem',
        lineHeight: 1.7,
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: FOOTER_CSS }} />
      <strong style={{ color: 'rgba(255,255,255,.85)' }}>{t.siteTitle}</strong>
      <br />
      {t.footerDataFrom}{' '}
      <strong style={{ color: 'rgba(255,255,255,.85)' }}>{t.footerSource}</strong>{' '}
      {t.footerSupplemental}
      <br />
      {t.footerVerify}
      <br />
      <span style={{ color: 'rgba(255,255,255,.92)', fontSize: '.78rem' }}>
        {t.footerGeneralUseBefore}{' '}
        <Link href="/disclosures">{t.navDisclosures}</Link>.
      </span>
      <br />
      <strong style={{ color: 'rgba(255,255,255,.85)' }}>911</strong> {t.footerEmergencies}
      {' '}·{' '}
      <strong style={{ color: 'rgba(255,255,255,.85)' }}>988</strong> {t.footerCrisis}
      {' '}·{' '}
      <strong style={{ color: 'rgba(255,255,255,.85)' }}>211</strong> {t.footerSocial}
      <br />
      <Link href="/disclosures">{t.navDisclosures}</Link>
      {' '}·{' '}
      <Link href="/privacy">{t.footerPrivacy}</Link>
      {' '}· © 2025 {t.siteTitle} · Code:{' '}
      <a href="/LICENSE">MIT License</a>
      {' '}· Resource Data:{' '}
      <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer">
        CC BY 4.0
      </a>
    </footer>
  );
}
