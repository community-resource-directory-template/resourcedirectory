import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { communityFormPath } from '@/lib/navTabRoutes';
import {
  ADDITIONAL_DATA_SOURCE,
  CONTACT_EMAIL,
  LEGAL_ENTITY,
  SITE_COUNTY,
  SITE_NAME,
  SITE_REGION,
  SITE_STATE,
  SOURCE_DOCUMENT,
  SOURCE_EDITION,
  SOURCE_ORG,
  SOURCE_URL,
  UNAFFILIATED_ORG_A,
  UNAFFILIATED_ORG_B,
} from '@/lib/site';

const PAGE_CSS = `
  .crd-disc a:focus-visible {
    outline: 2px solid #0077A8;
    outline-offset: 2px;
    border-radius: 2px;
  }
  .crd-disc-section {
    scroll-margin-top: 84px;
  }
  .crd-disc-toc a {
    color: #0077A8;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .crd-disc-toc {
    background: #fff;
    border: 1.5px solid #E2DED7;
    border-radius: 12px;
    padding: 14px 16px;
    margin: 0 0 28px;
    max-height: 240px;
    overflow: auto;
  }
  @media (min-width: 800px) {
    .crd-disc-layout {
      display: grid;
      grid-template-columns: minmax(210px, 250px) minmax(0, 1fr);
      gap: 32px;
      align-items: start;
    }
    .crd-disc-toc {
      position: sticky;
      top: 76px;
      max-height: calc(100vh - 96px);
      margin: 0;
    }
  }
`;

const linkStyle: CSSProperties = {
  color: '#0077A8',
  fontWeight: 600,
  textDecoration: 'underline',
  textUnderlineOffset: '2px',
};

const toc = [
  { id: 'what-this-site-is', title: 'What this site is' },
  { id: 'not-advice', title: 'Not medical, legal, or financial advice' },
  { id: 'listed-services', title: 'We do not run or control the listed services' },
  { id: 'no-endorsement', title: 'No endorsement, recommendation, or guarantee' },
  { id: 'accuracy', title: 'Accuracy and how we try to keep information current' },
  { id: 'no-warranties', title: 'No warranties' },
  { id: 'limitation-of-liability', title: 'Limitation of liability' },
  { id: 'own-risk', title: 'Use at your own risk' },
  { id: 'emergencies', title: 'Emergencies' },
  { id: 'external-links', title: 'External links and contact information' },
  { id: 'user-reports', title: 'User reports and suggestions' },
  { id: 'volunteer-portal', title: 'Signed-in users and volunteer portal' },
  { id: 'privacy', title: 'Privacy and usage data' },
  { id: 'data-sources', title: 'Data sources and licenses' },
  { id: 'no-affiliation', title: 'No official affiliation or endorsement' },
  { id: 'changes', title: 'Changes to this page and the site' },
  { id: 'governing-law', title: 'Governing law and severability' },
  { id: 'questions', title: 'Questions or corrections' },
] as const;

function Section({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="crd-disc-section" style={{ marginBottom: 28 }}>
      <h2
        style={{
          fontSize: '1.12rem',
          fontWeight: 700,
          color: '#0A2342',
          margin: '0 0 8px',
          lineHeight: 1.35,
        }}
      >
        {number}. {title}
      </h2>
      <div style={{ fontSize: '1rem', color: '#2E2B27', lineHeight: 1.65 }}>{children}</div>
    </section>
  );
}

