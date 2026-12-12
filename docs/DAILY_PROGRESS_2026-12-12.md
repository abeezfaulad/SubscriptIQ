# SubscriptIQ security and reliability handoff — 12 December 2026

## Repository and deployment
- Repository: `abeezfaulad/SubscriptIQ`.
- Feature branch: `feat/full-stack-subscription-workspace`; PR #1 remains open and draft.
- Latest application/dependency code commit: `eeae094470e3a3c27cfcdf4ca712388668edfbe7` (`chore(deps): patch audited dependencies`); subsequent commits only updated documentation and CI configuration.
- Vercel Preview for the application/dependency commit is READY. A later documentation-only deployment is building. Preview alias: `https://subscriptiq-git-feat-full-stack-subscri-f6ab93-abeezfaulad-5356.vercel.app`.
- Latest GitHub Actions verification run: #36, run ID `48931838282`, completed successfully.
- Production remains on `main`; no production promotion or merge was performed.
- Preview protection is enabled through Vercel SSO. Automated page fetch received a Vercel security checkpoint, so browser-level visual or authenticated E2E verification is not claimed.

## Supabase changes applied
The connected Supabase project is active and healthy. Three migrations are applied and present in remote migration history:

1. `202612120000_harden_existing_workspace_rls`
   - Corrected workspace membership predicates for entitlements, plans, reminders, subscriptions, and workspace reads.
   - Added indexes for identified foreign keys.
   - Removed `anon` table and sequence grants and public-schema usage.
   - Removed `TRUNCATE`, `REFERENCES`, and `TRIGGER` privileges from `authenticated`.
2. `202612120001_create_personal_subscriptions`
   - Created a separate `public.personal_subscriptions` table, avoiding collision with the existing workspace-oriented `public.subscriptions` table.
   - Enabled RLS and created owner-only SELECT / INSERT / UPDATE / DELETE policies.
   - Revoked direct execution of its timestamp trigger function from PUBLIC, anon, and authenticated.
3. `202612120002_restrict_public_default_privileges`
   - Restricted default grants for future public objects created by the postgres migration role.
   - Removed broad table grants from anon and non-DML privileges from authenticated on the personal table.

Verification:
- All eight public tables have RLS enabled.
- The personal table has four owner-scoped policies; UPDATE has both USING and WITH CHECK.
- anon has no SELECT or INSERT privilege on the personal table.
- authenticated retains row-level DML but no TRUNCATE, TRIGGER, or REFERENCES privilege on the personal table.
- Database-level two-account RLS simulations passed for personal and workspace data. Temporary fixtures were inserted inside transactions and rolled back: each simulated account saw only its own personal row and workspace records; cross-account UPDATE and DELETE attempts affected zero rows; an ownership-transfer UPDATE was rejected by WITH CHECK; an authenticated owner could insert their own record. A final privilege audit confirmed all eight public tables have RLS enabled, anon has no SELECT/INSERT privileges, and authenticated has no TRUNCATE/TRIGGER/REFERENCES privileges.
- The existing workspace subscription table remains intact and retains its workspace-specific schema.
- No existing user rows were inserted, updated, or deleted by the migrations.
- Default-privilege changes apply to objects created by the postgres migration role. Supabase's separate supabase_admin default ACLs were not modified because the migration role lacks permission to alter another role's defaults.

## Remaining Supabase items
- Security Advisor still reports leaked-password protection disabled. Enable this in Supabase Auth settings; the connected actions do not expose an Auth configuration update.
- Complete real browser sign-in/session isolation and authenticated CRUD journeys; SQL RLS simulations are not a substitute for live session tests.
- Confirm workspace membership bootstrap/role-management behavior against product requirements.
- Confirm backup/PITR policy and retention against the selected plan.
- Seven unused-index notices remain on mostly empty tables; reassess after real query traffic. One Auth security warning remains; no critical security finding was returned.

## Vercel changes and findings
- Vercel project `subscriptiq` has SSO protection enabled for Preview deployments and the firewall enabled.
- Branch-scoped Preview variables for Supabase URL, publishable key, and site URL are present and encrypted; no values are included here.
- Bot protection was changed from log-only to challenge and verified in the active firewall configuration.
- Latest 30-minute Preview runtime-log query returned no errors. Older deployments retain historical missing-config errors and a dashboard prerender `Date.now()` warning; these did not recur in the recent window.
- SQLi/XSS/RCE CRS actions remain log-only because Vercel returned HTTP 402: the OWASP Core Ruleset must be enabled by the team plan.
- The latest Preview build completed with Next.js 16.5.1 and is READY. Automated fetch still receives a Vercel security checkpoint; do not disable SSO simply to permit automated screenshots.
- Vercel build logs show an install-script approval warning for `unrs-resolver@1.12.2`; the install script was not approved by Vercel's package-script policy, but the production build completed successfully. Do not weaken that policy without reviewing the dependency's install script.

## Application and dependency changes
- Personal dashboard reads and Server Actions use `personal_subscriptions`.
- Security headers include HSTS, nosniff, frame denial, strict referrer policy, restricted permissions, CSP frame/base/object directives, and COOP.
- Dashboard CRUD uses an authenticated server-side Supabase client, verified user identity, input validation, and row-level ownership checks.
- Updated `next` and `eslint-config-next` to 16.5.1, `cross-spawn` to 7.1.2, and nested `minimatch` to 11.0.12.
- GitHub Actions #36 passed: npm install, Next route type generation, TypeScript, ESLint, production build, and dependency audit.
- The audit output explicitly reported `found 0 vulnerabilities`.
- The workflow committed the regenerated `web/package.json` and `web/package-lock.json` to the feature branch. No `--force` dependency upgrade was used.

## Release gate
- [x] Remove audited critical/moderate dependency findings; `npm audit` reports 0 vulnerabilities.
- [x] Pass route type generation, TypeScript, ESLint, production build, and dependency audit.
- [x] Apply and verify Supabase RLS/grant migrations.
- [x] Pass database-level two-account RLS simulations with rolled-back fixtures.
- [x] Deploy the latest feature branch to a READY Vercel Preview.
- [ ] Enable leaked-password protection in Supabase Auth.
- [ ] Complete authenticated browser testing, real two-account sign-in/session isolation, and CRUD journeys.
- [ ] Resolve Vercel OWASP Core Ruleset plan requirement or explicitly accept the current log-only CRS coverage.
- [ ] Obtain human review and explicit release approval.
- [ ] Do not merge or promote until all remaining release gates are satisfied.
