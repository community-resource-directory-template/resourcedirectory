'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTranslation } from '@/lib/LanguageContext';
import { getSupabase } from '@/lib/supabaseClient';

type AdminRequestsLinkProps = {
  role: string | null;
  approved: boolean;
};

export function AdminRequestsLink({ role, approved }: AdminRequestsLinkProps) {
  const { t } = useTranslation();
  const [count, setCount] = useState(0);
  const isAdmin = role === 'admin' && approved;

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    const supabase = getSupabase();
    void (async () => {
      try {
        const { data, error } = await supabase.rpc('pending_access_request_count');
        if (!active || error) return;
        const next = typeof data === 'number' ? data : Number(data);
        if (Number.isFinite(next)) setCount(next);
      } catch {
        /* Badge stays hidden when the count cannot be loaded. */
      }
    })();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  if (!isAdmin) return null;

  return (
    <Link
      href="/admin/requests"
      aria-label={t.adminRequestsAria(count)}
      style={{
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: 'rgba(255,255,255,.12)',
        border: '1px solid rgba(255,255,255,.25)',
        borderRadius: 8,
        padding: '6px 10px',
        fontSize: '.72rem',
        fontWeight: 600,
        color: '#fff',
        textDecoration: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      {t.adminRequestsLink}
      {count > 0 && (
        <span
          style={{
            minWidth: 18,
            height: 18,
            padding: '0 5px',
            borderRadius: 999,
            background: '#F4C95D',
            color: '#0A2342',
            fontSize: '.68rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1,
          }}
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
