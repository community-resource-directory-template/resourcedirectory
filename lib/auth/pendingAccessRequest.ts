export type PendingAccessRequest = {
  id: string;
  name: string;
  email: string;
  created_at: string | null;
  role: string | null;
  organization_id: string | null;
  organization_name: string | null;
};
