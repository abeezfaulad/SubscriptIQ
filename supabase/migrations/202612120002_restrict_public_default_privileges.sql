-- Restrict default privileges for objects created by the postgres migration role.
-- Supabase's project template grants broad defaults; RLS does not constrain TRUNCATE/TRIGGER.
revoke all privileges on table public.personal_subscriptions from anon;
revoke truncate, references, trigger on table public.personal_subscriptions from authenticated;

alter default privileges in schema public
  revoke all on tables from anon;
alter default privileges in schema public
  revoke truncate, references, trigger on tables from authenticated;
alter default privileges in schema public
  revoke all on sequences from anon;
alter default privileges in schema public
  revoke execute on functions from public, anon, authenticated;
