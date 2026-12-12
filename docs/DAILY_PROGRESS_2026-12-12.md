# SubscriptIQ security and reliability handoff — 12 December 2026

## Repository and deployment
- Repository: `abeezfaulad/SubscriptIQ`.
- Feature branch: `feat/full-stack-subscription-workspace`; PR #1 remains open and draft.
- The latest branch contains the mobile dashboard redesign and the security changes described below.
- Vercel Preview deployment for commit `17aab668d9226d0bac4a88d460997cd521c33e82` was READY. Newer source commits will trigger a fresh Preview and must be checked before use.
- Production remains on `main`; no production promotion was performed.
- Preview protection is enabled through Vercel SSO. Automated page fetch received a Vercel security checkpoint, so no browser-level visual or authenticated E2E verification is claimed.

## Supabase changes applied
The connected Supabase project is active and healthy. The following additive/security migrations were applied and verified in migration history:

1. `202612120000_harden_existing_workspace_rls`
   - Corrected workspace membership predicates for entitlements, plans, reminders, subscriptions, and workspace reads.
   - Added covering indexes for the identified foreign keys.
   - Removed `anon` table and sequence grants and public-schema usage.
   - Removed `TRUNCATE`, `REFERENCES`, and `TRIGGER` privileges from `authenticated`.
2. `202612120001_create_personal_subscriptions`
   - Created a separate `public.personal_subscriptions` table, avoiding collision with the existing workspace-oriented `public.subscriptions` table.
   - Enabled RLS and created owner-only SELECT / INSERT / UPDATE / DELETE policies.
   - Revoked direct execution of its timestamp trigger function from PUBLIC, anon, and authenticated.
3. `202612120002_restrict_public_default_privileges`
   - Restricted default grants for future public objects created by the postgres migration role.
   - Removed broad table grants from anon and non-DML privileges from authenticated on the new personal table.

Verification after application:
- All eight public tables have RLS enabled.
- The personal table has four owner-scoped policies; UPDATE has both USING and WITH CHECK.
- anon has no SELECT or INSERT privilege on the personal table.
- authenticated retains row-level DML but no TRUNCATE, TRIGGER, or REFERENCES privilege on the personal table.
- The old workspace subscription table remains intact and retains its workspace-specific schema.
- No data rows were inserted, updated, or deleted by these migrations.
- The default-privilege migration was scoped to the postgres migration role. Supabase's separate supabase_admin default ACLs were not modified because the migration role lacks permission to alter another role's defaults.

## Remaining Supabase items
- Supabase Security Advisor still reports leaked-password protection disabled. This setting must be enabled in Supabase Auth settings; the available connected actions do not expose an Auth config update.
- Database-level two-account RLS simulations passed for personal and workspace tables. Temporary fixture rows were inserted inside a transaction and rolled back: each simulated user saw only their own personal row and workspace records; cross-account UPDATE attempts affected zero rows. These are policy-level SQL tests, not full browser/session E2E tests.
- Confirm workspace membership bootstrap/role-management behavior with product requirements.
- Confirm database backup/PITR policy and retention against the chosen plan.
- Security advisor currently reports no critical findings; one warning remains for leaked-password protection. Several unused-index notices are expected on empty tables and should be reassessed after real query traffic.

## Vercel changes and findings
- Vercel project `subscriptiq` has SSO protection enabled for preview deployments and firewall enabled.
- Branch-scoped Preview variables for Supabase URL, publishable key, and site URL are present and encrypted; no values are included here.
- Prior runtime logs recorded 11 missing-Supabase-config errors across 4 users on older deployments. Branch-scoped Preview variables were present on the later deployments. The latest 30-minute Preview runtime-log query returned no errors; older deployment history still contains a separate dashboard prerender Date.now() warning, which has not recurred in the recent window.
- Bot protection was changed from log-only to challenge and verified in the active firewall config.
- SQLi/XSS/RCE CRS rules could not be changed because Vercel returned HTTP 402: OWASP Core Ruleset must be enabled on the team's plan.
- The latest automated page fetch returned a Vercel Security Checkpoint, not the app. Do not disable SSO to make testing easier.

## Application changes
- Personal dashboard reads and Server Actions now use `personal_subscriptions`.
- Security headers include HSTS, nosniff, frame denial, strict referrer policy, restricted permissions, CSP frame/base/object directives, and COOP.
- Dashboard CRUD continues to use authenticated server-side Supabase client, verified user identity, and row-level ownership checks.

## CI blocker
The latest verified Actions run on commit `17aab668d9226d0bac4a88d460997cd521c33e82` passed:
- `npm ci`
- Next route type generation
- TypeScript
- ESLint
- Production build

It failed `npm audit --audit-level=moderate` with 9 findings (8 moderate, 1 critical):
- Critical `cross-spawn` command/argument injection advisories.
- Moderate `minimatch` advisories in the TypeScript-ESLint chain.
- Moderate Next.js advisories; audit recommends upgrading Next.js and matching `eslint-config-next` from 16.4.3 to 16.5.1.

Do not use `npm audit fix --force`. Update compatible transitive dependencies, upgrade Next.js and eslint-config-next together, regenerate `web/package-lock.json`, then rerun the complete CI pipeline. The environment used for this audit could not access npm/GitHub from a local shell, so the lockfile upgrade has not been attempted.

## Release gate
- [ ] Resolve all dependency advisories and pass npm audit.
- [ ] Run latest CI on the final branch head.
- [ ] Verify the newest Vercel Preview deployment is READY and inspect logs (the latest branch-only deployment was still BUILDING at the last check; the prior app-code deployment was READY).
- [ ] Complete authenticated browser testing and real two-account sign-in/session isolation (database-level RLS simulations already pass).
- [ ] Enable leaked-password protection in Supabase Auth.
- [ ] Resolve Vercel OWASP Core Ruleset plan requirement or explicitly accept current logging coverage.
- [ ] Obtain human review and explicit release approval.
- [ ] Do not merge or promote until the above gates are satisfied.
