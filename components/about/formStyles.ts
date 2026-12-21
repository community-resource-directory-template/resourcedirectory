import type { CSSProperties } from 'react';

export const fieldLabel: CSSProperties = {
  display: 'block',
  fontSize: '.72rem',
  fontWeight: 600,
  letterSpacing: '.04em',
  textTransform: 'uppercase',
  color: '#7A7269',
  marginBottom: 6,
};

export const fieldInput: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1.5px solid #E2DED7',
  background: '#fff',
  fontSize: '.9rem',
  fontFamily: 'inherit',
  color: '#2E2B27',
  marginBottom: 14,
};

export const fieldTextarea: CSSProperties = {
  ...fieldInput,
  minHeight: 100,
  resize: 'vertical',
  marginBottom: 14,
};

export const submitButton: CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: 9,
  border: 'none',
  background: '#0A2342',
  color: '#fff',
  fontSize: '.9rem',
  fontWeight: 600,
  fontFamily: 'inherit',
  cursor: 'pointer',
};

export const FORM_FOCUS_CSS = `
  .crd-about-field:focus {
    border-color: #0077A8 !important;
    box-shadow: 0 0 0 4px rgba(0,119,168,.15) !important;
    outline: none;
  }
`;
