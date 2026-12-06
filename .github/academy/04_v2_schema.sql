-- QFT Academy v2 (6 Dec 2026): 3 challenges a day, each with H4 + H1 + M15 of the same moment.
-- Candles are [t,o,h,l,c]; t is shifted to a fake week in Jan 2000 (weekday + time of day kept, real date hidden).
drop function if exists public.get_today_challenge();
drop function if exists public.submit_attempt(text,numeric,numeric);
drop table if exists public.attempts;
drop table if exists public.challenges;

create table public.challenges (
  id serial primary key,
  day date not null,
  slot smallint not null,
  entry numeric not null,
  h4 jsonb not null, h1 jsonb not null, m15 jsonb not null,           -- visible
  fut_m15 jsonb not null, fut_h1 jsonb not null, fut_h4 jsonb not null, -- hidden until answered
  unique (day, slot)
);
alter table public.challenges enable row level security;

create table public.attempts (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  challenge_id int not null references public.challenges(id) on delete cascade,
  side text not null check (side in ('buy','sell')),
  sl numeric not null, tp numeric not null,
  outcome text not null, bars int, points numeric not null,
  created_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);
alter table public.attempts enable row level security;
revoke all on public.challenges, public.attempts from anon, authenticated;

-- build 270 challenges (90 days x 3) from kl15
do $$
declare
  base bigint := 946857600000;           -- Mon 2000-01-03 00:00 UTC
  d0 date := (now() at time zone 'Asia/Karachi')::date;
  H4 bigint := 14400000; H1 bigint := 3600000; M15 bigint := 900000;
  tmin bigint; tmax bigint; cut bigint; sh bigint; i int := 0; rng numeric;
begin
  select min(t), max(t) into tmin, tmax from kl15;
  for cut in
    select c from (
      select generate_series(((tmin / H4) + 85) * H4, ((tmax / H4) - 13) * H4, H4) c) s
    where extract(isodow from to_timestamp(c/1000) at time zone 'UTC') between 1 and 4
    order by random()
  loop
    exit when i >= 270;
    -- need full data and some movement in the last day
    if (select count(*) from kl15 where t >= cut - 80*H4 and t < cut + 48*H1) < (80*16 + 48*4) * 0.97 then continue; end if;
    select max(h) - min(l) into rng from kl15 where t >= cut - 24*H1 and t < cut;
    if rng is null or rng < 8 then continue; end if;
    sh := (cut - ((extract(isodow from to_timestamp(cut/1000) at time zone 'UTC')::int - 1) * 86400000) - (cut % 86400000)) - base;
    insert into challenges(day, slot, entry, h4, h1, m15, fut_m15, fut_h1, fut_h4)
    select d0 + (i / 3), (i % 3) + 1,
      (select c from kl15 where t < cut order by t desc limit 1),
      (select jsonb_agg(jsonb_build_array(b - sh, o, h, l, c) order by b) from (
         select t - t % H4 b, (array_agg(o order by t))[1] o, max(h) h, min(l) l, (array_agg(c order by t desc))[1] c
         from kl15 where t >= cut - 80*H4 and t < cut group by 1) x),
      (select jsonb_agg(jsonb_build_array(b - sh, o, h, l, c) order by b) from (
         select t - t % H1 b, (array_agg(o order by t))[1] o, max(h) h, min(l) l, (array_agg(c order by t desc))[1] c
         from kl15 where t >= cut - 120*H1 and t < cut group by 1) x),
      (select jsonb_agg(jsonb_build_array(t - sh, o, h, l, c) order by t) from kl15 where t >= cut - 160*M15 and t < cut),
      (select jsonb_agg(jsonb_build_array(t - sh, o, h, l, c) order by t) from kl15 where t >= cut and t < cut + 48*H1),
      (select jsonb_agg(jsonb_build_array(b - sh, o, h, l, c) order by b) from (
         select t - t % H1 b, (array_agg(o order by t))[1] o, max(h) h, min(l) l, (array_agg(c order by t desc))[1] c
         from kl15 where t >= cut and t < cut + 48*H1 group by 1) x),
      (select jsonb_agg(jsonb_build_array(b - sh, o, h, l, c) order by b) from (
         select t - t % H4 b, (array_agg(o order by t))[1] o, max(h) h, min(l) l, (array_agg(c order by t desc))[1] c
         from kl15 where t >= cut and t < cut + 48*H1 group by 1) x);
    i := i + 1;
  end loop;
  raise notice 'challenges %', i;
