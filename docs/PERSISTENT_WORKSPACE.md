# Persistent personal workspace

SubscriptIQ stores personal subscription records in Supabase PostgreSQL. The authenticated user's UUID is the owner of each row. The browser receives only the user's own rows through the authenticated Supabase server client and Row Level Security.

## Apply the migration

Apply `supabase/migrations/202612120001_create_personal_subscriptions.sql` to the Supabase project using the Supabase SQL Editor or the project's migration workflow. Do not paste credentials into source files.

## Data behavior

- New records are written through authenticated Next.js Server Actions.
- Update and delete operations include the authenticated user ID as a filter; PostgreSQL RLS independently enforces ownership.
- The database is authoritative. The dashboard no longer writes subscription data to browser local storage.
- A one-time import action can transfer valid records from the legacy `subscriptiq.dashboard.v1` browser key. Seeded demo rows (whose IDs begin with `demo-`) are excluded from import. The key is removed only after the database confirms the import succeeded; failed imports leave the original copy intact.
- Sample/demo records are not silently inserted into a real account.
- Export downloads the records currently loaded for the signed-in account.
- Currency is currently fixed to INR in the MVP. Multi-currency support requires an explicit conversion and reporting policy.

## Required environment

The existing server/browser Supabase setup expects:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

Only the publishable key belongs in browser-visible configuration. Never expose service-role keys.

## Verification still required

After applying the migration, test two separate user accounts and confirm that each can only read, create, update, and delete its own records. Also verify migration application, signup/confirmation, production deployment, and the browser's export behavior.
