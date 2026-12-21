import { ChevronDown } from 'lucide-react';
import { SITE_NAME } from '@/lib/site';

const INDIVIDUALS = [
  '[Contributor Name]',
];

const ORGANIZATIONS = [
  '[Partner Organization]',
];

const THANKS_CSS = `
  .crd-thanks > .crd-thanks-summary {
    list-style: none;
  }
  .crd-thanks > .crd-thanks-summary::-webkit-details-marker {
    display: none;
  }
  .crd-thanks > .crd-thanks-summary::marker {
    content: '';
  }
  .crd-thanks > .crd-thanks-summary:focus {
    outline: none;
  }
  .crd-thanks > .crd-thanks-summary:focus-visible {
    outline: 2px solid #0077A8;
    outline-offset: -3px;
  }
  .crd-thanks-chevron {
    display: flex;
    flex-shrink: 0;
    color: #7A7269;
    transition: transform 0.2s ease;
  }
  .crd-thanks[open] > .crd-thanks-summary .crd-thanks-chevron {
    transform: rotate(180deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .crd-thanks-chevron {
      transition: none;
    }
  }
`;

function NameGroup({
  title,
  names,
}: {
  title: string;
  names: readonly string[];
}) {
  return (
    <div style={{ marginTop: 16 }}>
      <h3
        style={{
          margin: 0,
          fontFamily: 'inherit',
          fontSize: '.72rem',
          fontWeight: 600,
          letterSpacing: '.04em',
          textTransform: 'uppercase',
          color: '#7A7269',
        }}
      >
        {title}
      </h3>
      <ul
        style={{
          margin: '8px 0 0',
          padding: 0,
          listStyle: 'none',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        {names.map(name => (
          <li
            key={name}
            style={{
              fontSize: '.9rem',
              lineHeight: 1.45,
              color: '#3C3833',
              overflowWrap: 'break-word',
            }}
          >
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SpecialThanks() {
  return (
    <div>
      <style>{THANKS_CSS}</style>
      <details
        className="crd-thanks"
        style={{
          background: '#fff',
          border: '1.5px solid #E2DED7',
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(10,35,66,.06)',
          overflow: 'hidden',
          color: '#3C3833',
        }}
      >
        <summary
          className="crd-thanks-summary crd-display"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            minHeight: 48,
            padding: '12px 18px',
            cursor: 'pointer',
            color: '#0A2342',
            fontSize: '1.05rem',
            lineHeight: 1.25,
          }}
        >
          Special Thanks
          <span className="crd-thanks-chevron">
            <ChevronDown aria-hidden size={18} strokeWidth={2.2} />
          </span>
        </summary>
        <div
          style={{
            padding: '14px 18px 18px',
            borderTop: '1px solid #E2DED7',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '.9rem',
              lineHeight: 1.6,
              color: '#3C3833',
              overflowWrap: 'break-word',
            }}
          >
            {SITE_NAME} exists thanks to the guidance, expertise,
            and generosity of the following people and organizations.
          </p>
          <NameGroup title="Individuals" names={INDIVIDUALS} />
          <NameGroup title="Organizations" names={ORGANIZATIONS} />
        </div>
      </details>
    </div>
  );
}
