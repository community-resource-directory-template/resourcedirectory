/** Directory category labels (17) — matches the main app category chips. */
export const DIRECTORY_CATEGORY_LABELS = [
  'Important Hotlines',
  'Shelters & Housing',
  'Meal Sites',
  'Health Clinics',
  'Mental Health Services',
  'Drug & Alcohol Services',
  'Counseling Services',
  'Medicaid / Medicare',
  'Re-Entry Programs',
  'Utility Assistance',
  'Legal Services',
  'Jobs & Income',
  'Veterans Services',
  'LGBTQ+ Resources',
  'Drop-In Centers',
  'Food Banks & Pantries',
  'Housing Programs',
] as const;

export type DirectoryCategoryLabel = (typeof DIRECTORY_CATEGORY_LABELS)[number];

export const ISSUE_TYPE_OPTIONS = [
  { value: 'wrong_phone', label: 'Wrong phone number' },
  { value: 'wrong_address', label: 'Wrong address' },
  { value: 'permanently_closed', label: 'Permanently closed' },
  { value: 'wrong_hours', label: 'Wrong hours' },
  { value: 'other', label: 'Other' },
] as const;

export type IssueTypeValue = (typeof ISSUE_TYPE_OPTIONS)[number]['value'];

export function issueTypeLabel(value: string): string {
  return ISSUE_TYPE_OPTIONS.find(o => o.value === value)?.label ?? value;
}
