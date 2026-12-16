-- QFT Stats: own counter for downloads / app opens + owner-only stats RPC (Dec 2026)
-- Run once in Supabase SQL editor. Safe to re-run.

create table if not exists public.qft_events (
  id bigserial primary key,
  name text not null,            -- 'download' | 'app_open'
  item text,                     -- file name for downloads
  mode text,                     -- 'app' | 'web'
  created_at timestamptz not null default now()
);
create index if not exists qft_events_name_time on public.qft_events (name, created_at desc);
alter table public.qft_events enable row level security;   -- no policies: only the functions below touch it
revoke all on public.qft_events from anon, authenticated;

-- anyone (website visitor) can add ONE event; validated and size-limited
create or replace function public.qft_log(p_name text, p_item text default null, p_mode text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_name not in ('download', 'app_open') then return; end if;
  insert into qft_events(name, item, mode)
  values (p_name, left(nullif(regexp_replace(coalesce(p_item, ''), '[^A-Za-z0-9._ -]', '', 'g'), ''), 80),
          case when p_mode in ('app', 'web') then p_mode else null end);
end $$;
revoke all on function public.qft_log(text, text, text) from public;
grant execute on function public.qft_log(text, text, text) to anon, authenticated;

-- owner only: all numbers for the stats page
create or replace function public.qft_admin_stats() returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare r jsonb;
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  select jsonb_build_object(
    'now', now(),
    'signups', (select jsonb_build_object(
        'total', count(*),
        'd1', count(*) filter (where created_at > now() - interval '1 day'),
        'd7', count(*) filter (where created_at > now() - interval '7 days'),
        'd30', count(*) filter (where created_at > now() - interval '30 days'),
        'google', count(*) filter (where raw_app_meta_data->>'provider' = 'google'),
        'email', count(*) filter (where raw_app_meta_data->>'provider' = 'email'),
        'unconfirmed', count(*) filter (where email_confirmed_at is null),
        'active7', count(*) filter (where last_sign_in_at > now() - interval '7 days'),
        'active1', count(*) filter (where last_sign_in_at > now() - interval '1 day'))
      from auth.users),
    'signup_days', (select coalesce(jsonb_agg(jsonb_build_array(d, c) order by d), '[]'::jsonb) from (
        select (created_at at time zone 'Asia/Karachi')::date d, count(*) c from auth.users
        where created_at > now() - interval '30 days' group by 1) x),
    'downloads', (select jsonb_build_object(
        'total', count(*), 'd1', count(*) filter (where created_at > now() - interval '1 day'),
        'd7', count(*) filter (where created_at > now() - interval '7 days'),
        'd30', count(*) filter (where created_at > now() - interval '30 days'))
      from qft_events where name = 'download'),
    'download_items', (select coalesce(jsonb_agg(jsonb_build_array(item, c, c7) order by c desc), '[]'::jsonb) from (
        select coalesce(item, '?') item, count(*) c, count(*) filter (where created_at > now() - interval '7 days') c7
        from qft_events where name = 'download' group by 1 order by 2 desc limit 30) x),
    'app_opens', (select jsonb_build_object(
        'total', count(*), 'd1', count(*) filter (where created_at > now() - interval '1 day'),
        'd7', count(*) filter (where created_at > now() - interval '7 days'),
        'd30', count(*) filter (where created_at > now() - interval '30 days'))
      from qft_events where name = 'app_open'),
    'event_days', (select coalesce(jsonb_agg(jsonb_build_array(d, dl, ao) order by d), '[]'::jsonb) from (
        select (created_at at time zone 'Asia/Karachi')::date d,
               count(*) filter (where name = 'download') dl, count(*) filter (where name = 'app_open') ao
        from qft_events where created_at > now() - interval '30 days' group by 1) x),
    'since', (select min(created_at) from qft_events)
  ) into r;
  return r;
end $$;
revoke all on function public.qft_admin_stats() from public, anon;
grant execute on function public.qft_admin_stats() to authenticated;
