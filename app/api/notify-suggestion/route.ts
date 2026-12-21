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

const SUBJECT = `New Resource Suggestion - ${SITE_NAME}`;

export async function POST(request: Request) {
  let payload: {
    resourceName?: unknown;
    category?: unknown;
    address?: unknown;
    phone?: unknown;
    website?: unknown;
    description?: unknown;
    email?: unknown;
  };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const resourceName = asString(payload.resourceName);
  const category = asString(payload.category);
  const address = asOptionalString(payload.address);
  const phone = asOptionalString(payload.phone);
  const website = asOptionalString(payload.website);
  const description = asOptionalString(payload.description);
  const email = asOptionalString(payload.email);

  if (!resourceName || !category) {
    return NextResponse.json(
      { error: 'resourceName and category are required' },
      { status: 400 },
    );
  }

  const { text, html } = buildDetailEmail({
    heading: 'New resource suggestion',
    intro: `Someone suggested a new resource for the ${SITE_NAME} directory.`,
    rows: [
      { label: 'Resource name', value: resourceName },
      { label: 'Category', value: category },
      { label: 'Address', value: address ?? '' },
      { label: 'Phone', value: phone ?? '' },
      { label: 'Website', value: website ?? '' },
      { label: 'Description', value: description ?? '' },
      { label: 'Submitter email', value: email ?? '' },
    ],
    footer: 'Review in the Supabase resource_suggestions table.',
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
