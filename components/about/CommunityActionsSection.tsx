'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AlertTriangle, PlusCircle } from 'lucide-react';
import { SlideUpModal } from '@/components/about/SlideUpModal';
import {
  fieldInput,
  fieldLabel,
  fieldTextarea,
  submitButton,
} from '@/components/about/formStyles';
import { useTranslation } from '@/lib/LanguageContext';
import {
  getDirectoryCategoryOptions,
  getIssueTypeOptions,
  issueTypeDbLabel,
  type IssueTypeValue,
} from '@/lib/translations';
import { getSupabase } from '@/lib/supabaseClient';
import { communityFormFromSearch } from '@/lib/navTabRoutes';

function SuccessState({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();

  return (
    <div style={{ textAlign: 'center', padding: '12px 0 8px' }}>
      <p
        role="status"
        style={{
          fontSize: '1rem',
          color: '#2E7D32',
          background: '#E8F5E9',
          border: '1px solid #C8E6C9',
          borderRadius: 10,
          padding: '16px 18px',
          margin: '0 0 18px',
          lineHeight: 1.5,
        }}
      >
        {t.formSuccess}
      </p>
      <button
        type="button"
        onClick={onClose}
        style={{
          ...submitButton,
          maxWidth: 200,
          margin: '0 auto',
        }}
      >
        {t.formDone}
      </button>
    </div>
  );
}

function ActionCard({
  title,
  description,
  icon,
  accentBg,
  accentColor,
  onClick,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  accentBg: string;
  accentColor: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 10,
        textAlign: 'left',
        padding: '18px 16px',
        borderRadius: 12,
        border: '1.5px solid #E2DED7',
        background: '#fff',
        boxShadow: '0 4px 20px rgba(10,35,66,.06)',
        cursor: 'pointer',
        fontFamily: 'inherit',
        transition: 'border-color .15s, box-shadow .15s',
        width: '100%',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = '#0077A8';
        e.currentTarget.style.boxShadow = '0 6px 24px rgba(10,35,66,.1)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#E2DED7';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(10,35,66,.06)';
      }}
    >
      <span
        aria-hidden
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: accentBg,
          color: accentColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
      </span>
      <span
        className="crd-display"
        style={{ color: '#0A2342', fontSize: '1rem', lineHeight: 1.25 }}
      >
        {title}
      </span>
      <span style={{ fontSize: '.82rem', color: '#5C5650', lineHeight: 1.45, margin: 0 }}>
        {description}
      </span>
    </button>
  );
}

