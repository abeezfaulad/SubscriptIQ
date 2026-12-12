-- Personal subscription storage is intentionally separate from the existing
-- workspace-oriented public.subscriptions table.
create table if not exists public.personal_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  category text not null check (char_length(trim(category)) between 1 and 60),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  next_renewal_at date not null,
  last_used_at date,
  status text not null default 'active' check (status in ('active', 'trial', 'past_due', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists personal_subscriptions_user_renewal_idx
  on public.personal_subscriptions (user_id, next_renewal_at)
  where status in ('active', 'trial', 'past_due');

create index if not exists personal_subscriptions_user_category_idx
  on public.personal_subscriptions (user_id, category);

create or replace function public.set_subscriptiq_personal_subscription_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $subscriptiq$
begin
  new.updated_at = now();
  return new;
end;
$subscriptiq$;

revoke execute on function public.set_subscriptiq_personal_subscription_updated_at() from public, anon, authenticated;

drop trigger if exists personal_subscriptions_set_updated_at on public.personal_subscriptions;
create trigger personal_subscriptions_set_updated_at
  before update on public.personal_subscriptions
  for each row execute function public.set_subscriptiq_personal_subscription_updated_at();

alter table public.personal_subscriptions enable row level security;

drop policy if exists "Users can read their own personal subscriptions" on public.personal_subscriptions;
create policy "Users can read their own personal subscriptions"
  on public.personal_subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own personal subscriptions" on public.personal_subscriptions;
create policy "Users can insert their own personal subscriptions"
  on public.personal_subscriptions for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own personal subscriptions" on public.personal_subscriptions;
create policy "Users can update their own personal subscriptions"
  on public.personal_subscriptions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own personal subscriptions" on public.personal_subscriptions;
create policy "Users can delete their own personal subscriptions"
  on public.personal_subscriptions for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all privileges on table public.personal_subscriptions from anon;
grant select, insert, update, delete on table public.personal_subscriptions to authenticated;
