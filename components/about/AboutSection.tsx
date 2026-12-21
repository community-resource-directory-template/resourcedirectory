'use client';

import { useCallback, useRef } from 'react';
import { Download, Info, Mail, QrCode, Users } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { CommunityActionsSection } from '@/components/about/CommunityActionsSection';
import { SpecialThanks } from '@/components/SpecialThanks';
import { useTranslation } from '@/lib/LanguageContext';
import { SITE_URL } from '@/lib/site';
const QR_SIZE = 200;

/* ─── shared section shell ─────────────────────────────────────── */

function SectionCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        background: '#fff',
        border: '1.5px solid #E2DED7',
        borderRadius: 12,
        padding: '24px 22px 26px',
        boxShadow: '0 4px 20px rgba(10,35,66,.06)',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <span
          aria-hidden
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: '#E1F5FE',
            color: '#0077A8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </span>
        <h2
          className="crd-display"
          style={{
            color: '#0A2342',
            fontSize: '1.35rem',
            margin: 0,
            lineHeight: 1.25,
          }}
        >
          {title}
        </h2>
      </header>
      {children}
    </section>
  );
}

/* ─── mission ──────────────────────────────────────────────────── */

function MissionSection() {
  const { t } = useTranslation();

  return (
    <SectionCard
      title={t.aboutMission}
      icon={<Info aria-hidden size={20} strokeWidth={2.2} />}
    >
      <p
        style={{
          fontSize: '.95rem',
          lineHeight: 1.65,
          color: '#3C3833',
          margin: 0,
        }}
      >
        {t.aboutMissionText}
      </p>
    </SectionCard>
  );
}

/* ─── team ─────────────────────────────────────────────────────── */

type TeamMember = {
  name: string;
  titleKey: 'founder' | 'director' | 'marketingDirector';
  email?: string;
  photo: string;
  bio?: string;
};

const TEAM: TeamMember[] = [
  {
    name: '[Team Member 1]',
    titleKey: 'founder',
    email: 'team-1@example.org',
    photo: '/images/team/placeholder.jpg',
    bio: '[Short bio.]',
  },
  {
    name: '[Team Member 2]',
    titleKey: 'director',
    email: 'team-2@example.org',
    photo: '/images/team/placeholder.jpg',
    bio: '[Short bio.]',
  },
  {
    name: '[Team Member 3]',
    titleKey: 'marketingDirector',
    email: 'team-3@example.org',
    photo: '/images/team/placeholder.jpg',
    bio: '[Short bio.]',
  },
];

function teamMemberTitle(
  titleKey: TeamMember['titleKey'],
  t: ReturnType<typeof useTranslation>['t'],
): string {
  switch (titleKey) {
    case 'founder':
      return t.aboutFounderTitle;
    case 'director':
      return t.aboutDirectorTitle;
    case 'marketingDirector':
      return t.aboutMarketingDirectorTitle;
  }
}