function ReportIssueForm({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const [resourceName, setResourceName] = useState('');
  const [issueType, setIssueType] = useState<IssueTypeValue | ''>('');
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const issueOptions = getIssueTypeOptions(t);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = resourceName.trim();
    const trimmedDetails = details.trim();
    if (!trimmedName) {
      setError(t.formIssueNameRequired);
      return;
    }
    if (!issueType) {
      setError(t.formIssueTypeRequired);
      return;
    }
    if (!trimmedDetails) {
      setError(t.formWhatsWrongRequired);
      return;
    }

    setLoading(true);
    const issueLabel = issueTypeDbLabel(issueType);
    const reporterEmail = email.trim() || null;

    const supabase = getSupabase();
    const { error: insertError } = await supabase.from('resource_reports').insert({
      resource_name: trimmedName,
      issue_type: issueLabel,
      details: trimmedDetails,
      reporter_email: reporterEmail,
    });

    if (insertError) {
      setLoading(false);
      setError(insertError.message);
      return;
    }

    try {
      const notifyRes = await fetch('/api/notify-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resourceName: trimmedName,
          issueType: issueLabel,
          details: trimmedDetails,
          email: reporterEmail,
        }),
      });
      if (!notifyRes.ok) {
        const body = (await notifyRes.json().catch(() => ({}))) as { error?: string };
        console.error('Notify report failed:', body.error ?? notifyRes.status);
      }
    } catch (notifyErr) {
      console.error('Notify report failed:', notifyErr);
    }

    setLoading(false);
    setSuccess(true);
  };

  if (success) return <SuccessState onClose={onClose} />;

  return (
    <form onSubmit={handleSubmit}>
      <p
        style={{
          fontSize: '.78rem',
          color: '#7A7269',
          lineHeight: 1.45,
          margin: '0 0 14px',
          background: '#F7F4EF',
          border: '1px solid #E2DED7',
          borderRadius: 8,
          padding: '8px 10px',
        }}
      >
        {t.formNoPatientInfo}
      </p>
      {error && (
        <p
          role="alert"
          style={{
            background: '#FFEBEE',
            border: '1px solid #FFCDD2',
            borderRadius: 8,
            padding: '10px 12px',
            fontSize: '.82rem',
            color: '#C62828',
            marginBottom: 14,
          }}
        >
          {error}
        </p>
      )}

      <label style={fieldLabel} htmlFor="report-resource-name">
        {t.formResourceName}
      </label>
      <input
        id="report-resource-name"
        type="text"
        required
        value={resourceName}
        onChange={e => setResourceName(e.target.value)}
        className="crd-about-field"
        style={fieldInput}
        placeholder={t.formReportNamePlaceholder}
      />

      <label style={fieldLabel} htmlFor="report-issue-type">
        {t.formIssueType}
      </label>
      <select
        id="report-issue-type"
        required
        value={issueType}
        onChange={e => setIssueType(e.target.value as IssueTypeValue)}
        className="crd-about-field"
        style={{ ...fieldInput, cursor: 'pointer' }}
      >
        <option value="">{t.formIssueSelect}</option>
        {issueOptions.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <label style={fieldLabel} htmlFor="report-details">
        {t.formWhatsWrong}
      </label>
      <textarea
        id="report-details"
        required
        value={details}
        onChange={e => setDetails(e.target.value)}
        className="crd-about-field"
        style={fieldTextarea}
        placeholder={t.formWhatsWrongPlaceholder}
      />

      <label style={fieldLabel} htmlFor="report-email">
        {t.formYourEmail}{' '}
        <span style={{ fontWeight: 400, textTransform: 'none' }}>{t.formOptional}</span>
      </label>
      <input
        id="report-email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="crd-about-field"
        style={fieldInput}
        placeholder="you@example.com"
      />

      <button type="submit" disabled={loading} style={submitButton}>
        {loading ? t.formSubmitting : t.formSubmitReport}
      </button>
    </form>
  );
}

