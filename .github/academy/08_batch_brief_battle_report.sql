-- QFT Academy v6 (9 Dec 2026), phase 3 of the "come back daily" plan:
-- 1) Batch league: PAM batch students join with a code and get their own class ranking.
-- 2) Gold briefing: today's key Gold levels from the live M15 feed (education only, no signals).
-- 3) Sunday Battle: Sunday's charts give double XP and have their own ranking; top 3 get a champion badge.
-- 4) Weekly report card: last week's numbers vs the week before.

-- ---------- 1) batch league ----------
alter table public.profiles add column if not exists batch int;
create table if not exists public.batch_codes (code text primary key, batch int not null, active boolean not null default true, created_at timestamptz not null default now());
alter table public.batch_codes enable row level security;
revoke all on public.batch_codes from anon, authenticated;
insert into public.batch_codes(code, batch)
  select 'PAM66-' || upper(substr(md5(random()::text), 1, 4)), 66 where not exists (select 1 from public.batch_codes where batch = 66);

create or replace function public.join_batch(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare b int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select batch into b from batch_codes where code = upper(trim(coalesce(p_code, ''))) and active;
  if b is null then raise exception 'This batch code is not valid'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  update profiles set batch = b, is_pam = true where id = auth.uid();
  return jsonb_build_object('batch', b);
end $$;

create or replace function public.get_batch_board() returns jsonb
language plpgsql security definer set search_path = public as $$
declare b int; ms timestamptz := date_trunc('month', now() at time zone 'Asia/Karachi') at time zone 'Asia/Karachi';
        ws timestamptz := pk_week(pk_today())::timestamp at time zone 'Asia/Karachi'; rows jsonb;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select batch into b from profiles where id = auth.uid();
  if b is null then return jsonb_build_object('joined', false); end if;
  select jsonb_agg(r order by r.rank) into rows from (
    select row_number() over (order by coalesce(a.pts, 0) desc, coalesce(a.n, 0) desc, coalesce(x.wxp, 0) desc) rank,
           case when p.show_on_board or p.id = auth.uid() then p.display_name else 'Trader ' || upper(left(p.id::text, 4)) end name,
           round(coalesce(a.pts, 0), 1) points, coalesce(a.n, 0) charts, coalesce(a.tp, 0) tp, coalesce(x.wxp, 0) week_xp, p.streak, p.id = auth.uid() me
    from profiles p
    left join (select user_id, sum(points) pts, count(*) n, count(*) filter (where outcome = 'tp') tp from attempts where created_at >= ms group by user_id) a on a.user_id = p.id
    left join (select user_id, sum(amt) wxp from xp_log where ts >= ws group by user_id) x on x.user_id = p.id
    where p.batch = b) r;
  return jsonb_build_object('joined', true, 'batch', b, 'rows', coalesce(rows, '[]'::jsonb));
end $$;

-- ---------- 2) Gold briefing (from the PAXG/USD M15 feed, which tracks XAUUSD) ----------
create or replace function public.get_gold_brief() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare D bigint := 86400000; lastt bigint; last numeric; t0 bigint; pd bigint; wk bigint;
        pdh numeric; pdl numeric; pdc numeric; wo numeric; th numeric; tl numeric; ah numeric; al numeric; adr numeric; i int := 0; dd date;
begin
  select t, c into lastt, last from kl15 order by t desc limit 1;
  if lastt is null then return null; end if;
  t0 := lastt - lastt % D;                                   -- today 00:00 UTC
  dd := (to_timestamp(t0 / 1000) at time zone 'UTC')::date;
  pd := t0 - D; while extract(isodow from (to_timestamp(pd / 1000) at time zone 'UTC')) > 5 loop pd := pd - D; end loop;   -- previous weekday
  select max(h), min(l) into pdh, pdl from kl15 where t >= pd and t < pd + D;
  select c into pdc from kl15 where t < pd + D order by t desc limit 1;
  wk := t0 - (extract(isodow from dd)::int - 1) * D;          -- Monday 00:00 UTC
  select o into wo from kl15 where t >= wk order by t limit 1;
  select max(h), min(l) into th, tl from kl15 where t >= t0;
  select max(h), min(l) into ah, al from kl15 where t >= t0 and t < t0 + 6 * 3600000;   -- Asian session 05:00-11:00 PKT
  select round(avg(r), 1) into adr from (
    select max(h) - min(l) r, t - t % D dd2 from kl15 where t >= t0 - 30 * D and t < t0 and extract(isodow from (to_timestamp(t / 1000) at time zone 'UTC')) <= 5
    group by t - t % D order by dd2 desc limit 14) x;
  return jsonb_build_object('t', lastt + 900000, 'price', last, 'pdh', pdh, 'pdl', pdl, 'pdc', pdc, 'pday', (to_timestamp(pd / 1000) at time zone 'UTC')::date,
    'wo', wo, 'th', th, 'tl', tl, 'ah', ah, 'al', al, 'adr', adr, 'weekday', extract(isodow from dd) <= 5);
