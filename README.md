# SubscriptIQ

**Subscription intelligence and management for individuals and businesses.**

SubscriptIQ helps people understand recurring subscriptions, identify potentially wasted spending, compare overlapping services, plan renewals, and estimate savings. Its business-facing direction adds subscription plans and feature entitlements for SaaS providers.

> **Project status (18 December 2026):** The personal subscription workspace is implemented on the feature branch with authenticated CRUD, owner-scoped RLS, legacy import/export, exact minor-unit financial calculations, and date-only renewal handling. PR #1 records that the connected Supabase project has the three required migrations applied, all eight public tables have RLS enabled, and database-level two-account write-isolation tests passed with rolled-back fixtures. Integration CI run #66 exposed a newly published semver ReDoS advisory; PR #9 updates the two vulnerable lockfile resolutions (6.3.1 → 6.3.2 and 7.8.5 → 7.8.6) and removes an unused dashboard type import. GitHub Actions run #67 passed all 21 regression tests, route type generation, TypeScript, warning-free ESLint, production build, and moderate-level npm audit (0 vulnerabilities) on application-code commit `5049243eb2c661c36554fd7ee77c560db8fa8b34` (the current PR #9 head is `1b6882b062dd17cc8d83788a006f4469e4f4efae`; subsequent commits only update documentation). The Vercel Preview for the application-fix commit `5049243eb2c661c36554fd7ee77c560db8fa8b34` reached READY at `https://subscriptiq-9tsbtn4ln-abeezfaulad-5356.vercel.app`. It is SSO-protected and is not a production deployment. Production still serves the older `main` commit. The subscription editor now uses a native HTML modal dialog with browser-managed focus containment, Escape handling, initial focus, and focus restoration. PR #10 adds two regression checks for the modal lifecycle and backdrop styling. GitHub Actions run #71 passed 23/23 tests, Next.js route type generation, TypeScript, ESLint, production build, and `npm audit --audit-level=moderate` (0 vulnerabilities). The matching Vercel Preview reached READY; keyboard and screen-reader behavior still require human review in the SSO-protected Preview. Real-browser Auth journeys, independent human review, and final production release remain gates. Supabase leaked-password protection remains disabled according to PR #1's recorded security review; Vercel OWASP Core Ruleset enforcement is plan-limited. Organization billing, production B2B entitlements, and provider integrations remain future work.

## Product areas

- **Overview:** recurring spend, yearly estimate, active subscriptions, potential spending leaks, category breakdown, and upcoming renewals.
- **Subscriptions:** add, inspect, search, filter, update usage information, and remove tracked services.
- **Subscription Guardian:** highlights potentially unused subscriptions and categories with overlapping services.
- **Savings Simulator:** models hypothetical savings when a user considers removing a subscription.
- **Renewal Center:** shows upcoming renewal dates and estimated costs.
- **Entitlements:** previews how plan tiers can map to product features and limits.
- **Privacy & Data:** explains local data handling and provides data export controls where implemented.

## Technology direction

- Next.js App Router
- React and TypeScript
- Tailwind CSS and project-specific CSS
- Supabase Auth using `@supabase/ssr` and `@supabase/supabase-js`
- Supabase PostgreSQL and Row Level Security for personal subscription records (implemented on the feature branch; release gates remain)
- Vercel deployment

## Local development

```bash
cd web
npm ci
npm run dev
```

Open <http://localhost:3000>.

## Verification

Run these before committing:

```bash
cd web
npm ci
npm test
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
npm audit --audit-level=moderate
git diff --check
```

## Documentation

- [Product overview](docs/PROJECT_OVERVIEW.md)
- [Features and behavior](docs/FEATURES.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Authentication and Supabase](docs/AUTHENTICATION.md)
- [Dashboard UI and navigation](docs/DASHBOARD_UI.md)
- [Development and deployment](docs/DEVELOPMENT.md)
- [Data model and security](docs/DATA_MODEL_AND_SECURITY.md)
- [Persistent workspace setup](docs/PERSISTENT_WORKSPACE.md)
- [Known limitations](docs/KNOWN_LIMITATIONS.md)
- [Roadmap](docs/ROADMAP.md)

## Important terminology

- **Subscription:** a service a person or organization pays for on a recurring basis.
- **Renewal:** the next expected billing date.
- **Potential leak:** a subscription that appears unused based on its last-used date; this is an alert for review, not proof that the subscription should be cancelled.
- **Overlap:** two or more services in the same or similar categories; this is a comparison signal, not proof that one is redundant.
- **Entitlement:** permission to use a feature, usually determined by an active plan, limits, and subscription state.

## Security note

Never commit `.env`, `.env.local`, API keys, SMTP passwords, Supabase secret/service-role keys, access tokens, or user credentials. Browser-exposed Supabase keys must be publishable keys, and database access must be restricted with correctly designed Row Level Security policies.