end $$;

-- today's 3 charts (future only for answered ones)
create or replace function public.get_today_challenges() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', c.id, 'slot', c.slot, 'day', c.day, 'entry', c.entry, 'h4', c.h4, 'h1', c.h1, 'm15', c.m15,
      'attempt', case when a.id is null then null else to_jsonb(a) - 'user_id' end,
      'fut_m15', case when a.id is null then null else c.fut_m15 end,
      'fut_h1', case when a.id is null then null else c.fut_h1 end,
      'fut_h4', case when a.id is null then null else c.fut_h4 end) order by c.slot)
    from challenges c left join attempts a on a.challenge_id = c.id and a.user_id = auth.uid()
    where c.day = pk_today()), '[]'::jsonb);
end $$;

-- answer one of today's charts: side + SL/TP distance in $ from entry; scored on M15 (SL first if one candle hits both)
create or replace function public.submit_attempt(p_id int, p_side text, p_sl numeric, p_tp numeric) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c challenges; k jsonb; i int := 0; res text := 'open'; nbar int; pts numeric := 0; e numeric; rr numeric; hi numeric; lo numeric;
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
  for k in select value from jsonb_array_elements(c.fut_m15) loop
    i := i + 1; hi := (k->>2)::numeric; lo := (k->>3)::numeric;
    if p_side = 'buy' then
      if lo <= e - p_sl then res := 'sl'; exit; end if;
      if hi >= e + p_tp then res := 'tp'; exit; end if;
    else
      if hi >= e + p_sl then res := 'sl'; exit; end if;
      if lo <= e - p_tp then res := 'tp'; exit; end if;
    end if;
  end loop;
  if res = 'tp' then pts := rr; nbar := i; elsif res = 'sl' then pts := -1; nbar := i; end if;
  insert into attempts(user_id, challenge_id, side, sl, tp, outcome, bars, points)
  values (auth.uid(), c.id, p_side, p_sl, p_tp, res, nbar, pts);
  return get_today_challenges();
exception when unique_violation then raise exception 'You have already answered this chart';
end $$;

create or replace function public.get_my_stats() returns jsonb
language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  select * into p from profiles where id = auth.uid();
  return jsonb_build_object(
    'profile', to_jsonb(p) - 'id',
    'points', (select coalesce(sum(points),0) from attempts where user_id = p.id),
    'charts', (select count(*) from attempts where user_id = p.id),
    'wins', (select count(*) from attempts where user_id = p.id and outcome='tp'),
    'losses', (select count(*) from attempts where user_id = p.id and outcome='sl'),
    'history', (select coalesce(jsonb_agg(jsonb_build_object('day',c.day,'slot',c.slot,'side',a.side,'sl',a.sl,'tp',a.tp,
                 'outcome',a.outcome,'points',a.points) order by c.day desc, c.slot desc),'[]'::jsonb)
                from (select * from attempts where user_id = p.id order by created_at desc limit 30) a
                join challenges c on c.id = a.challenge_id));
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_leaderboard(text,int) to anon, authenticated;
grant execute on function public.get_today_challenges(), public.submit_attempt(int,text,numeric,numeric),
  public.get_my_stats(), public.update_profile(text,text,boolean) to authenticated;
select count(*) n, min(day), max(day), min(jsonb_array_length(h4)) h4, min(jsonb_array_length(h1)) h1, min(jsonb_array_length(m15)) m15,
  min(jsonb_array_length(fut_m15)) fm15 from public.challenges;
