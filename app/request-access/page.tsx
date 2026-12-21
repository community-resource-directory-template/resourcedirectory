'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import {
  AuthPageShell,
  authFieldInput,
  authFieldLabel,
  authMessageBox,
  authPrimaryButton,
} from '@/components/AuthPageShell';
import { useTranslation } from '@/lib/LanguageContext';
import { getSupabase } from '@/lib/supabaseClient';

type Organization = { id: string; name: string };

export default function RequestAccessPage() {
  const { t } = useTranslation();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [orgsLoading, setOrgsLoading] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = getSupabase();
      const { data, error: orgError } = await supabase
        .from('organizations')
        .select('id, name')
        .order('name', { ascending: true });

      if (cancelled) return;
      setOrgsLoading(false);
      if (orgError) {
        setError(orgError.message);
        return;
      }
      const rows = (data ?? []).map(row => ({
        id: String(row.id),
        name: String(row.name ?? '').trim(),
      })).filter(o => o.name);
      setOrganizations(rows);
      if (rows.length === 1) setOrganizationId(rows[0].id);
    })();
    return () => { cancelled = true; };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!organizationId) {
      setLoading(false);
      setError(t.authSelectOrgRequired);
      return;
    }

    const supabase = getSupabase();
    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: { full_name: trimmedName },
      },
    });

    if (signUpError) {
      setLoading(false);
      setError(signUpError.message);
      return;
    }

    const userId = signUpData.user?.id;
    if (!userId) {
      setLoading(false);
      setError(t.authAccountCreateFailed);
      return;
    }

    const { error: profileError } = await supabase.from('user_profiles').insert({
      id: userId,
      name: trimmedName,
      email: trimmedEmail,
      organization_id: organizationId,
      approved: false,
    });

    if (profileError) {
      setLoading(false);
      setError(profileError.message);
      return;
    }

    const selectedOrg = organizations.find(o => o.id === organizationId);
    try {
      await fetch('/api/notify-access-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          organizationName: selectedOrg?.name ?? '',
        }),
      });
    } catch (notifyErr) {
      console.error('Notify access request failed:', notifyErr);
    }

    await supabase.auth.signOut();
    setLoading(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <AuthPageShell
        title={t.authRequestSubmittedTitle}
        subtitle={t.authRequestSubmittedSubtitle}
        footer={
          <Link href="/login" style={{ color: '#0077A8', fontWeight: 600, fontSize: '.82rem' }}>
            {t.authReturnToSignIn}
          </Link>
        }
      >
        <p style={{ ...authMessageBox('success'), marginBottom: 0 }} role="status">
          {t.authRequestSubmittedBody}
        </p>
      </AuthPageShell>
    );
  }

  return (
    <AuthPageShell
      title={t.authRequestAccessTitle}
      subtitle={t.authRequestAccessSubtitle}
      footer={
        <p style={{ fontSize: '.82rem', color: '#7A7269', margin: 0, lineHeight: 1.5 }}>
          {t.authAlreadyHaveAccount}{' '}
          <Link href="/login" style={{ color: '#0077A8', fontWeight: 600 }}>
            {t.signIn}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit}>
        {error && (
          <p style={authMessageBox('error')} role="alert">
            {error}
          </p>
        )}

        <label style={authFieldLabel} htmlFor="access-name">
          {t.authFullName}
        </label>
        <input
          id="access-name"
          type="text"
          required
          autoComplete="name"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          className="crd-auth-input"
          style={authFieldInput}
        />

        <label style={authFieldLabel} htmlFor="access-email">
          {t.authEmail}
        </label>
        <input
          id="access-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="crd-auth-input"
          style={authFieldInput}
        />

        <label style={authFieldLabel} htmlFor="access-password">
          {t.authPassword}
        </label>
        <input
          id="access-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="crd-auth-input"
          style={authFieldInput}
        />

        <label style={authFieldLabel} htmlFor="access-org">
          {t.authOrganization}
        </label>
        <select
          id="access-org"
          required
          value={organizationId}
          onChange={e => setOrganizationId(e.target.value)}
          disabled={orgsLoading || organizations.length === 0}
          className="crd-auth-input"
          style={{ ...authFieldInput, marginBottom: 16, cursor: 'pointer' }}
        >
          <option value="">
            {orgsLoading ? t.authLoadingOrgs : t.authSelectOrganization}
          </option>
          {organizations.map(org => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={loading || orgsLoading || organizations.length === 0}
          style={authPrimaryButton}
        >
          {loading ? t.formSubmitting : t.authSubmitRequest}
        </button>
      </form>
    </AuthPageShell>
  );
}
