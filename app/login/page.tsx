'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState, useSyncExternalStore } from 'react';
import {
  AuthPageShell,
  authFieldInput,
  authFieldLabel,
  authMessageBox,
  authPrimaryButton,
} from '@/components/AuthPageShell';
import { useTranslation } from '@/lib/LanguageContext';
import { getSupabase } from '@/lib/supabaseClient';

export default function LoginPage() {
  const router = useRouter();
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingApproval, setPendingApproval] = useState(false);
  const pendingFromQuery = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get('pending') === '1',
    () => false,
  );
  const showPendingApproval = pendingApproval || pendingFromQuery;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPendingApproval(false);

    const supabase = getSupabase();
    const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setLoading(false);
      setError(signInError.message);
      return;
    }

    const userId = authData.user?.id;
    if (!userId) {
      setLoading(false);
      setError(t.authSignInErrorNoUser);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('approved')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) {
      await supabase.auth.signOut();
      setLoading(false);
      setError(profileError.message);
      return;
    }

    if (!profile?.approved) {
      await supabase.auth.signOut();
      setLoading(false);
      setPendingApproval(true);
      return;
    }

    router.push('/');
    router.refresh();
  }

  return (
    <AuthPageShell
      title={t.authSignInTitle}
      subtitle={t.authSignInSubtitle}
      footer={
        <p style={{ fontSize: '.82rem', color: '#7A7269', margin: 0, lineHeight: 1.5 }}>
          {t.authNeedAccess}{' '}
          <Link href="/request-access" style={{ color: '#0077A8', fontWeight: 600 }}>
            {t.portalRequestAccess}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit}>
        {showPendingApproval && (
          <p style={authMessageBox('warning')} role="alert">
            {t.authPendingApproval}
          </p>
        )}
        {error && (
          <p style={authMessageBox('error')} role="alert">
            {error}
          </p>
        )}

        <label style={authFieldLabel} htmlFor="login-email">
          {t.authEmail}
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="crd-auth-input"
          style={authFieldInput}
        />

        <label style={authFieldLabel} htmlFor="login-password">
          {t.authPassword}
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="crd-auth-input"
          style={{ ...authFieldInput, marginBottom: 20 }}
        />

        <button type="submit" disabled={loading} style={authPrimaryButton}>
          {loading ? t.authSigningIn : t.signIn}
        </button>
      </form>
    </AuthPageShell>
  );
}
