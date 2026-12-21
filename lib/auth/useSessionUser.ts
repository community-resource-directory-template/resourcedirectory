'use client';

import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabaseClient';

export type SessionProfile = {
  name: string | null;
  email: string | null;
  approved: boolean;
  organizationId: string | null;
  organizationName: string | null;
  role: string | null;
};

type OrgRow = { name: string } | { name: string }[] | null;

function orgNameFrom(org: OrgRow): string | null {
  if (!org) return null;
  if (Array.isArray(org)) return org[0]?.name?.trim() || null;
  return org.name?.trim() || null;
}

async function fetchProfile(userId: string): Promise<SessionProfile | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('user_profiles')
    .select(`
      approved,
      name,
      email,
      organization_id,
      role,
      organizations (
        name
      )
    `)
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return {
    name: (data.name as string | null) ?? null,
    email: (data.email as string | null) ?? null,
    approved: Boolean(data.approved),
    organizationId: (data.organization_id as string | null) ?? null,
    organizationName: orgNameFrom(data.organizations as OrgRow),
    role: (data.role as string | null) ?? null,
  };
}

/**
 * Tracks the Supabase auth session + the user's profile + organization.
 *
 * Important: the `onAuthStateChange` callback MUST stay synchronous. Calling
 * other Supabase methods (including `from(...).select(...)`) inside the
 * callback deadlocks the client's internal auth lock and stalls every other
 * Supabase query (Resources, etc.). Profile fetching therefore
 * lives in a separate effect keyed on `user?.id`, decoupled from auth events.
 */
export function useSessionUser() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<SessionProfile | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  // Effect 1 — auth session only. No Supabase data queries inside.
  useEffect(() => {
    const supabase = getSupabase();
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!active) return;
        setUser(session?.user ?? null);
        setSessionLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setSessionLoaded(true);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Keep this callback SYNCHRONOUS. Do NOT await Supabase calls here —
      // it will deadlock the client. Profile loading happens in Effect 2.
      if (!active) return;
      setUser(session?.user ?? null);
      setSessionLoaded(true);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Effect 2 — load the profile after the user is known. Independent of auth init.
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchProfile(userId)
      .then(p => {
        if (!active) return;
        setProfile(p);
        setProfileUserId(userId);
      })
      .catch(() => {
        if (!active) return;
        setProfile(null);
        setProfileUserId(userId);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const refreshProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      return;
    }
    try {
      const next = await fetchProfile(userId);
      setProfile(next);
      setProfileUserId(userId);
    } catch {
      /* keep existing profile */
    }
  }, [userId]);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    await supabase.auth.signOut();
    // onAuthStateChange will fire SIGNED_OUT and clear user/profile.
  }, []);

  // Initial loading: true while we don't yet know the session, and (if signed
  // in) while the profile is being fetched for the first time. Public data
  // fetches are NOT gated on this — they run independently.
  const profileMatchesUser = userId != null && profileUserId === userId;
  const visibleProfile = profileMatchesUser ? profile : null;
  const loading = !sessionLoaded || (userId != null && !profileMatchesUser);

  return { user, profile: visibleProfile, loading, signOut, refreshProfile };
}