function BulletList({ items }: { items: ReactNode[] }) {
  return (
    <ul style={{ margin: '0 0 12px', paddingLeft: 22 }}>
      {items.map((item, index) => (
        <li key={index} style={{ marginBottom: 6 }}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function DisclosuresBody() {
  return (
    <div className="crd-disc" lang="en">
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />

      <section
        aria-labelledby="in-plain-words"
        style={{
          background: '#E1F5FE',
          border: '1.5px solid #0077A8',
          borderLeft: '5px solid #0077A8',
          borderRadius: 12,
          padding: '16px 18px',
          margin: '4px 0 22px',
        }}
      >
        <h2
          id="in-plain-words"
          style={{
            fontSize: '1.05rem',
            fontWeight: 700,
            color: '#0A2342',
            margin: '0 0 8px',
            lineHeight: 1.35,
          }}
        >
          In plain words
        </h2>
        <ul
          style={{
            margin: 0,
            paddingLeft: 20,
            color: '#0A2342',
            fontSize: '1rem',
            lineHeight: 1.55,
          }}
        >
          <li style={{ marginBottom: 6 }}>
            This site is a free list of community services. It is for general information only.
          </li>
          <li style={{ marginBottom: 6 }}>
            We do not run, own, or control any of the services listed. We are not responsible for what they offer or how they treat you.
          </li>
          <li style={{ marginBottom: 6 }}>
            Information can be out of date or wrong. Always call ahead to confirm before you go.
          </li>
          <li style={{ marginBottom: 6 }}>
            This site is not medical, legal, or financial advice.
          </li>
          <li>
            In an emergency, call <a href="tel:911" style={{ ...linkStyle, color: '#0A2342' }}>911</a>. For mental health or suicide crisis support, call or text <a href="tel:988" style={{ ...linkStyle, color: '#0A2342' }}>988</a>.
          </li>
        </ul>
      </section>

      <div className="crd-disc-layout">
        <nav className="crd-disc-toc" aria-label="On this page">
          <p
            style={{
              margin: '0 0 8px',
              fontSize: '.72rem',
              fontWeight: 700,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
              color: '#0077A8',
            }}
          >
            On this page
          </p>
          <ol style={{ margin: 0, paddingLeft: 22, fontSize: '.92rem', lineHeight: 1.45 }}>
            {toc.map((item, index) => (
              <li key={item.id} style={{ marginBottom: 6 }}>
                <a href={`#${item.id}`}>
                  {index + 1}. {item.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div>
          <Section id="what-this-site-is" number={1} title="What this site is">
            <p style={{ margin: 0 }}>
              {SITE_NAME} (&quot;we,&quot; &quot;us,&quot; &quot;the site&quot;) is a free directory that helps people find social services and community resources in {SITE_REGION} and {SITE_COUNTY}, {SITE_STATE}. It is a community project created and maintained by volunteers. It is provided for general informational purposes only.
            </p>
          </Section>

          <Section id="not-advice" number={2} title="Not medical, legal, or financial advice">
            <p style={{ margin: 0 }}>
              Nothing on this site is medical advice, diagnosis, or treatment, or legal, financial, insurance, or benefits advice. Nothing here creates a doctor-patient, attorney-client, caseworker-client, or any other professional relationship between you and us or anyone who contributes to this site. Do not delay or skip getting professional care because of something you read here. Any guide, checklist, or tool on this site, including anything about Medicaid or other benefits, is only a general aid. It does not decide whether you qualify for anything. Only the agency that runs a program can decide eligibility.
            </p>
          </Section>

          <Section id="listed-services" number={3} title="We do not run or control the listed services">
            <p style={{ margin: '0 0 10px' }}>
              Every organization, program, clinic, pharmacy, shelter, and service listed on this site is independent. We do not own, operate, manage, supervise, or control them. We are not responsible or liable for:
            </p>
            <BulletList
              items={[
                'the services, care, goods, or help any listed organization provides or fails to provide',
                'the quality, safety, legality, or availability of those services',
                'who a listed organization accepts or turns away, or what it charges',
                'how any listed organization or its staff or volunteers treat you',
                'anything that happens to you at, during, or because of your contact with a listed organization',
              ]}
            />
            <p style={{ margin: 0 }}>
              Any dealings you have with a listed organization are between you and that organization only.
            </p>
          </Section>

          <Section id="no-endorsement" number={4} title="No endorsement, recommendation, or guarantee">
            <p style={{ margin: 0 }}>
              Being listed on this site does not mean we endorse, recommend, certify, license, inspect, or vouch for an organization. We do not guarantee that any listed organization is safe, reputable, open, accepting new clients, able to help you, or right for your situation. You are responsible for deciding whether a service is right for you.
            </p>
          </Section>

          <Section id="accuracy" number={5} title="Accuracy and how we try to keep information current">
            <p style={{ margin: 0 }}>
              We make a real effort to keep listings accurate and up to date. We start from trusted public sources, such as the {SOURCE_ORG} {SOURCE_DOCUMENT}, and we update listings as we learn of changes, including through reports from users and volunteers. Even so, services open, close, move, change hours, change phone numbers, and change who qualifies, often without notice. We cannot promise that any listing is complete, correct, or current. Information may be missing, outdated, or wrong. Always call or check directly with the organization before you go, and have a backup plan.
            </p>
          </Section>

          <Section id="no-warranties" number={6} title="No warranties">
            <p style={{ margin: 0 }}>
              This site and everything on it are provided &quot;as is&quot; and &quot;as available,&quot; without warranties of any kind, whether express or implied. This includes any warranty of accuracy, completeness, reliability, availability, or fitness for a particular purpose. We do not promise the site will always be available, error-free, or secure.
            </p>
          </Section>

          <Section id="limitation-of-liability" number={7} title="Limitation of liability">
            <p style={{ margin: 0 }}>
              To the fullest extent allowed by law, {SITE_NAME}, {LEGAL_ENTITY}, and its founders, volunteers, contributors, students, faculty advisors, officers, board members, and affiliated institutions will not be liable for any direct, indirect, incidental, consequential, special, or other loss, harm, injury, or damages of any kind arising from or related to your use of, or inability to use, this site; your reliance on any information on it; or your contact or dealings with any listed organization. This applies even if we were told such harm was possible. Some laws do not allow certain limits, so some of this may not apply to you.
            </p>
          </Section>

          <Section id="own-risk" number={8} title="Use at your own risk">
            <p style={{ margin: 0 }}>
              You use this site and any information on it at your own risk and by your own choice. You are responsible for checking information before you rely on it and for decisions you make about your health, safety, housing, and finances.
            </p>
          </Section>

          <Section id="emergencies" number={9} title="Emergencies">
            <p style={{ margin: 0 }}>
              This site is not for emergencies and cannot respond to emergencies. If you or someone else is in immediate danger or having a medical emergency, call <a href="tel:911" style={linkStyle}>911</a>. For a mental health or suicide crisis, call or text <a href="tel:988" style={linkStyle}>988</a>. For help finding services in {SITE_STATE}, you can also contact <a href="tel:211" style={linkStyle}>211</a>.
            </p>
          </Section>

          <Section id="external-links" number={10} title="External links and contact information">
            <p style={{ margin: 0 }}>
              This site contains phone numbers, addresses, and links to websites run by others. We do not control those websites or phone lines and are not responsible for their content, privacy practices, or availability. Following a link or calling a number is your choice.
            </p>
          </Section>

          <Section id="user-reports" number={11} title="User reports and suggestions">
            <p style={{ margin: 0 }}>
              You can report a problem or suggest a resource. We review submissions but are not required to publish or act on them, and we cannot verify every submission. By submitting, you confirm that the information is given in good faith. Please do not include private health or personal information in a report or suggestion.
            </p>
          </Section>

          <Section id="volunteer-portal" number={12} title="Signed-in users and volunteer portal">
            <p style={{ margin: 0 }}>
              Some features are for approved partners. Do not include private health information or identifying details about patients or clients in any form on this site.
            </p>
          </Section>

          <Section id="privacy" number={13} title="Privacy">
            <p style={{ margin: 0 }}>
              The public directory does not require an account. If you request access, we store the name, email, and organization you submit so an administrator can approve you. Saved favorites stay on your account. Our website host may still count page views in aggregate. Read the{' '}
              <Link href="/privacy" style={linkStyle}>privacy policy</Link>.
            </p>
          </Section>

          <Section id="data-sources" number={14} title="Data sources and licenses">
            <p style={{ margin: 0 }}>
              Listing information comes from public sources, including the{' '}
              <a href={SOURCE_URL} rel="noopener noreferrer" style={linkStyle}>
                {SOURCE_ORG} {SOURCE_DOCUMENT}
              </a>{' '}
              ({SOURCE_EDITION}) and {ADDITIONAL_DATA_SOURCE} data, along with community contributions. Site data is shared under{' '}
              <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer" style={linkStyle}>
                CC BY 4.0
              </a>{' '}
              and site code under the{' '}
              <a href="/LICENSE" style={linkStyle}>MIT License</a>. Use of third-party names is for identification only. Our use of a source does not mean that source reviewed, approved, or endorses this site.
            </p>
          </Section>

          <Section id="no-affiliation" number={15} title="No official affiliation or endorsement">
            <p style={{ margin: 0 }}>
              {SITE_NAME} is a community project. It is not a program of {UNAFFILIATED_ORG_A} or {UNAFFILIATED_ORG_B}, and it is not affiliated with either one. It has not been reviewed or endorsed by {UNAFFILIATED_ORG_A}, {UNAFFILIATED_ORG_B}, or any listed organization. Views and content on this site are those of the project and do not represent any institution.
            </p>
          </Section>

          <Section id="changes" number={16} title="Changes to this page and the site">
            <p style={{ margin: 0 }}>
              We may update this page, change or remove listings, or change or stop any part of the site at any time without notice. The date below shows when this page was last updated.
            </p>
          </Section>

          <Section id="governing-law" number={17} title="Governing law and severability">
            <p style={{ margin: 0 }}>
              These disclosures are governed by the laws of {SITE_STATE}. If any part of them is found unenforceable, the rest stays in effect.
            </p>
          </Section>

          <Section id="questions" number={18} title="Questions or corrections">
            <p style={{ margin: 0 }}>
              To report a wrong listing, use the{' '}
              <Link href={communityFormPath('report')} style={linkStyle}>Report a problem</Link>
              {' '}or{' '}
              <Link href={communityFormPath('suggest')} style={linkStyle}>Suggest a resource</Link>
              {' '}button. For other questions, contact:{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} style={linkStyle}>{CONTACT_EMAIL}</a>.
            </p>
          </Section>

          <p style={{ fontSize: '.9rem', color: '#5C5650', margin: '4px 0 0' }}>
            Last updated: <time dateTime="2026-10">October 2026</time>
          </p>
        </div>
      </div>
    </div>
  );
}
