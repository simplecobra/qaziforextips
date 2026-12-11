-- QFT Academy (11 Dec 2026): one score for the free Chart Challenge = XP (points no longer ranked).
--  * Chart taken +10, Take Profit hit +10 x R (1:2 = +20), Stop Loss 0, Daily 5 unchanged (+2 right, +1 wrong, +5 all done).
--    Sunday charts count double. XP never goes down.
--  * Rankings (today / week / month / all) are by XP earned in that period (Pakistan time).
--  * R results stay as "trader stats" (win rate, average R:R, net R), not as a ranking.
alter table public.profiles add column if not exists xp_before_unify int;
update public.profiles set xp_before_unify = xp where xp_before_unify is null;

create or replace function public.qa_resolve(p_attempt bigint) returns void
language plpgsql security definer set search_path = public as $$
declare a attempts; c challenges; r record; i int := 0; e numeric; done boolean := false; lastc bigint; bonus int;
begin
  select * into a from attempts where id = p_attempt; if not found or a.outcome <> 'open' then return; end if;
  select * into c from challenges where id = a.challenge_id; e := c.entry;
  bonus := (case when qa_is_sunday(c.day) then 2 else 1 end) * round(10 * round(a.tp / a.sl, 1))::int;
  lastc := (extract(epoch from now()) * 1000)::bigint - 900000;
  for r in select h, l from kl15 where t >= c.cut and t <= lastc order by t loop
    i := i + 1;
    if a.side = 'buy' then
      if r.l <= e - a.sl then update attempts set outcome='sl', bars=i, points=-1 where id=a.id; done := true; exit; end if;
      if r.h >= e + a.tp then update attempts set outcome='tp', bars=i, points=round(a.tp/a.sl,1) where id=a.id; perform qa_xp(a.user_id, bonus, 'tp'); done := true; exit; end if;
    else
      if r.h >= e + a.sl then update attempts set outcome='sl', bars=i, points=-1 where id=a.id; done := true; exit; end if;
      if r.l <= e - a.tp then update attempts set outcome='tp', bars=i, points=round(a.tp/a.sl,1) where id=a.id; perform qa_xp(a.user_id, bonus, 'tp'); done := true; exit; end if;
    end if;
  end loop;
  if not done then update attempts set bars = i where id = a.id; end if;
end $$;

-- re-count past Take Profit XP with the new rule, then every profile's XP from its log
delete from public.xp_log where src = 'tp';
insert into public.xp_log(user_id, ts, src, amt)
  select a.user_id, a.created_at, 'tp', (case when qa_is_sunday(c.day) then 2 else 1 end) * round(10 * round(a.tp / a.sl, 1))::int
  from public.attempts a join public.challenges c on c.id = a.challenge_id where a.outcome = 'tp';
update public.profiles p set xp = coalesce((select sum(amt) from public.xp_log l where l.user_id = p.id), 0);

-- XP rankings: p_period = today | week | month | all
create or replace function public.get_leaderboard(p_period text default 'month', p_limit int default 10) returns jsonb
language sql stable security definer set search_path = public as $$
  with l as (
    select user_id, sum(amt) xp, count(*) filter (where src = 'chart') charts, min(ts) first_at from xp_log
    where case p_period
      when 'today' then (ts at time zone 'Asia/Karachi')::date = pk_today()
      when 'week'  then (ts at time zone 'Asia/Karachi')::date >= pk_week(pk_today())
      when 'month' then date_trunc('month', (ts at time zone 'Asia/Karachi')::date) = date_trunc('month', pk_today())
      else true end
    group by user_id)
  select coalesce(jsonb_agg(x order by x.rank), '[]'::jsonb) from (
    select row_number() over (order by l.xp desc, l.charts desc, l.first_at) as rank,
           p.display_name as name, p.city, p.is_pam as pam, l.xp, l.xp as points, l.charts
    from l join profiles p on p.id = l.user_id where p.show_on_board and l.xp > 0
    order by l.xp desc, l.charts desc, l.first_at limit least(greatest(p_limit, 1), 50)) x
$$;

-- my place in a ranking, and how much XP to pass the student above
create or replace function public.get_my_rank(p_period text default 'week') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r record;
begin
  if auth.uid() is null then return null; end if;
  with l as (
    select user_id, sum(amt) xp, min(ts) first_at from xp_log
    where case p_period
      when 'today' then (ts at time zone 'Asia/Karachi')::date = pk_today()
      when 'week'  then (ts at time zone 'Asia/Karachi')::date >= pk_week(pk_today())
      when 'month' then date_trunc('month', (ts at time zone 'Asia/Karachi')::date) = date_trunc('month', pk_today())
      else true end
    group by user_id),
  k as (select user_id, xp, row_number() over (order by xp desc, first_at) rk, lag(xp) over (order by xp desc, first_at) above, count(*) over () tot from l)
  select * into r from k where user_id = auth.uid();
  if r.user_id is null then return jsonb_build_object('rank', null, 'xp', 0); end if;
  return jsonb_build_object('rank', r.rk, 'xp', r.xp, 'gap', case when r.above is null then 0 else r.above - r.xp + 1 end,
    'total', r.tot);
end $$;

-- trader stats from the R results of my charts
create or replace function public.get_trader_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'charts', count(*),
    'closed', count(*) filter (where outcome in ('tp', 'sl')),
    'wins', count(*) filter (where outcome = 'tp'),
    'win_rate', case when count(*) filter (where outcome in ('tp', 'sl')) = 0 then null
                else round(100.0 * count(*) filter (where outcome = 'tp') / count(*) filter (where outcome in ('tp', 'sl'))) end,
    'avg_rr', round(avg(tp / nullif(sl, 0)), 1),
    'net_r', coalesce(round(sum(points) filter (where outcome in ('tp', 'sl')), 1), 0))
  from attempts where user_id = auth.uid()
$$;

revoke execute on function public.get_my_rank(text), public.get_trader_stats() from public, anon;
grant execute on function public.get_my_rank(text), public.get_trader_stats() to authenticated;
grant execute on function public.get_leaderboard(text, int) to anon, authenticated;

select count(*) filter (where xp <> coalesce(xp_before_unify, 0)) changed, max(xp) max_xp, max(xp_before_unify) old_max,
  (select count(*) from xp_log where src = 'tp') tp_rows from public.profiles;

-- live numbers for the portal home page
create or replace function public.get_academy_counts() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('students', (select count(*) from profiles), 'charts', (select count(*) from attempts))
$$;
grant execute on function public.get_academy_counts() to anon, authenticated;
