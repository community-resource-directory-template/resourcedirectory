import { Resend } from 'resend';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export function getNotifyEmail(): string {
  return process.env.NOTIFY_EMAIL?.trim() ?? '';
}

export function getFromEmail(): string {
  return process.env.FROM_EMAIL?.trim() ?? '';
}

export function getResendApiKey(): string | undefined {
  const key = process.env.RESEND_API_KEY?.trim();
  return key || undefined;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function asString(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim();
}

export function asOptionalString(value: unknown): string | null {
  const s = asString(value);
  return s || null;
}

type EmailRow = { label: string; value: string };

export function buildDetailEmail(params: {
  heading: string;
  intro: string;
  rows: EmailRow[];
  footer?: string;
}): { text: string; html: string } {
  const textLines = [
    params.heading,
    '',
    params.intro,
    '',
    ...params.rows.map(r => `${r.label}: ${r.value || '(not provided)'}`),
  ];
  if (params.footer) textLines.push('', params.footer);

  let htmlRows = '';
  for (const row of params.rows) {
    const safe = escapeHtml(row.value || '(not provided)');
    htmlRows +=
      `<tr><td style="padding:6px 12px 6px 0;color:#7A7269;vertical-align:top">${escapeHtml(row.label)}</td>` +
      `<td style="padding:6px 0;white-space:pre-wrap">${safe}</td></tr>`;
  }

  const html =
    `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0A2342;line-height:1.5">` +
    `<h2 style="margin:0 0 12px;color:#0A2342">${escapeHtml(params.heading)}</h2>` +
    `<p style="margin:0 0 16px;color:#5C5650">${escapeHtml(params.intro)}</p>` +
    `<table style="border-collapse:collapse;font-size:14px">${htmlRows}</table>` +
    (params.footer
      ? `<p style="margin:20px 0 0;color:#7A7269;font-size:13px">${escapeHtml(params.footer)}</p>`
      : '') +
    `</div>`;

  return { text: textLines.join('\n'), html };
}

export async function sendNotifyEmail(params: {
  subject: string;
  text: string;
  html: string;
  replyTo?: string | null;
  to?: string;
}): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  const apiKey = getResendApiKey();
  const from = getFromEmail();
  const to = (params.to || getNotifyEmail()).trim();
  if (!apiKey || !from || !to) {
    return { ok: false, error: 'Email service is not configured', status: 500 };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    if (error) {
      console.error('Resend send error:', error);
      return { ok: false, error: error.message ?? 'Failed to send notification', status: 502 };
    }

    return { ok: true };
  } catch (err) {
    console.error('Resend send failed:', err);
    return { ok: false, error: 'Failed to send notification', status: 500 };
  }
}

const APPROVAL_SUBJECT = `Your access to ${SITE_NAME} has been approved`;
const LOGIN_URL = `${SITE_URL}/login`;

/** Tells a newly approved person they can sign in. Does not notify the admin inbox. */
export function sendApprovalNotice(to: string) {
  const text = `${APPROVAL_SUBJECT}\n\nLog in: ${LOGIN_URL}`;
  const html =
    `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0A2342;line-height:1.5">` +
    `<p style="margin:0 0 16px">${escapeHtml(APPROVAL_SUBJECT)}</p>` +
    `<p style="margin:0"><a href="${LOGIN_URL}" style="color:#0077A8;font-weight:600">Log in</a></p>` +
    `</div>`;
  return sendNotifyEmail({
    to,
    subject: APPROVAL_SUBJECT,
    text,
    html,
  });
}
