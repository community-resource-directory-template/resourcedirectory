import { NextResponse } from 'next/server';
import {
  asOptionalString,
  asString,
  buildDetailEmail,
  sendNotifyEmail,
} from '@/lib/resendNotify';
import { SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const SUBJECT = `Resource Issue Report - ${SITE_NAME}`;

export async function POST(request: Request) {
  let payload: {
    resourceName?: unknown;
    issueType?: unknown;
    details?: unknown;
    email?: unknown;
  };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const resourceName = asString(payload.resourceName);
  const issueType = asString(payload.issueType);
  const details = asString(payload.details);
  const email = asOptionalString(payload.email);

  if (!resourceName || !issueType || !details) {
    return NextResponse.json(
      { error: 'resourceName, issueType, and details are required' },
      { status: 400 },
    );
  }

  const { text, html } = buildDetailEmail({
    heading: 'Resource issue report',
    intro: 'Someone submitted a correction for a directory listing.',
    rows: [
      { label: 'Resource', value: resourceName },
      { label: 'Issue type', value: issueType },
      { label: "What's wrong", value: details },
      { label: 'Reporter email', value: email ?? '' },
    ],
    footer: 'Review in the Supabase resource_reports table.',
  });

  const result = await sendNotifyEmail({
    subject: SUBJECT,
    text,
    html,
    replyTo: email,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true });
}
