import type { Metadata } from 'next';
import { AuthPageShell } from '@/components/AuthPageShell';
import { DisclosuresBody } from '@/components/disclosures/DisclosuresBody';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: `Disclosures — ${SITE_NAME}`,
  description:
    `What ${SITE_NAME} is, what it is not, and the limits of the information on this site.`,
};

export default function DisclosuresPage() {
  return (
    <AuthPageShell title="Disclosures" layout="document" contentMaxWidth={960}>
      <DisclosuresBody />
    </AuthPageShell>
  );
}