function TeamMemberCard({ member }: { member: TeamMember }) {
  const { t } = useTranslation();
  const title = teamMemberTitle(member.titleKey, t);

  return (
    <article
      style={{
        background: '#FBFAF7',
        border: '1px solid #E2DED7',
        borderRadius: 12,
        padding: '22px 18px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 4,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={member.photo}
        alt={t.teamHeadshotAlt(member.name)}
        width={220}
        height={220}
        decoding="async"
        className="crd-team-photo"
      />
      <p
        className="crd-display"
        style={{
          color: '#0A2342',
          fontSize: '1.1rem',
          margin: 0,
          lineHeight: 1.25,
        }}
      >
        {member.name}
      </p>
      <p
        style={{
          fontSize: '.78rem',
          color: '#0077A8',
          margin: '2px 0 8px',
          fontWeight: 600,
          letterSpacing: '.04em',
          textTransform: 'uppercase',
        }}
      >
        {title}
      </p>
      {member.email && (
        <a
          href={`mailto:${member.email}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '.82rem',
            color: '#3C3833',
            textDecoration: 'none',
            padding: '6px 12px',
            borderRadius: 7,
            background: '#fff',
            border: '1px solid #E2DED7',
            transition: 'background .15s, border-color .15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = '#F0EEE9';
            e.currentTarget.style.borderColor = '#D4CFC6';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = '#fff';
            e.currentTarget.style.borderColor = '#E2DED7';
          }}
        >
          <Mail size={13} strokeWidth={2.2} />
          {member.email}
        </a>
      )}
      {member.bio && (
        <p
          style={{
            marginTop: 14,
            fontSize: '.85rem',
            lineHeight: 1.6,
            color: '#3C3833',
            textAlign: 'left',
            margin: '14px 0 0',
          }}
        >
          {member.bio}
        </p>
      )}
    </article>
  );
}

function TeamSection() {
  const { t } = useTranslation();

  return (
    <SectionCard
      title={t.aboutTeam}
      icon={<Users aria-hidden size={20} strokeWidth={2.2} />}
    >
      <style dangerouslySetInnerHTML={{ __html: `
        .crd-team-photo {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          object-fit: cover;
          object-position: center 18%;
          border: 3px solid #fff;
          box-shadow: 0 4px 14px rgba(10,35,66,.12);
          margin-bottom: 12px;
        }
        @media (min-width: 700px) {
          .crd-team-photo {
            width: min(100%, 220px);
            height: auto;
            aspect-ratio: 1;
          }
        }
      `}} />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 14,
        }}
      >
        {TEAM.map(m => (
          <TeamMemberCard key={m.name} member={m} />
        ))}
      </div>
      <p
        style={{
          marginTop: 16,
          fontSize: '.8rem',
          color: '#7A7269',
          textAlign: 'center',
          fontStyle: 'italic',
        }}
      >
        {t.aboutTeamComingSoon}
      </p>
    </SectionCard>
  );
}

/* ─── QR code ──────────────────────────────────────────────────── */

function QrCodeSection() {
  const { t } = useTranslation();
  const qrWrapRef = useRef<HTMLDivElement>(null);

  const handleDownload = useCallback(() => {
    const canvas = qrWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'community-resource-directory-qr.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      // ignore
    }
  }, []);

  return (
    <SectionCard
      title={t.aboutShareTitle}
      icon={<QrCode aria-hidden size={20} strokeWidth={2.2} />}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div
          ref={qrWrapRef}
          style={{
            background: '#fff',
            padding: 14,
            borderRadius: 12,
            border: '1px solid #E2DED7',
            boxShadow: '0 2px 10px rgba(10,35,66,.05)',
            lineHeight: 0,
          }}
        >
          <QRCodeCanvas
            value={SITE_URL}
            size={QR_SIZE}
            level="M"
            fgColor="#0A2342"
            bgColor="#ffffff"
            marginSize={1}
          />
        </div>
        <p
          style={{
            fontSize: '.85rem',
            color: '#5C5650',
            margin: 0,
            textAlign: 'center',
          }}
        >
          {t.aboutScanQr}
        </p>
        <p
          style={{
            fontSize: '.74rem',
            color: '#7A7269',
            margin: 0,
            textAlign: 'center',
            wordBreak: 'break-all',
          }}
        >
          {t.aboutQrSiteHost}
        </p>
        <button
          type="button"
          onClick={handleDownload}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            borderRadius: 8,
            background: '#0A2342',
            color: '#fff',
            border: 'none',
            fontFamily: 'inherit',
            fontSize: '.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background .15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = '#0E2E55';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = '#0A2342';
          }}
        >
          <Download size={15} strokeWidth={2.4} />
          {t.aboutDownloadQr}
        </button>
      </div>
    </SectionCard>
  );
}

/* ─── export ───────────────────────────────────────────────────── */

export function AboutSection() {
  return (
    <div
      style={{
        flex: 1,
        padding: '24px 16px 32px',
        background: '#F7F4EF',
      }}
    >
      <div
        style={{
          maxWidth: 720,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <MissionSection />
        <CommunityActionsSection />
        <TeamSection />
        <QrCodeSection />
        <SpecialThanks />
      </div>
    </div>
  );
}
