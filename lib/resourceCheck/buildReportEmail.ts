import { ISSUE_LABELS, type FlaggedResource, type IssueType } from '@/lib/resourceCheck/types';
import type { ResourceCheckSummary } from '@/lib/resourceCheck/checkResources';
import { SITE_NAME } from '@/lib/site';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatResourceLine(flag: FlaggedResource): string {
  const parts = [`${flag.name} (id: ${flag.id})`];
  if (flag.phone) parts.push(`phone: ${flag.phone}`);
  if (flag.address) parts.push(`address: ${flag.address}`);
  if (flag.websiteUrl) parts.push(`website: ${flag.websiteUrl}`);
  parts.push(`note: ${flag.detail}`);
  return parts.join(' · ');
}

const ISSUE_ORDER: IssueType[] = [
  'website_down',
  'phone_not_on_website',
  'malformed_phone',
  'missing_contact_info',
  'duplicate',
];

export function buildReportEmail(summary: ResourceCheckSummary): { subject: string; text: string; html: string } {
  const subject = `${SITE_NAME} - Resource Check Report`;
  const checkedAt = new Date(summary.checkedAt).toLocaleString('en-US', {
    timeZone: 'America/New_York',
    dateStyle: 'full',
    timeStyle: 'short',
  });

  const grouped = new Map<IssueType, FlaggedResource[]>();
  for (const issue of ISSUE_ORDER) grouped.set(issue, []);
  for (const flag of summary.flags) {
    grouped.get(flag.issue)?.push(flag);
  }

  const textSections: string[] = [
    `${SITE_NAME} — Resource Check Report`,
    '',
    `Checked at: ${checkedAt} (ET)`,
    `Total resources scanned: ${summary.totalResources}`,
    `Flagged issues: ${summary.flaggedCount}`,
    '',
  ];

  if (summary.flaggedCount === 0) {
    textSections.push('No issues were flagged. All resources passed the automated checks.');
  } else {
    for (const issue of ISSUE_ORDER) {
      const items = grouped.get(issue) ?? [];
      if (items.length === 0) continue;
      textSections.push(`${ISSUE_LABELS[issue]} (${items.length})`, '');
      for (const flag of items) {
        textSections.push(`- ${formatResourceLine(flag)}`);
      }
      textSections.push('');
    }
  }

  const htmlSections: string[] = [
    `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0A2342;line-height:1.5">`,
    `<h2 style="margin:0 0 12px;color:#0A2342">Resource Check Report</h2>`,
    `<p style="margin:0 0 8px;color:#5C5650">Checked at <strong>${escapeHtml(checkedAt)} ET</strong></p>`,
    `<p style="margin:0 0 16px;color:#5C5650">` +
      `<strong>${summary.totalResources}</strong> resources scanned · ` +
      `<strong>${summary.flaggedCount}</strong> flagged issue(s)</p>`,
  ];

  if (summary.flaggedCount === 0) {
    htmlSections.push(
      `<p style="margin:0;padding:14px 16px;background:#E8F5E9;border-radius:8px;color:#2E7D32">` +
        `No issues were flagged. All resources passed the automated checks.` +
      `</p>`,
    );
  } else {
    for (const issue of ISSUE_ORDER) {
      const items = grouped.get(issue) ?? [];
      if (items.length === 0) continue;

      htmlSections.push(
        `<h3 style="margin:24px 0 10px;color:#0A2342;font-size:16px">${escapeHtml(ISSUE_LABELS[issue])} (${items.length})</h3>`,
        `<ul style="margin:0;padding-left:18px;color:#3C3833">`,
      );
      for (const flag of items) {
        htmlSections.push(
          `<li style="margin:0 0 10px">` +
            `<strong>${escapeHtml(flag.name)}</strong> ` +
            `<span style="color:#7A7269">(id: ${escapeHtml(String(flag.id))})</span><br>` +
            `${flag.phone ? `<span style="color:#5C5650">Phone: ${escapeHtml(flag.phone)}<br></span>` : ''}` +
            `${flag.address ? `<span style="color:#5C5650">Address: ${escapeHtml(flag.address)}<br></span>` : ''}` +
            `${flag.websiteUrl ? `<span style="color:#5C5650">Website: ${escapeHtml(flag.websiteUrl)}<br></span>` : ''}` +
            `<span style="color:#7A7269;font-size:13px">${escapeHtml(flag.detail)}</span>` +
          `</li>`,
        );
      }
      htmlSections.push(`</ul>`);
    }
  }

  htmlSections.push(`</div>`);

  return {
    subject,
    text: textSections.join('\n').trim(),
    html: htmlSections.join(''),
  };
}