end $$;

-- ---------- 3) Sunday Battle ----------
create table if not exists public.battle_wins (day date not null, user_id uuid not null references public.profiles(id) on delete cascade, rank int not null, points numeric not null, primary key (day, user_id));
alter table public.battle_wins enable row level security;
revoke all on public.battle_wins from anon, authenticated;

create or replace function public.qa_is_sunday(d date) returns boolean language sql immutable as $$ select extract(isodow from d) = 7 $$;

-- v5 resolve: TP gives 10 XP, 20 on a Sunday Battle chart
create or replace function public.qa_resolve(p_attempt bigint) returns void
language plpgsql security definer set search_path = public as $$
declare a attempts; c challenges; r record; i int := 0; e numeric; done boolean := false; lastc bigint; bonus int;
begin
  select * into a from attempts where id = p_attempt; if not found or a.outcome <> 'open' then return; end if;
  select * into c from challenges where id = a.challenge_id; e := c.entry;
  bonus := case when qa_is_sunday(c.day) then 20 else 10 end;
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

-- v5 submit: 10 XP per chart, 20 on Sunday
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
  perform qa_xp(auth.uid(), case when qa_is_sunday(c.day) then 20 else 10 end, 'chart');
  perform qa_resolve(aid);
  update attempts set notified = true where id = aid and outcome <> 'open';
  perform qa_streak_hit(auth.uid(), pk_today());
  return get_today_challenges();
exception when unique_violation then raise exception 'You have already answered this chart';
end $$;

create or replace function public.get_battle() returns jsonb
language plpgsql security definer set search_path = public as $$
declare t date := pk_today(); d date; live boolean; rows jsonb; me jsonb; champs jsonb;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  live := qa_is_sunday(t);
  d := case when live then t else t - extract(isodow from t)::int end;     -- this Sunday or the last one
  with s as (
    select a.user_id, round(sum(a.points), 1) pts, count(*) n, count(*) filter (where a.outcome = 'tp') tp, min(a.created_at) first_at
    from attempts a join challenges c on c.id = a.challenge_id where c.day = d group by a.user_id),
  r as (
    select rank() over (order by s.pts desc, s.tp desc, s.first_at) rank, s.*, p.display_name, p.show_on_board,
           (select count(*) from battle_wins w where w.user_id = s.user_id and w.rank = 1) wins
    from s join profiles p on p.id = s.user_id)
  select jsonb_agg(jsonb_build_object('rank', rank, 'name', case when show_on_board or user_id = auth.uid() then display_name else 'Trader ' || upper(left(user_id::text, 4)) end,
           'points', pts, 'charts', n, 'tp', tp, 'wins', wins, 'me', user_id = auth.uid()) order by rank) filter (where rank <= 20 or user_id = auth.uid())
  into rows from r;
  select jsonb_agg(jsonb_build_object('day', w.day, 'rank', w.rank, 'points', w.points) order by w.day desc, w.rank) into champs
  from battle_wins w where w.user_id = auth.uid();
  return jsonb_build_object('day', d, 'live', live, 'next', case when live then t else t + (7 - extract(isodow from t)::int) end,
    'rows', coalesce(rows, '[]'::jsonb), 'mine', coalesce(champs, '[]'::jsonb));
end $$;

create or replace function public.qa_battle_close() returns int
language plpgsql security definer set search_path = public as $$
declare d date := pk_today() - extract(isodow from pk_today())::int; k int;
begin
  if exists (select 1 from battle_wins where day = d) then return 0; end if;
  insert into battle_wins(day, user_id, rank, points)
  select d, user_id, rk, pts from (
    select a.user_id, round(sum(a.points), 1) pts, rank() over (order by sum(a.points) desc, count(*) filter (where a.outcome = 'tp') desc, min(a.created_at)) rk
    from attempts a join challenges c on c.id = a.challenge_id where c.day = d group by a.user_id having sum(a.points) > 0) x
  where rk <= 3;
  get diagnostics k = row_count; return k;
