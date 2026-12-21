'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { FORM_FOCUS_CSS } from '@/components/about/formStyles';
import { useTranslation } from '@/lib/LanguageContext';

const MODAL_CSS = `
  ${FORM_FOCUS_CSS}
  @keyframes crd-slide-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes crd-slide-up-in {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }
  @keyframes crd-slide-up-in-center {
    from { transform: translate(-50%, 100%); }
    to { transform: translate(-50%, 0); }
  }
  .crd-slide-backdrop {
    position: fixed;
    inset: 0;
    z-index: 500;
    background: rgba(10, 35, 66, 0.45);
    animation: crd-slide-fade-in 0.28s ease forwards;
  }
  .crd-slide-sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 501;
    max-height: min(92vh, 720px);
    background: #F7F4EF;
    border-radius: 16px 16px 0 0;
    box-shadow: 0 -8px 40px rgba(10, 35, 66, 0.18);
    animation: crd-slide-up-in 0.32s cubic-bezier(0.32, 0.72, 0, 1) forwards;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  @media (min-width: 640px) {
    .crd-slide-sheet {
      left: 50%;
      right: auto;
      width: min(100%, 520px);
      animation-name: crd-slide-up-in-center;
    }
  }
`;

type SlideUpModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function SlideUpModal({ open, title, onClose, children }: SlideUpModalProps) {
  const { t } = useTranslation();
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: MODAL_CSS }} />
      <div
        className="crd-slide-backdrop"
        role="presentation"
        onClick={onClose}
      />
      <div
        className="crd-slide-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="crd-slide-modal-title"
        onClick={e => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '16px 18px 12px',
            borderBottom: '1px solid #E2DED7',
            flexShrink: 0,
          }}
        >
          <h2
            id="crd-slide-modal-title"
            className="crd-display"
            style={{
              margin: 0,
              fontSize: '1.15rem',
              color: '#0A2342',
              lineHeight: 1.25,
            }}
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              border: '1px solid #E2DED7',
              background: '#fff',
              color: '#5C5650',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={18} strokeWidth={2.2} />
          </button>
        </div>
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '18px 18px max(24px, env(safe-area-inset-bottom, 0px))',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {children}
        </div>
      </div>
    </>
  );
}
