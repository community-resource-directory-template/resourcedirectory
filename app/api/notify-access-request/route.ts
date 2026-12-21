import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { escapeHtml, getFromEmail, getNotifyEmail, getResendApiKey } from '@/lib/resendNotify';
import { SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const SUBJECT = `New Access Request - ${SITE_NAME}`;

function asString(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim();
}

export async function POST(request: Request) {
  let payload: { name?: unknown; email?: unknown; organizationName?: unknown };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const name = asString(payload.name);
  const email = asString(payload.email);
  const organizationName = asString(payload.organizationName);

  if (!name || !email || !organizationName) {
    return NextResponse.json(
      { error: 'name, email, and organizationName are required' },
      { status: 400 },
    );
  }

  const apiKey = getResendApiKey();
  const from = getFromEmail();
  const to = getNotifyEmail();
  if (!apiKey || !from || !to) {
    return NextResponse.json(
      { error: 'Email service is not configured' },
      { status: 500 },
    );
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeOrg = escapeHtml(organizationName);

  const text =
    `New access request — ${SITE_NAME}\n\n` +
    `Name: ${name}\n` +
    `Email: ${email}\n` +
    `Organization: ${organizationName}\n\n` +
    `Review and approve in the Supabase user_profiles table.`;

  const html =
    `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0A2342;line-height:1.5">` +
    `<h2 style="margin:0 0 12px;color:#0A2342">New access request</h2>` +
    `<p style="margin:0 0 16px;color:#5C5650">Someone just submitted the ${escapeHtml(SITE_NAME)} access request form.</p>` +
    `<table style="border-collapse:collapse;font-size:14px">` +
    `<tr><td style="padding:4px 12px 4px 0;color:#7A7269">Name</td><td style="padding:4px 0"><strong>${safeName}</strong></td></tr>` +
    `<tr><td style="padding:4px 12px 4px 0;color:#7A7269">Email</td><td style="padding:4px 0"><a href="mailto:${safeEmail}" style="color:#0077A8">${safeEmail}</a></td></tr>` +
    `<tr><td style="padding:4px 12px 4px 0;color:#7A7269">Organization</td><td style="padding:4px 0"><strong>${safeOrg}</strong></td></tr>` +
    `</table>` +
    `<p style="margin:20px 0 0;color:#7A7269;font-size:13px">Review and approve in the Supabase <code>user_profiles</code> table.</p>` +
    `</div>`;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: SUBJECT,
      text,
      html,
    });

    if (error) {
      console.error('Resend send error:', error);
      return NextResponse.json(
        { error: error.message ?? 'Failed to send notification' },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Notify access request failed:', err);
    return NextResponse.json(
      { error: 'Failed to send notification' },
      { status: 500 },
    );
  }
}
