'use client';

import { AuthPageShell } from '@/components/AuthPageShell';
import { useTranslation } from '@/lib/LanguageContext';

function Section({ title, body }: { title: string; body: string }) {
  return (
    <section style={{ marginBottom: 18 }}>
      <h2
        style={{
          fontSize: '.78rem',
          fontWeight: 700,
          letterSpacing: '.04em',
          textTransform: 'uppercase',
          color: '#0077A8',
          margin: '0 0 6px',
        }}
      >
        {title}
      </h2>
      <p style={{ fontSize: '.88rem', color: '#3C3833', lineHeight: 1.6, margin: 0 }}>{body}</p>
    </section>
  );
}

export function PrivacyPageContent() {
  const { t } = useTranslation();

  return (
    <AuthPageShell title={t.privacyTitle} contentMaxWidth={560}>
      <p style={{ fontSize: '.88rem', color: '#3C3833', lineHeight: 1.6, margin: '0 0 18px' }}>
        {t.privacyIntro}
      </p>
      <Section title={t.privacyWhatTrackedTitle} body={t.privacyWhatTracked} />
      <Section title={t.privacyWhatNotTitle} body={t.privacyWhatNot} />
      <Section title={t.privacyWhoSeesTitle} body={t.privacyWhoSees} />
      <Section title={t.privacyHowUsedTitle} body={t.privacyHowUsed} />
      <Section title={t.privacyRetentionTitle} body={t.privacyRetention} />
      <Section title={t.privacyWithdrawTitle} body={t.privacyWithdraw} />
    </AuthPageShell>
  );
}
