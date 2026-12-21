import { OfflinePageContent } from '@/components/OfflinePageContent';
import { SITE_NAME } from '@/lib/site';

export const metadata = {
  title: `Offline — ${SITE_NAME}`,
};

export default function OfflinePage() {
  return <OfflinePageContent />;
}
