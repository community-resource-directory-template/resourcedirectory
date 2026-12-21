import { redirect } from 'next/navigation';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { PendingAccessRequest } from '@/lib/auth/pendingAccessRequest';

export type { PendingAccessRequest };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}

function asText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed || null;
}

export function normalizePendingRequest(value: unknown): PendingAccessRequest | null {
  if (!isRecord(value)) return null;
  const id = asText(value.id);
  if (!id) return null;
  return {
    id,
    name: asText(value.name) ?? '',
    email: asText(value.email) ?? '',
    created_at: asText(value.created_at),
    role: asText(value.role),
    organization_id: asText(value.organization_id),
    organization_name: asText(value.organization_name),
  };
}

function isNotAllowed(error: { code?: string; message?: string }): boolean {
  return error.code === '42501' || /not allowed/i.test(error.message ?? '');
}

/** Session client only. Sends anyone who is not an approved admin back home. */
export async function requireApprovedAdmin(): Promise<SupabaseClient> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/');

  const { data: profile, error } = await supabase
    .from('user_profiles')
    .select('role, approved')
    .eq('id', user.id)
    .maybeSingle();

  if (error || profile?.role !== 'admin' || !profile.approved) redirect('/');
  return supabase;
}

export async function listPendingAccessRequests(
  supabase: SupabaseClient,
): Promise<{ rows: PendingAccessRequest[]; loadFailed: boolean }> {
  const { data, error } = await supabase.rpc('list_pending_access_requests');
  if (error) {
    if (isNotAllowed(error)) redirect('/');
    console.error('list_pending_access_requests failed');
    return { rows: [], loadFailed: true };
  }

  const rows = Array.isArray(data)
    ? data.map(normalizePendingRequest).filter((row): row is PendingAccessRequest => row !== null)
    : [];
  return { rows, loadFailed: false };
}
