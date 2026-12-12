# SubscriptIQ security and reliability review

Review date: 2026-12-12
Scope: feature branch `feat/full-stack-subscription-workspace`, Vercel project `subscriptiq`, Supabase project `SubscriptIQ`.

## Verified platform posture

- Vercel project is on the Next.js framework and Node.js 26.x runtime.
- Vercel SSO protection is enabled for non-custom deployment domains; password protection is disabled.
- Vercel had no custom firewall configuration at review time. Platform-wide DDoS mitigation remains provided by Vercel.
- Bot Protection managed ruleset was enabled in **log-only** mode. This is observational and does not block requests.
- Supabase project is active and healthy on PostgreSQL 17.
- All inspected public application tables had RLS enabled.
- Supabase Auth leaked-password protection is disabled. Supabase documentation states this feature is available on Pro and above.

## Critical database findings

1. Existing workspace policies have incorrect correlation predicates:
   - Several policies compare `m.workspace_id = m.workspace_id`, which is tautologically true for every membership row.
   - The workspace visibility policy compares `m.workspace_id = m.id`, rather than comparing the membership workspace to the current workspace row.
   - Correct policies must correlate membership rows to the protected table's workspace key, e.g. `m.workspace_id = subscriptions.workspace_id`, and workspace membership to `workspaces.id`.
2. The `anon` role has broad table-level grants across public application tables. RLS currently has no anonymous policies, but privileges should still be least-privilege.
3. There are three unindexed foreign keys reported by Supabase:
   - `renewal_reminders.subscription_id`
   - `subscriptions(workspace_id, plan_id)`
   - `workspaces.owner_id`
4. The database migration ledger is empty even though the repository contains a migration. This is schema drift; do not apply a migration blindly.
5. Live database `public.subscriptions` is workspace/B2B-shaped (`workspace_id`, `amount_minor`, `billing_interval`, `next_renewal`), while the current web application and its pending migration expect a personal-subscription table (`user_id`, `amount`, `billing_cycle`, `next_renewal_at`). The pending migration uses `CREATE TABLE IF NOT EXISTS`, so it will not reconcile an existing table with a different shape. This mismatch must be resolved before enabling writes or running migrations.

## Application and CI hardening committed

- Standard browser security response headers added: HSTS, nosniff, frame denial, strict referrer policy, and restrictive camera/microphone/location permissions.
- Next.js powered-by header disabled.
- GitHub Actions third-party actions pinned to reviewed immutable commit SHAs.
- Checkout no longer persists the GitHub token in the working tree.
- Dependency audit remains a release gate. Current audit reported 9 vulnerabilities (8 moderate, 1 critical), including `cross-spawn`, `minimatch`, and Next.js. Do not use `npm audit fix --force` without reviewing major-version impact and regenerating the lockfile.

## Changes made directly in Vercel

- Enabled Vercel Bot Protection managed ruleset in log mode only.
- No production deployment was triggered.
- No secrets or environment-variable values were read or changed.
- No production database schema, policies, grants, or user data were changed.

## Required next steps before production

1. Reconcile the intended data model: personal subscriptions or workspace subscriptions. Create a clean, complete migration history and baseline before changing production.
2. Correct every workspace RLS policy with explicit row-to-membership correlation and test cross-tenant reads/writes using two separate authenticated users.
3. Revoke `anon` access to private application tables and grant only the minimum privileges required to `authenticated`.
4. Add indexes for verified foreign-key access patterns after checking existing index definitions and query plans.
5. Enable leaked-password protection if the Supabase plan supports it; otherwise document the plan limitation and compensate with strong password policy and MFA.
6. Upgrade vulnerable dependencies to patched compatible versions, regenerate and commit `package-lock.json`, then rerun typecheck, lint, build, and audit.
7. Add integration tests for authorization boundaries, subscription CRUD, auth callback, logout, and session refresh.
8. Review Vercel Bot Protection logs before switching from log to challenge mode. Do not enable BotID until its client and server checks are integrated into the sensitive routes.
9. Protect `main` with required status checks and review requirements.

## Verification boundary

The platform configuration and database metadata were inspected. The incorrect RLS policy definitions are verified from PostgreSQL's `pg_policies` view. No exploit simulation, two-user isolation test, authenticated end-to-end test, or visual browser test has yet been completed. This report is not a claim of production security certification.
