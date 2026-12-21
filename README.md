# Community Resource Directory

A free, mobile-first community resource directory template for patients, volunteers, and clinicians.

Built with Next.js, TypeScript, and Supabase. Hosted on Vercel.

## Configure

Replace the bracketed placeholders in `lib/site.ts` before publishing. That file holds the site name, city, county, region, state, domain, public contact email, source credit, local emergency-bar numbers, and team-facing legal names.

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_SUPABASE_URL` — `https://YOUR_PROJECT_ID.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `RESEND_API_KEY`
- `NOTIFY_EMAIL` — inbox for suggestions, reports, access requests, and resource checks
- `FROM_EMAIL` — verified sender, for example `[Site Name] <notifications@example.org>`
- `CRON_SECRET` — protects `/api/check-resources`. On Vercel, set this environment variable so scheduled requests to `/api/check-resources` send `Authorization: Bearer <CRON_SECRET>`.

## Database setup

1. Create a Supabase project and copy the project URL and anon key into `.env.local`.
2. Open the Supabase SQL Editor, paste the contents of `supabase/schema.sql`, and run it. That file creates the `Resources` table (capital R), partner tables, Row Level Security policies, and the admin access-request functions.
3. Paste `supabase/seed.sql` into the SQL Editor and run it. The seed loads three fictional example resources and one example organization so the directory and access-request form have data.
4. In Authentication settings, turn off **Confirm email** while you are setting up, so a new signup can insert its `user_profiles` row.
5. Create the first admin:
   - In Authentication → Users, add a user with email and password.
   - Copy that user's UUID.
   - Run this in the SQL Editor, replacing the placeholders:

```sql
insert into public.user_profiles (id, name, email, approved, role)
values (
  '00000000-0000-0000-0000-000000000000',
  'Site Admin',
  'admin@example.org',
  true,
  'admin'
)
on conflict (id) do update
set
  approved = true,
  role = 'admin',
  name = excluded.name,
  email = excluded.email;
```

After that, sign in at `/login`. Later access requests appear at `/admin/requests`. Approve or deny them there; only an approved admin can run those actions.

Add more organizations in the `organizations` table before inviting partner users. Request access requires at least one organization.

## About

The template is a searchable, offline-capable directory. Listing copy starts from a source document you name in `lib/site.ts`, plus any supplemental community sources you add.

### Features

- Searchable community resources across categories
- Works offline (Progressive Web App)
- Tap-to-call on every resource
- GPS-based distance sorting
- Shareable quick lists for volunteers
- Spanish language toggle
- Authenticated portal for partner organizations
- Automated resource quality checks

## License

Code is licensed under the [MIT License](LICENSE).

Resource data you load is separate from this code. Credit the organization that published your listings when you reuse that data. The template's sample source credit is a placeholder.

## Author

**[Copyright Holder]**
