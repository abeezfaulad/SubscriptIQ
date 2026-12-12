# Known Limitations and Verification Status

This document prevents the MVP from being described as more complete than it is.

## Known from the inspected application

- The project uses Next.js App Router and TypeScript.
- Supabase browser and server client helper files exist.
- Login, signup, and logout Server Actions exist.
- An email callback route exists and exchanges an authorization code for a session.
- A Next.js 16 proxy and Supabase session-refresh helper were added.
- The dashboard route verifies Supabase claims before rendering the client dashboard.
- A dashboard client component and dashboard stylesheet exist.
- The original dashboard used browser `localStorage` under a versioned key and included demo records; the full-stack feature branch replaces this with account-scoped Supabase reads and writes.
- The feature branch adds a PostgreSQL migration, authenticated Server Actions, and owner-scoped RLS policies. The migration is code only until it is applied to the Supabase project.
- The feature branch adds create, edit, mark-used, remove, search, filter, and JSON export flows against the Supabase data model.
- The dashboard client component receives the authenticated email and server-loaded subscription records from the server page.

## Current release gate (verified 2026-12-12)

- GitHub Actions run [#15](https://github.com/abeezfaulad/SubscriptIQ/actions/runs/48851138491) passes route type generation, TypeScript, ESLint, and production build, but fails `npm audit --audit-level=moderate` with 9 findings (8 moderate, 1 critical).
- Findings include critical Windows command/argument injection advisories in `cross-spawn`, moderate `minimatch` advisories in the TypeScript-ESLint dependency chain, and moderate Next.js advisories affecting the currently pinned 16.4.3 release.
- The Vercel preview for feature commit `e84ec904738f223bb80200c3b49093fd93c94d67` is READY, but that proves only that the deployment build completed. The web reader could not access the preview during the audit and no authenticated route journey was run.
- The separate production deployment still points to `main`; the Supabase-backed feature branch is not production.
- The feature migration has not been applied to a test or production Supabase database. No live RLS isolation or authenticated CRUD tests have been completed in this audit.

## Not established as complete

- Applying the new migration to the actual Supabase project and confirming the table exists.
- End-to-end verification of cross-device synchronization.
- Two-account RLS isolation tests, including attempted cross-user reads, updates, and deletes.
- Organization workspace and membership management.
- Production-grade B2B entitlement authorization.
- Payment processor integration or automatic cancellation.
- Real usage integrations for external subscription services.
- Reliable notification delivery for renewals.
- AI predictions or automated financial advice.
- Full accessibility and responsive visual QA across devices.
- Successful end-to-end signup and confirmation using the production SMTP provider.

## Dashboard UI note

A prior deployment displayed the dashboard text and controls but appeared visually broken. The component existed, but its route initially rendered the old welcome page. The route was subsequently changed to render the client component. A separate check is required to confirm the stylesheet is imported and that the production site serves the latest CSS.

## Verification policy

A feature is complete only when:

1. Its code is present in the repository.
2. Type checking and production build pass.
3. Its runtime behavior is tested.
4. Its data and authorization behavior are tested where applicable.
5. Production deployment is confirmed when the feature is intended for production.

Do not mark a feature as verified merely because a build succeeds.