function SuggestResourceForm({ onClose }: { onClose: () => void }) {
  const { t, locale } = useTranslation();
  const [resourceName, setResourceName] = useState('');
  const [category, setCategory] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const categoryOptions = getDirectoryCategoryOptions(locale);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = resourceName.trim();
    if (!trimmedName) {
      setError(t.formResourceNameRequired);
      return;
    }
    if (!category) {
      setError(t.formCategoryRequired);
      return;
    }

    setLoading(true);
    const reporterEmail = email.trim() || null;
    const payload = {
      resource_name: trimmedName,
      category,
      address: address.trim() || null,
      phone: phone.trim() || null,
      website: website.trim() || null,
      description: description.trim() || null,
      reporter_email: reporterEmail,
    };

    const supabase = getSupabase();
    const { error: insertError } = await supabase.from('resource_suggestions').insert(payload);

    if (insertError) {
      setLoading(false);
      setError(insertError.message);
      return;
    }

    try {
      const notifyRes = await fetch('/api/notify-suggestion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resourceName: trimmedName,
          category,
          address: payload.address,
          phone: payload.phone,
          website: payload.website,
          description: payload.description,
          email: reporterEmail,
        }),
      });
      if (!notifyRes.ok) {
        const body = (await notifyRes.json().catch(() => ({}))) as { error?: string };
        console.error('Notify suggestion failed:', body.error ?? notifyRes.status);
      }
    } catch (notifyErr) {
      console.error('Notify suggestion failed:', notifyErr);
    }

    setLoading(false);
    setSuccess(true);
  };

  if (success) return <SuccessState onClose={onClose} />;

  return (
    <form onSubmit={handleSubmit}>
      <p
        style={{
          fontSize: '.78rem',
          color: '#7A7269',
          lineHeight: 1.45,
          margin: '0 0 14px',
          background: '#F7F4EF',
          border: '1px solid #E2DED7',
          borderRadius: 8,
          padding: '8px 10px',
        }}
      >
        {t.formNoPatientInfo}
      </p>
      {error && (
        <p
          role="alert"
          style={{
            background: '#FFEBEE',
            border: '1px solid #FFCDD2',
            borderRadius: 8,
            padding: '10px 12px',
            fontSize: '.82rem',
            color: '#C62828',
            marginBottom: 14,
          }}
        >
          {error}
        </p>
      )}

      <label style={fieldLabel} htmlFor="suggest-name">
        {t.formResourceName} <span style={{ color: '#C62828' }}>*</span>
      </label>
      <input
        id="suggest-name"
        type="text"
        required
        value={resourceName}
        onChange={e => setResourceName(e.target.value)}
        className="crd-about-field"
        style={fieldInput}
      />

      <label style={fieldLabel} htmlFor="suggest-category">
        {t.formCategoryLabel} <span style={{ color: '#C62828' }}>*</span>
      </label>
      <select
        id="suggest-category"
        required
        value={category}
        onChange={e => setCategory(e.target.value)}
        className="crd-about-field"
        style={{ ...fieldInput, cursor: 'pointer' }}
      >
        <option value="">{t.formSelectCategory}</option>
        {categoryOptions.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <label style={fieldLabel} htmlFor="suggest-address">
        {t.formAddress}
      </label>
      <input
        id="suggest-address"
        type="text"
        value={address}
        onChange={e => setAddress(e.target.value)}
        className="crd-about-field"
        style={fieldInput}
      />

      <label style={fieldLabel} htmlFor="suggest-phone">
        {t.formPhone}
      </label>
      <input
        id="suggest-phone"
        type="tel"
        value={phone}
        onChange={e => setPhone(e.target.value)}
        className="crd-about-field"
        style={fieldInput}
      />

      <label style={fieldLabel} htmlFor="suggest-website">
        {t.formWebsite}
      </label>
      <input
        id="suggest-website"
        type="url"
        value={website}
        onChange={e => setWebsite(e.target.value)}
        className="crd-about-field"
        style={fieldInput}
        placeholder="https://"
      />

      <label style={fieldLabel} htmlFor="suggest-description">
        {t.formDescription}
      </label>
      <textarea
        id="suggest-description"
        value={description}
        onChange={e => setDescription(e.target.value)}
        className="crd-about-field"
        style={fieldTextarea}
      />

      <label style={fieldLabel} htmlFor="suggest-email">
        {t.formYourEmail}{' '}
        <span style={{ fontWeight: 400, textTransform: 'none' }}>{t.formOptional}</span>
      </label>
      <input
        id="suggest-email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="crd-about-field"
        style={fieldInput}
      />

      <button type="submit" disabled={loading} style={submitButton}>
        {loading ? t.formSubmitting : t.formSubmitSuggestion}
      </button>
    </form>
  );
}

export function CommunityActionsSection() {
  const { t } = useTranslation();
  const [reportOpen, setReportOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);

  const closeReport = () => {
    setReportOpen(false);
  };
  const closeSuggest = () => {
    setSuggestOpen(false);
  };

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const form = communityFormFromSearch(window.location.search);
      if (form === 'report') setReportOpen(true);
      else if (form === 'suggest') setSuggestOpen(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .crd-community-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        @media (max-width: 520px) {
          .crd-community-actions {
            grid-template-columns: 1fr;
          }
        }
      `}} />

      <div className="crd-community-actions">
        <ActionCard
          title={t.aboutReportIssue}
          description={t.aboutReportIssueDesc}
          icon={<AlertTriangle size={22} strokeWidth={2.2} />}
          accentBg="#FFEBEE"
          accentColor="#C62828"
          onClick={() => setReportOpen(true)}
        />
        <ActionCard
          title={t.aboutSuggestResource}
          description={t.aboutSuggestResourceDesc}
          icon={<PlusCircle size={22} strokeWidth={2.2} />}
          accentBg="#E8F5E9"
          accentColor="#2E7D32"
          onClick={() => setSuggestOpen(true)}
        />
      </div>

      <SlideUpModal
        open={reportOpen}
        title={t.reportModalTitle}
        onClose={closeReport}
      >
        <ReportIssueForm key={reportOpen ? 'open' : 'closed'} onClose={closeReport} />
      </SlideUpModal>

      <SlideUpModal
        open={suggestOpen}
        title={t.suggestModalTitle}
        onClose={closeSuggest}
      >
        <SuggestResourceForm key={suggestOpen ? 'open' : 'closed'} onClose={closeSuggest} />
      </SlideUpModal>
    </>
  );
}
