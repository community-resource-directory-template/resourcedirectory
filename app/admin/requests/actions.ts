'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  listPendingAccessRequests,
  requireApprovedAdmin,
} from '@/lib/auth/accessRequests';
import type { PendingAccessRequest } from '@/lib/auth/pendingAccessRequest';
import { sendApprovalNotice } from '@/lib/resendNotify';

function requestedRole(value: FormDataEntryValue | null): 'member' | 'eboard' | null {
  if (value === 'member' || value === 'eboard') return value;
  return null;
}

async function notifyApproved(row: PendingAccessRequest): Promise<void> {
  if (!row.email) return;
  try {
    const result = await sendApprovalNotice(row.email);
    if (!result.ok) console.error('Approval email failed');
  } catch (err) {
    console.error('Approval email failed', err);
  }
}

export async function approveAccessRequest(formData: FormData): Promise<void> {
  const supabase = await requireApprovedAdmin();
  const targetId = String(formData.get('userId') ?? '');
  const newRole = requestedRole(formData.get('role'));
  if (!targetId || !newRole) redirect('/admin/requests?error=invalid');

  const { rows, loadFailed } = await listPendingAccessRequests(supabase);
  if (loadFailed) redirect('/admin/requests?error=save');
  const row = rows.find(item => item.id === targetId);
  if (!row) redirect('/admin/requests?error=missing');

  const { error } = await supabase.rpc('approve_access_request', {
    target_id: targetId,
    new_role: newRole,
  });
  if (error) redirect('/admin/requests?error=save');

  await notifyApproved(row);
  revalidatePath('/admin/requests');
  revalidatePath('/');
}

export async function denyAccessRequest(formData: FormData): Promise<void> {
  const supabase = await requireApprovedAdmin();
  const targetId = String(formData.get('userId') ?? '');
  if (!targetId) redirect('/admin/requests?error=invalid');

  const { error } = await supabase.rpc('deny_access_request', { target_id: targetId });
  if (error) {
    redirect(error.code === 'P0002' ? '/admin/requests?error=missing' : '/admin/requests?error=save');
  }

  revalidatePath('/admin/requests');
  revalidatePath('/');
}

export async function approveAllAccessRequests(): Promise<void> {
  const supabase = await requireApprovedAdmin();
  const { rows, loadFailed } = await listPendingAccessRequests(supabase);
  if (loadFailed) redirect('/admin/requests?error=save');
  if (rows.length === 0) {
    revalidatePath('/admin/requests');
    return;
  }

  const { error } = await supabase.rpc('approve_all_access_requests');
  if (error) redirect('/admin/requests?error=save');

  for (const row of rows) {
    await notifyApproved(row);
  }

  revalidatePath('/admin/requests');
  revalidatePath('/');
}
