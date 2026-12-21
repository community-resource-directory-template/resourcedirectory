'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/lib/LanguageContext';

const LINK_CSS = `
  .crd-header-disclosures:hover { color: #fff !important; }
  .crd-header-disclosures:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 3px;
    border-radius: 2px;
  }
`;

/** Text link for the navy header. Sits beside Sign In and stays visible on small screens. */
export function HeaderDisclosuresLink() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const current = pathname === '/disclosures';

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: LINK_CSS }} />
      <Link
        href="/disclosures"
        aria-current={current ? 'page' : undefined}
        className="crd-header-disclosures"
        style={{
          flexShrink: 0,
          color: '#E1F5FE',
          fontSize: '.8rem',
          fontWeight: 600,
          textDecoration: 'underline',
          textUnderlineOffset: '3px',
          whiteSpace: 'nowrap',
          lineHeight: 1.2,
        }}
      >
        {t.navDisclosures}
      </Link>
    </>
  );
}
