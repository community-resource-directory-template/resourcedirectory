-- Example data for a new Community Resource Directory project.
-- Run supabase/schema.sql first, then paste this file into the SQL editor.
-- Names, addresses, and 555 phone numbers are fictional placeholders.

insert into public.organizations (name)
values ('Example Partner Organization')
on conflict (name) do nothing;

insert into public."Resources" (
  name,
  category,
  address,
  phone,
  description,
  hours,
  "Website_URL",
  latitude,
  longitude,
  zip_code,
  last_verified,
  coords_verified,
  badge,
  tags
)
values
  (
    'Example Food Pantry',
    'Food Banks & Pantries',
    '100 Example Street, Example City',
    '555-555-0101',
    'Fictional pantry used to demo directory listings. Replace this row with a real local resource.',
    'Mon–Fri 9:00 AM–3:00 PM',
    'https://example.org/food-pantry',
    40.0001,
    -83.0001,
    '00001',
    current_date,
    true,
    'free',
    'food pantry groceries example'
  ),
  (
    'Example Community Clinic',
    'Health Clinics',
    '200 Sample Avenue, Example City',
    '555-555-0102',
    'Fictional clinic used to demo directory listings. Replace this row with a real local resource.',
    'Mon–Thu 8:00 AM–5:00 PM',
    'https://example.org/community-clinic',
    40.0102,
    -83.0102,
    '00002',
    current_date,
    true,
    'low',
    'clinic health medical example'
  ),
  (
    'Example Overnight Shelter',
    'Shelters & Housing',
    '300 Placeholder Road, Example City',
    '555-555-0103',
    'Fictional shelter used to demo directory listings. Replace this row with a real local resource.',
    'Open 24 hours',
    'https://example.org/overnight-shelter',
    40.0203,
    -83.0203,
    '00003',
    current_date,
    true,
    'free',
    'shelter housing overnight example'
  );
