'use client';

import Link from 'next/link';
import { useTranslation } from '@/lib/LanguageContext';

export function InfoCanChangeNotice({ placement = 'search' }: { placement?: 'search' | 'listing' }) {
  const { t } = useTranslation();
  const listing = placement === 'listing';

  return (
      <p
        className="crd-info-notice"
        style={{
          margin: listing ? '2px 0 0' : '8px 0 0',
          maxWidth: listing ? 'none' : 640,
          fontSize: listing ? '.78rem' : '.82rem',
          lineHeight: 1.45,
          color: '#5C5650',
        }}
      >
        {t.infoCanChange}{' '}
        <Link
          href="/disclosures"
          style={{ color: '#0077A8', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '2px' }}
        >
          {t.infoLearnMore}
        </Link>
      </p>
  );
}
