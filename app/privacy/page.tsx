import { PrivacyPageContent } from '@/components/privacy/PrivacyPageContent';
import { SITE_NAME } from '@/lib/site';

export const metadata = {
  title: `Privacy — ${SITE_NAME}`,
};

export default function PrivacyPage() {
  return <PrivacyPageContent />;
}
