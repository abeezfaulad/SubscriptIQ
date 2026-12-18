# Persistent personal workspace

SubscriptIQ stores personal subscription records in the dedicated `public.personal_subscriptions` table. The existing `public.subscriptions` table belongs to the separate workspace-oriented data model and must not be reused for personal rows. The authenticated user's UUID owns each personal record. The browser receives only the user's own rows through the authenticated Supabase server client and Row Level Security.

## Migration order

1. Apply `supabase/migrations/202612120000_harden_existing_workspace_rls.sql` to repair the existing workspace RLS predicates and least-privilege grants. It is conditional on the workspace tables existing and does not change or delete user rows.
2. Apply `supabase/migrations/202612120001_create_personal_subscriptions.sql` to create the separate personal table and owner-scoped policies.
3. Apply `supabase/migrations/202612120002_restrict_public_default_privileges.sql` to remove broad default grants for future objects created by the postgres migration role.

The security migration is safe on a fresh project where the workspace tables are absent. Keep migration files in source control and verify the remote migration history after application.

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

After applying the personal-table migration, test two separate user accounts and confirm that each can only read, create, update, and delete its own records. Also verify signup/confirmation, dashboard CRUD, export behavior, and that workspace members can read only their own workspace's records. Do not claim two-account isolation until the tests are actually run.


## Dependency-only security update (18 December 2026)

PR #9 updates npm lockfile resolutions for semver 6.3.1 → 6.3.2 and 7.8.5 → 7.8.6. This change does not alter the database schema and requires no Supabase migration. For an existing connected project, do not reapply the three recorded migrations merely because this dependency update is deployed. For a fresh project, follow the migration order above and verify remote migration history and owner-scoped RLS before enabling user traffic. GitHub Actions run #67 passed the full configured application workflow, including npm audit with zero vulnerabilities.
