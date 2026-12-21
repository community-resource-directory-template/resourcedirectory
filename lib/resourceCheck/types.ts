export type IssueType =
  | 'website_down'
  | 'phone_not_on_website'
  | 'malformed_phone'
  | 'missing_contact_info'
  | 'duplicate';

export type ResourceRecord = {
  id: string | number;
  name: string;
  address: string | null;
  phone: string | null;
  websiteUrl: string | null;
};

export type FlaggedResource = ResourceRecord & {
  issue: IssueType;
  detail: string;
};

export const ISSUE_LABELS: Record<IssueType, string> = {
  website_down: 'Website down or unreachable',
  phone_not_on_website: 'Phone may be outdated',
  malformed_phone: 'Malformed phone number',
  missing_contact_info: 'Missing phone and address',
  duplicate: 'Duplicate entry',
};
