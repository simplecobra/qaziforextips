-- QFT Academy v3 (6 Dec 2026): no 48h limit. A trade runs until SL or TP is hit, scanned on M15 from the real data (kl15).
-- Open trades are re-checked every hour as new candles arrive (pg_cron + http).
alter table public.challenges add column if not exists cut bigint, add column if not exists sh bigint;

-- recover each challenge's real cut time by matching its last M15 candle (same OHLC, same time of week)
with lc as (
  select id, (m15->-1->>0)::bigint lf, (m15->-1->>1)::numeric o, (m15->-1->>2)::numeric h, (m15->-1->>3)::numeric l, (m15->-1->>4)::numeric c
  from public.challenges where cut is null)
update public.challenges ch set sh = k.t - lc.lf, cut = k.t + 900000
from lc join public.kl15 k on k.o = lc.o and k.h = lc.h and k.l = lc.l and k.c = lc.c
  and (((k.t - 946857600000) % 604800000) + 604800000) % 604800000 = (((lc.lf - 946857600000) % 604800000) + 604800000) % 604800000
where ch.id = lc.id;

alter table public.challenges drop column if exists fut_m15, drop column if exists fut_h1, drop column if exists fut_h4;

-- decide one attempt: walk M15 candles from the entry until SL or TP (SL first if one candle touches both)
create or replace function public.qa_resolve(p_attempt bigint) returns void
language plpgsql security definer set search_path = public as $$
declare a attempts; c challenges; r record; i int := 0; e numeric; done boolean := false; lastc bigint;
begin
  select * into a from attempts where id = p_attempt; if not found or a.outcome <> 'open' then return; end if;
  select * into c from challenges where id = a.challenge_id; e := c.entry;
  lastc := (extract(epoch from now()) * 1000)::bigint - 900000;   -- only closed candles
  for r in select h, l from kl15 where t >= c.cut and t <= lastc order by t loop
    i := i + 1;
    if a.side = 'buy' then
      if r.l <= e - a.sl then update attempts set outcome='sl', bars=i, points=-1 where id=a.id; done := true; exit; end if;
      if r.h >= e + a.tp then update attempts set outcome='tp', bars=i, points=round(a.tp/a.sl,1) where id=a.id; done := true; exit; end if;
    else
      if r.h >= e + a.sl then update attempts set outcome='sl', bars=i, points=-1 where id=a.id; done := true; exit; end if;
      if r.l <= e - a.tp then update attempts set outcome='tp', bars=i, points=round(a.tp/a.sl,1) where id=a.id; done := true; exit; end if;
    end if;
  end loop;
  if not done then update attempts set bars = i where id = a.id; end if;
end $$;

-- candles of one timeframe from a to b (real ms), shifted to the challenge's fake week
create or replace function public.qa_bars(p_from bigint, p_to bigint, p_step bigint, p_sh bigint) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_array(b - p_sh, o, h, l, c) order by b), '[]'::jsonb) from (
    select t - t % p_step b, (array_agg(o order by t))[1] o, max(h) h, min(l) l, (array_agg(c order by t desc))[1] c
    from kl15 where t >= p_from and t < p_to group by 1) x
$$;

create or replace function public.get_today_challenges() returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb := '[]'::jsonb; c challenges; a attempts; n int; upto bigint; nowc bigint;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  nowc := (extract(epoch from now()) * 1000)::bigint - 900000;
  for c in select * from challenges where day = pk_today() order by slot loop
    select * into a from attempts where challenge_id = c.id and user_id = auth.uid();
    if a.id is null then
      out := out || jsonb_build_object('id', c.id, 'slot', c.slot, 'day', c.day, 'entry', c.entry, 'h4', c.h4, 'h1', c.h1, 'm15', c.m15, 'attempt', null);
    else
      n := coalesce(a.bars, 0);
      upto := least(c.cut + (n + 16)::bigint * 900000, c.cut + 2880::bigint * 900000, nowc + 900000);   -- up to the hit + 4 hours (max 30 days shown)
      out := out || jsonb_build_object('id', c.id, 'slot', c.slot, 'day', c.day, 'entry', c.entry, 'h4', c.h4, 'h1', c.h1, 'm15', c.m15,
        'attempt', to_jsonb(a) - 'user_id',
        'fut_m15', qa_bars(c.cut, upto, 900000, c.sh), 'fut_h1', qa_bars(c.cut, upto, 3600000, c.sh), 'fut_h4', qa_bars(c.cut, upto, 14400000, c.sh));
    end if;
    a := null;
  end loop;
  return out;
end $$;

create or replace function public.submit_attempt(p_id int, p_side text, p_sl numeric, p_tp numeric) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c challenges; e numeric; rr numeric; aid bigint;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_side not in ('buy','sell') then raise exception 'side must be buy or sell'; end if;
  select * into c from challenges where id = p_id and day = pk_today();
  if not found then raise exception 'This chart is not open today'; end if;
  e := c.entry;
  if p_sl < e*0.001 or p_sl > e*0.03 then raise exception 'Stop Loss must be between % and % dollars', round(e*0.001,2), round(e*0.03,2); end if;
  rr := round(p_tp / p_sl, 1);
  if rr < 1 or rr > 5 then raise exception 'Risk to reward must be between 1:1 and 1:5'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  insert into attempts(user_id, challenge_id, side, sl, tp, outcome, bars, points)
  values (auth.uid(), c.id, p_side, p_sl, p_tp, 'open', 0, 0) returning id into aid;
  perform qa_resolve(aid);
  return get_today_challenges();
exception when unique_violation then raise exception 'You have already answered this chart';
end $$;

-- hourly: add new closed M15 candles, then re-check open trades
create or replace function public.qa_refresh() returns void
language plpgsql security definer set search_path = public, extensions as $$
declare body jsonb; r record; nowms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  select content::jsonb into body from extensions.http_get('https://data-api.binance.vision/api/v3/klines?symbol=PAXGUSDT&interval=15m&limit=1000');
  if body is not null and jsonb_typeof(body) = 'array' then
    insert into kl15
      select (v->>0)::bigint, round((v->>1)::numeric,2), round((v->>2)::numeric,2), round((v->>3)::numeric,2), round((v->>4)::numeric,2)
      from jsonb_array_elements(body) v where (v->>6)::bigint < nowms
    on conflict (t) do update set o = excluded.o, h = excluded.h, l = excluded.l, c = excluded.c;
  end if;
  for r in select id from attempts where outcome = 'open' loop perform qa_resolve(r.id); end loop;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_leaderboard(text,int) to anon, authenticated;
grant execute on function public.get_today_challenges(), public.submit_attempt(int,text,numeric,numeric),
  public.get_my_stats(), public.update_profile(text,text,boolean) to authenticated;

create extension if not exists pg_cron;
select cron.unschedule('qa-refresh') where exists (select 1 from cron.job where jobname = 'qa-refresh');
select cron.schedule('qa-refresh', '17 * * * *', 'select public.qa_refresh()');
select public.qa_refresh();

select count(*) total, count(cut) with_cut, (select count(*) from attempts) attempts,
  (select max(to_timestamp(t/1000)) from kl15) last_candle from public.challenges;
