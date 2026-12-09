-- 10: server price alerts for the live chart (Dec 2026)
-- A student sets an alert on a horizontal line; every minute the qa-push function (mode=alerts) checks the price
-- and sends a push notification, even when the chart page is closed.
create table if not exists public.price_alerts (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sym text not null,            -- chart symbol id, e.g. XAUUSD, EURUSD, BTCUSD
  feed text not null check (feed in ('b','d')),   -- b = Binance, d = Deriv
  code text not null,           -- Binance pair (BTCUSDT) or Deriv symbol (frxEURUSD)
  level numeric not null,
  dir text not null check (dir in ('up','down')),
  label text,
  created_at timestamptz not null default now(),
  fired_at timestamptz,
  fired_px numeric
);
create index if not exists price_alerts_active on public.price_alerts (code) where fired_at is null;
alter table public.price_alerts enable row level security;
revoke all on public.price_alerts from anon, authenticated;
grant all on public.price_alerts to service_role;

create or replace function public.add_price_alert(p_sym text, p_feed text, p_code text, p_level numeric, p_px numeric, p_label text)
returns bigint language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); nid bigint;
begin
  if u is null then raise exception 'login required'; end if;
  if p_sym !~ '^[A-Z0-9]{2,20}$' or p_code !~ '^[A-Za-z0-9_]{2,30}$' or p_feed not in ('b','d') then raise exception 'bad symbol'; end if;
  if p_level is null or p_px is null or p_level <= 0 or p_px <= 0 then raise exception 'bad price'; end if;
  if (select count(*) from price_alerts where user_id = u and fired_at is null) >= 50 then raise exception 'You can keep up to 50 active alerts'; end if;
  insert into price_alerts(user_id, sym, feed, code, level, dir, label)
  values (u, p_sym, p_feed, p_code, p_level, case when p_level >= p_px then 'up' else 'down' end, left(coalesce(p_label, ''), 80))
  returning id into nid;
  return nid;
end $$;

create or replace function public.del_price_alert(p_id bigint) returns boolean
language sql security definer set search_path = public as $$
  delete from price_alerts where id = p_id and user_id = auth.uid() returning true
$$;

create or replace function public.my_price_alerts() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'sym', sym, 'level', level, 'dir', dir, 'fired_at', fired_at, 'fired_px', fired_px) order by id), '[]'::jsonb)
  from price_alerts where user_id = auth.uid() and (fired_at is null or fired_at > now() - interval '7 days')
$$;

create or replace function public.my_push_count() returns int
language sql stable security definer set search_path = public as $$ select count(*)::int from push_subs where user_id = auth.uid() $$;

-- for the qa-push function (service role only)
create or replace function public.qa_alert_codes() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(distinct jsonb_build_object('feed', feed, 'code', code)), '[]'::jsonb) from price_alerts where fired_at is null
$$;

-- p_px: [{"feed":"b","code":"BTCUSDT","px":..,"c":[[open_epoch, high, low], ...]}]  -> marks hit alerts as fired and returns push jobs
-- only candles that opened after the alert was made count (plus the latest price), so old highs/lows never fire a new alert
create or replace function public.qa_alert_fire(p_px jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb;
begin
  with px as (select x->>'feed' feed, x->>'code' code, (x->>'px')::numeric p, coalesce(x->'c', '[]'::jsonb) c from jsonb_array_elements(p_px) x),
  hit as (update price_alerts a set fired_at = now(), fired_px = px.p
          from px where a.fired_at is null and a.feed = px.feed and a.code = px.code and a.created_at < now() - interval '20 seconds'
            and ((a.dir = 'up' and px.p >= a.level) or (a.dir = 'down' and px.p <= a.level)
              or exists (select 1 from jsonb_array_elements(px.c) cc where to_timestamp((cc->>0)::bigint) >= a.created_at
                           and ((a.dir = 'up' and (cc->>1)::numeric >= a.level) or (a.dir = 'down' and (cc->>2)::numeric <= a.level))))
          returning a.user_id, a.sym, a.level, a.dir, a.label, px.p)
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'tag', 'qlc-alert-' || hit.sym || '-' || hit.level,
           'url', '/xauusd-live-chart.html?symbol=' || hit.sym || '&src=alert',
           'title', '🔔 ' || replace(hit.sym, 'SPOT', '') || (case when hit.dir = 'up' then ' crossed up ' else ' crossed down ' end) || trim(to_char(hit.level, 'FM999999990.0#####')),
           'body', 'Price now ' || trim(to_char(hit.p, 'FM999999990.0#####')) || coalesce(nullif(' · ' || hit.label, ' · '), '') || '. Tap to open the chart.')), '[]'::jsonb)
    into out from hit join push_subs s on s.user_id = hit.user_id;
  return out;
end $$;

revoke all on function public.add_price_alert(text, text, text, numeric, numeric, text), public.del_price_alert(bigint), public.my_price_alerts(), public.my_push_count() from public, anon;
grant execute on function public.add_price_alert(text, text, text, numeric, numeric, text), public.del_price_alert(bigint), public.my_price_alerts(), public.my_push_count() to authenticated;
revoke all on function public.qa_alert_codes(), public.qa_alert_fire(jsonb) from public, anon, authenticated;
grant execute on function public.qa_alert_codes(), public.qa_alert_fire(jsonb) to service_role;

select cron.unschedule('qa-alerts') where exists (select 1 from cron.job where jobname = 'qa-alerts');
select cron.schedule('qa-alerts', '* * * * *', $c$select extensions.http_post('https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=alerts', '{}', 'application/json')$c$);

select (select count(*) from cron.job where jobname like 'qa-%') jobs, 'price alerts ok' as result;
