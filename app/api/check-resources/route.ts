import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { checkResources } from '@/lib/resourceCheck/checkResources';
import { buildReportEmail } from '@/lib/resourceCheck/buildReportEmail';
import { getFromEmail, getNotifyEmail, getResendApiKey } from '@/lib/resendNotify';
import { getSupabaseAnonKey, getSupabaseUrl } from '@/lib/supabase/env';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 300;

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value || undefined;
}

function isAuthorized(request: Request): boolean {
  const secret = readEnv('CRON_SECRET');
  if (!secret) return false;

  const url = new URL(request.url);
  const querySecret = url.searchParams.get('secret');
  if (querySecret && querySecret === secret) return true;

  const authHeader = request.headers.get('authorization');
  if (authHeader === `Bearer ${secret}`) return true;

  return false;
}

async function runResourceCheck() {
  const supabaseUrl = getSupabaseUrl();
  const supabaseAnonKey = getSupabaseAnonKey();
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { data, error } = await supabase.from('Resources').select('*');
  if (error) {
    console.error('[check-resources] Supabase fetch failed:', error);
    return NextResponse.json(
      { error: error.message ?? 'Failed to fetch resources' },
      { status: 502 },
    );
  }

  const summary = await checkResources((data ?? []) as Record<string, unknown>[]);
  const report = buildReportEmail(summary);

  const apiKey = getResendApiKey();
  const from = getFromEmail();
  const to = getNotifyEmail();
  if (!apiKey || !from || !to) {
    return NextResponse.json(
      { error: 'Email service is not configured', summary },
      { status: 500 },
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { error: sendError } = await resend.emails.send({
      from,
      to,
      subject: report.subject,
      text: report.text,
      html: report.html,
    });

    if (sendError) {
      console.error('[check-resources] Resend send error:', sendError);
      return NextResponse.json(
        { error: sendError.message ?? 'Failed to send report', summary },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error('[check-resources] Email send failed:', err);
    return NextResponse.json(
      { error: 'Failed to send report', summary },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    totalResources: summary.totalResources,
    flaggedCount: summary.flaggedCount,
    checkedAt: summary.checkedAt,
  });
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return runResourceCheck();
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return runResourceCheck();
}
