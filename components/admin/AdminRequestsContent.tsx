'use client';

import { useFormStatus } from 'react-dom';
import { useTransition } from 'react';
import {
  AuthPageShell,
  authFieldLabel,
  authMessageBox,
} from '@/components/AuthPageShell';
import {
  approveAccessRequest,
  approveAllAccessRequests,
  denyAccessRequest,
} from '@/app/admin/requests/actions';
import type { PendingAccessRequest } from '@/lib/auth/pendingAccessRequest';
import { useTranslation } from '@/lib/LanguageContext';

type AdminRequestsContentProps = {
  rows: PendingAccessRequest[];
  loadFailed: boolean;
  errorCode: string | null;
};

function formatSignedUp(value: string | null, locale: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(locale === 'es' ? 'es' : 'en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function roleLabel(role: string | null, member: string, eboard: string): string {
  if (role === 'eboard') return eboard;
  if (role === 'admin') return 'Admin';
  return member;
}

export function AdminRequestsContent({ rows, loadFailed, errorCode }: AdminRequestsContentProps) {
  const { t, locale } = useTranslation();
  const [pendingAll, startAll] = useTransition();
  const errorMessage =
    errorCode === 'missing'
      ? t.adminRequestMissing
      : errorCode
        ? t.adminActionFailed
        : null;

  return (
    <AuthPageShell
      title={t.adminRequestsTitle}
      subtitle={t.adminRequestsSubtitle}
      contentMaxWidth={640}
    >
      {errorMessage && (
        <p role="alert" style={authMessageBox('error')}>
          {errorMessage}
        </p>
      )}
      {loadFailed && (
        <p role="alert" style={authMessageBox('error')}>
          {t.adminRequestsLoadError}
        </p>
      )}

      {rows.length > 0 && (
        <button
          type="button"
          disabled={pendingAll}
          onClick={() => {
            if (!window.confirm(t.adminApproveAllConfirm)) return;
            startAll(() => {
              void approveAllAccessRequests();
            });
          }}
          style={{
            width: '100%',
            marginBottom: 16,
            padding: '11px 14px',
            borderRadius: 10,
            border: '1.5px solid #0A2342',
            background: '#fff',
            color: '#0A2342',
            fontSize: '.88rem',
            fontWeight: 700,
            fontFamily: 'inherit',
            cursor: pendingAll ? 'not-allowed' : 'pointer',
          }}
        >
          {t.adminApproveAll}
        </button>
      )}

      {rows.length === 0 && !loadFailed && (
        <p role="status" style={{ margin: 0, color: '#5C5650', fontSize: '.9rem', lineHeight: 1.5 }}>
          {t.adminRequestsEmpty}
        </p>
      )}

      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {rows.map((row, index) => (
          <li
            key={row.id}
            style={{
              padding: '16px 0',
              borderTop: index === 0 && rows.length > 0 ? 'none' : '1px solid #E2DED7',
              marginTop: index === 0 ? 0 : 0,
            }}
          >
            <RequestRow row={row} signedUp={formatSignedUp(row.created_at, locale)} />
          </li>
        ))}
      </ul>
    </AuthPageShell>
  );
}

function RequestRow({ row, signedUp }: { row: PendingAccessRequest; signedUp: string }) {
  const { t } = useTranslation();
  const selectId = `role-${row.id}`;

  return (
    <article>
      <h2 style={{ margin: '0 0 4px', fontSize: '1rem', color: '#0A2342', lineHeight: 1.3 }}>
        {row.name || row.email || '—'}
      </h2>
      {row.email && (
        <p style={{ margin: '0 0 10px', fontSize: '.84rem', color: '#5C5650' }}>{row.email}</p>
      )}
      <dl
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(88px, 120px) 1fr',
          gap: '4px 12px',
          margin: 0,
          fontSize: '.82rem',
        }}
      >
        <dt style={{ margin: 0, color: '#7A7269' }}>{t.adminSignedUp}</dt>
        <dd style={{ margin: 0, color: '#2E2B27' }}>{signedUp}</dd>
        <dt style={{ margin: 0, color: '#7A7269' }}>{t.adminOrganization}</dt>
        <dd style={{ margin: 0, color: '#2E2B27' }}>
          {row.organization_name || t.adminNoOrganization}
        </dd>
        <dt style={{ margin: 0, color: '#7A7269' }}>{t.adminCurrentRole}</dt>
        <dd style={{ margin: 0, color: '#2E2B27' }}>
          {roleLabel(row.role, t.adminRoleMember, t.adminRoleEboard)}
        </dd>
      </dl>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'flex-end',
          marginTop: 14,
        }}
      >
        <form
          action={approveAccessRequest}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            alignItems: 'flex-end',
            flex: '1 1 240px',
          }}
        >
          <input type="hidden" name="userId" value={row.id} />
          <label htmlFor={selectId} style={{ flex: '1 1 140px', minWidth: 0 }}>
            <span style={{ ...authFieldLabel, marginBottom: 4 }}>{t.adminRoleLabel}</span>
            <select
              id={selectId}
              name="role"
              defaultValue="member"
              className="crd-auth-input"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 9,
                border: '1.5px solid #E2DED7',
                background: '#fff',
                fontSize: '.88rem',
                color: '#2E2B27',
                fontFamily: 'inherit',
              }}
            >
              <option value="member">{t.adminRoleMember}</option>
              <option value="eboard">{t.adminRoleEboard}</option>
            </select>
          </label>
          <ActionButton variant="primary">{t.adminApprove}</ActionButton>
        </form>
        <form action={denyAccessRequest}>
          <input type="hidden" name="userId" value={row.id} />
          <ActionButton variant="secondary">{t.adminDeny}</ActionButton>
        </form>
      </div>
    </article>
  );
}

function ActionButton({
  children,
  variant,
}: {
  children: string;
  variant: 'primary' | 'secondary';
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      style={{
        padding: '10px 14px',
        borderRadius: 9,
        border: variant === 'primary' ? 'none' : '1.5px solid #E2DED7',
        background: variant === 'primary' ? '#0A2342' : '#fff',
        color: variant === 'primary' ? '#fff' : '#5C5650',
        fontSize: '.88rem',
        fontWeight: 600,
        fontFamily: 'inherit',
        cursor: pending ? 'not-allowed' : 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </button>
  );
}
