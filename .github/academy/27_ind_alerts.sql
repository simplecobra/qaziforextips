-- 27: server indicator alerts for the live chart (Dec 2026)
-- A logged-in student sets an alert on RSI / EMA / SMA / price (crossing up, crossing down, crossing, greater than, less than).
-- Every minute the qa-push function (mode=ind) reads closed candles (Binance / Deriv), works out the indicator and
-- sends a push notification when the condition is met, even when the chart page is closed. Each alert fires once.
create table if not exists public.ind_alerts (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sym text not null,
  feed text not null check (feed in ('b','d')),
  code text not null,
  tf int not null check (tf in (60, 300, 900, 1800, 3600, 7200, 14400, 86400)),
  kind text not null check (kind in ('rsi','ema','sma','price')),
  len int not null default 14 check (len between 1 and 500),
  op text not null check (op in ('cu','cd','cx','gt','lt')),
  level numeric not null,
  label text,
  created_at timestamptz not null default now(),
  last_bar bigint,
  last_val numeric,
  fired_at timestamptz,
  fired_val numeric
);
create index if not exists ind_alerts_active on public.ind_alerts (code, tf) where fired_at is null;
alter table public.ind_alerts enable row level security;
revoke all on public.ind_alerts from anon, authenticated;
grant all on public.ind_alerts to service_role;
grant usage, select on sequence public.ind_alerts_id_seq to service_role;

create or replace function public.add_ind_alert(p_sym text, p_feed text, p_code text, p_tf int, p_kind text, p_len int, p_op text, p_level numeric, p_label text)
returns bigint language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); nid bigint;
begin
  if u is null then raise exception 'login required'; end if;
  if p_sym !~ '^[A-Z0-9]{2,20}$' or p_code !~ '^[A-Za-z0-9_]{2,30}$' or p_feed not in ('b','d') then raise exception 'bad symbol'; end if;
  if p_level is null then raise exception 'bad level'; end if;
  if (select count(*) from ind_alerts where user_id = u and fired_at is null) >= 30 then raise exception 'You can keep up to 30 active indicator alerts'; end if;
  insert into ind_alerts(user_id, sym, feed, code, tf, kind, len, op, level, label)
  values (u, p_sym, p_feed, p_code, p_tf, p_kind, greatest(1, least(500, coalesce(p_len, 14))), p_op, p_level, left(coalesce(p_label, ''), 80))
  returning id into nid;
  return nid;
end $$;

create or replace function public.del_ind_alert(p_id bigint) returns boolean
language sql security definer set search_path = public as $$
  delete from ind_alerts where id = p_id and user_id = auth.uid() returning true
$$;

create or replace function public.my_ind_alerts() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'sym', sym, 'tf', tf, 'kind', kind, 'len', len, 'op', op, 'level', level, 'fired_at', fired_at, 'fired_val', fired_val) order by id), '[]'::jsonb)
  from ind_alerts where user_id = auth.uid() and (fired_at is null or fired_at > now() - interval '7 days')
$$;

-- for the qa-push function (service role only)
create or replace function public.qa_ind_list() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'feed', feed, 'code', code, 'tf', tf, 'kind', kind, 'len', len, 'op', op, 'level', level,
           'last_bar', last_bar, 'last_val', last_val, 'since', extract(epoch from created_at)::bigint)), '[]'::jsonb)
  from ind_alerts where fired_at is null
$$;

-- p: [{"id":1,"bar":1765000000,"val":71.2,"hit":true}] -> stores the last value, marks hits as fired, returns push jobs
create or replace function public.qa_ind_fire(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb;
begin
  with x as (select (e->>'id')::bigint id, (e->>'bar')::bigint bar, (e->>'val')::numeric val, coalesce((e->>'hit')::boolean, false) hit from jsonb_array_elements(p) e),
  up as (update ind_alerts a set last_bar = x.bar, last_val = x.val,
           fired_at = case when x.hit then now() else null end, fired_val = case when x.hit then x.val else null end
         from x where a.id = x.id and a.fired_at is null
         returning a.user_id, a.sym, a.tf, a.kind, a.len, a.op, a.level, a.label, x.val, x.hit)
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'tag', 'qlc-ind-' || up.sym || '-' || up.kind || up.len,
           'url', '/chart.html?symbol=' || up.sym || '&src=alert',
           'title', '🔔 ' || (case when up.sym = 'XAUUSDSPOT' then 'XAUUSD' when up.sym = 'XAUUSD' then 'XAUUSD 24/7' else up.sym end) || ' · '
             || (case up.kind when 'price' then 'Price' else upper(up.kind) || ' ' || up.len end) || ' '
             || (case up.op when 'cu' then 'crossed up' when 'cd' then 'crossed down' when 'cx' then 'crossed' when 'gt' then 'is above' else 'is below' end) || ' '
             || trim(to_char(up.level, 'FM999999990.0#####')),
           'body', 'Now ' || trim(to_char(up.val, 'FM999999990.0#####')) || ' on the ' || (case up.tf when 60 then '1m' when 300 then '5m' when 900 then '15m' when 1800 then '30m' when 3600 then '1h' when 7200 then '2h' when 14400 then '4h' else '1D' end)
             || ' chart' || coalesce(nullif(' · ' || up.label, ' · '), '') || '. Tap to open the chart.')), '[]'::jsonb)
    into out from up join push_subs s on s.user_id = up.user_id where up.hit;
  return out;
end $$;

revoke all on function public.add_ind_alert(text, text, text, int, text, int, text, numeric, text), public.del_ind_alert(bigint), public.my_ind_alerts() from public, anon;
grant execute on function public.add_ind_alert(text, text, text, int, text, int, text, numeric, text), public.del_ind_alert(bigint), public.my_ind_alerts() to authenticated;
revoke all on function public.qa_ind_list(), public.qa_ind_fire(jsonb) from public, anon, authenticated;
grant execute on function public.qa_ind_list(), public.qa_ind_fire(jsonb) to service_role;

select cron.unschedule('qa-ind') where exists (select 1 from cron.job where jobname = 'qa-ind');
select cron.schedule('qa-ind', '* * * * *', $c$select extensions.http_post('https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=ind', '{}', 'application/json')$c$);

select (select count(*) from cron.job where jobname like 'qa-%') jobs, 'indicator alerts ok' as result;
