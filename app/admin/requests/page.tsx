import { AdminRequestsContent } from '@/components/admin/AdminRequestsContent';
import { listPendingAccessRequests, requireApprovedAdmin } from '@/lib/auth/accessRequests';
import { SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: `Access requests — ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabase = await requireApprovedAdmin();
  const { rows, loadFailed } = await listPendingAccessRequests(supabase);
  const params = await searchParams;

  return (
    <AdminRequestsContent
      rows={rows}
      loadFailed={loadFailed}
      errorCode={params.error ?? null}
    />
  );
}
