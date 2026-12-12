# Data Model and Security

The current Supabase project already contains a workspace-oriented schema with `public.subscriptions`, `workspaces`, `workspace_members`, `plans`, `entitlements`, and `renewal_reminders`. The personal dashboard therefore uses a separate `public.personal_subscriptions` table. Do not rename, repurpose, or assume that the existing workspace `subscriptions` table has the personal-record columns.

## Personal subscription record

The migration `supabase/migrations/202612120001_create_personal_subscriptions.sql` defines:

| Field | Type | Purpose |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | Owner, references `auth.users.id` |
| `name` | text | Service name |
| `category` | text | Category label |
| `amount` | numeric(12,2) | Amount per billing cycle |
| `currency` | text | ISO currency code, e.g. INR |
| `billing_cycle` | text | monthly or yearly |
| `next_renewal_at` | date | Next expected renewal |
| `last_used_at` | date, nullable | Last activity date entered by user |
| `status` | text | active, trial, past_due, cancelled |
| `created_at` | timestamptz | Creation timestamp |
| `updated_at` | timestamptz | Last update timestamp |

The personal table has RLS policies for SELECT, INSERT, UPDATE, and DELETE. UPDATE enforces ownership in both `USING` and `WITH CHECK`. The app also filters mutations by the authenticated user, but database policies remain the security boundary.

## Existing workspace model

The existing workspace-oriented schema has these tables:

- `workspaces`: workspace owner and workspace identity.
- `workspace_members`: membership rows and roles.
- `plans`: workspace plan definitions.
- `subscriptions`: workspace-linked subscription records.
- `entitlements`: workspace feature flags and limits.
- `renewal_reminders`: workspace-linked reminder records.

Migration `202612120000_harden_existing_workspace_rls.sql` corrects the membership-to-row predicates for workspace reads, removes direct table grants from `anon`, removes non-DML table privileges from `authenticated`, and restricts default privileges for future public tables and functions. It does not create or delete workspace data.

## RLS principles

- Enable RLS on every table in an exposed schema.
- Scope workspace records using both the row's `workspace_id` and `auth.uid()` membership.
- Scope personal records using `user_id = (select auth.uid())`.
- For UPDATE, enforce ownership in both `USING` and `WITH CHECK`.
- Do not rely only on client-side filters.
- Do not use client-editable `user_metadata` for authorization decisions.
- Keep SECURITY DEFINER functions out of exposed schemas unless a reviewed, narrow use case requires them.

## Secrets and keys

- Browser: Supabase publishable key only.
- Server: use the user-scoped server client for normal user operations.
- Never expose `service_role` or Supabase secret keys to the browser.
- SMTP credentials remain in Supabase's SMTP settings, not application source code.
- Do not log passwords, OTP values, access tokens, refresh tokens, confirmation URLs, or API keys.