end $$;

-- ---------- 4) weekly report card ----------
create or replace function public.qa_week_stats(p_uid uuid, p_ws date) returns jsonb
language sql stable security definer set search_path = public as $$
  with b as (select p_ws::timestamp at time zone 'Asia/Karachi' s, (p_ws + 7)::timestamp at time zone 'Asia/Karachi' e),
  a as (select at.* from attempts at, b where at.user_id = p_uid and at.created_at >= b.s and at.created_at < b.e),
  q as (select coalesce(sum((select count(*) from jsonb_object_keys(ans))), 0) answered,
               coalesce(sum((select count(*) from jsonb_each(ans) where (value ->> 'ok')::boolean)), 0) right_n,
               count(*) filter (where (select count(*) from jsonb_object_keys(ans)) >= 5) full_days
        from quiz_day where user_id = p_uid and day >= p_ws and day < p_ws + 7),
  x as (select coalesce(sum(amt), 0) xp, count(distinct (ts at time zone 'Asia/Karachi')::date) days from xp_log, b where user_id = p_uid and ts >= b.s and ts < b.e)
  select jsonb_build_object(
    'charts', (select count(*) from a), 'tp', (select count(*) from a where outcome = 'tp'), 'sl', (select count(*) from a where outcome = 'sl'),
    'open', (select count(*) from a where outcome = 'open'), 'r', (select round(coalesce(sum(points), 0), 1) from a),
    'avg_rr', (select round(avg(tp / sl), 1) from a), 'buys', (select count(*) from a where side = 'buy'), 'sells', (select count(*) from a where side = 'sell'),
    'best', (select max(points) from a), 'answered', q.answered, 'right', q.right_n, 'quiz_days', q.full_days, 'xp', x.xp, 'days', x.days)
  from q, x
$$;

create or replace function public.get_week_report(p_back int default 1) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ws date := pk_week(pk_today()) - 7 * greatest(0, least(coalesce(p_back, 1), 12)); m league_members; rk int; n int; p profiles;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into p from profiles where id = auth.uid();
  select * into m from league_members where week = ws and user_id = auth.uid();
  if found then
    with g as (select lm.user_id, coalesce((select sum(amt) from xp_log x where x.user_id = lm.user_id and x.ts >= ws::timestamp at time zone 'Asia/Karachi' and x.ts < (ws + 7)::timestamp at time zone 'Asia/Karachi'), 0) wxp
               from league_members lm where lm.week = ws and lm.tier = m.tier and lm.grp = m.grp)
    select (select count(*) + 1 from g g2 where g2.wxp > g1.wxp), (select count(*) from g) into rk, n from g g1 where g1.user_id = auth.uid();
  end if;
  return jsonb_build_object('week', ws, 'end', ws + 6, 'name', p.display_name, 'streak', p.streak, 'best_streak', p.best_streak,
    'level', qa_level(p.xp), 'now', qa_week_stats(auth.uid(), ws), 'prev', qa_week_stats(auth.uid(), ws - 7),
    'league', case when m.user_id is null then null else jsonb_build_object('tier', m.tier, 'rank', rk, 'size', n) end);
end $$;

-- ---------- grants + jobs ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_leaderboard(text,int), public.get_push_key(), public.get_academy_cert(text), public.get_gold_brief() to anon, authenticated;
grant execute on function public.get_today_challenges(), public.submit_attempt(int,text,numeric,numeric),
  public.get_my_stats(), public.update_profile(text,text,boolean), public.get_streak(),
  public.save_push_sub(text,text,text), public.del_push_sub(text),
  public.get_level(), public.claim_certificate(text), public.get_quiz(), public.answer_quiz(int,int), public.get_league(),
  public.join_batch(text), public.get_batch_board(), public.get_battle(), public.get_week_report(int) to authenticated;
grant execute on function public.qa_push_result_jobs(), public.qa_push_remind_jobs() to service_role;

select cron.unschedule('qa-battle') where exists (select 1 from cron.job where jobname = 'qa-battle');
select cron.schedule('qa-battle', '10 19 * * 0', 'select public.qa_battle_close()');   -- Monday 00:10 PKT

select (select string_agg(code || ' = batch ' || batch, ', ') from batch_codes) codes, (select count(*) from cron.job where jobname like 'qa-%') jobs,
  (select get_gold_brief()::text) brief;
