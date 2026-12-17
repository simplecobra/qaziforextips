-- Owner Admin Panel (qft-admin.html): audit log of every change made from the panel.
-- Written only by the qft-admin Edge Function (service role); no one can read or write it from the browser.
create table if not exists public.qft_admin_log (
  id bigserial primary key,
  ts timestamptz not null default now(),
  actor uuid,
  actor_email text,
  action text not null,
  target uuid,
  detail jsonb not null default '{}'::jsonb
);
create index if not exists qft_admin_log_target on public.qft_admin_log (target, ts desc);
alter table public.qft_admin_log enable row level security;
revoke all on public.qft_admin_log from anon, authenticated;
grant all on public.qft_admin_log to service_role;
grant usage, select on sequence public.qft_admin_log_id_seq to service_role;
