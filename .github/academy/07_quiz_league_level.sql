-- QFT Academy v5 (9 Dec 2026), phase 2 of the "come back daily" plan:
-- XP + levels + certificate at Level 10, daily 5-question quiz with spaced repetition (SMC course question bank), weekly leagues.
-- XP: chart taken +10, chart hits TP +10, quiz answer +2 right / +1 wrong, all 5 done +5. Level n needs 25*n*(n-1) XP (Level 10 = 2,250 XP).

alter table public.profiles
  add column if not exists xp int not null default 0,
  add column if not exists tier int not null default 0,       -- 0 Bronze, 1 Silver, 2 Gold, 3 Platinum, 4 Diamond
  add column if not exists league_note text;

create table if not exists public.xp_log (id bigserial primary key, user_id uuid not null references public.profiles(id) on delete cascade,
  ts timestamptz not null default now(), src text not null, amt int not null);
create index if not exists xp_log_user_ts on public.xp_log(user_id, ts);
create table if not exists public.quiz_key (qid int primary key, c int not null);
create table if not exists public.quiz_prog (user_id uuid not null references public.profiles(id) on delete cascade, qid int not null,
  box int not null default 0, due date not null, seen int not null default 0, right_n int not null default 0, primary key (user_id, qid));
create table if not exists public.quiz_day (user_id uuid not null references public.profiles(id) on delete cascade, day date not null,
  qids int[] not null, ans jsonb not null default '{}'::jsonb, primary key (user_id, day));
create table if not exists public.league_members (week date not null, user_id uuid not null references public.profiles(id) on delete cascade,
  tier int not null, grp int not null, primary key (week, user_id));
create table if not exists public.league_done (week date primary key, at timestamptz not null default now());
create table if not exists public.academy_certs (id text primary key, user_id uuid unique not null references public.profiles(id) on delete cascade,
  name text not null, issued date not null, level int not null, charts int not null, created_at timestamptz not null default now());
alter table public.xp_log enable row level security; alter table public.quiz_key enable row level security; alter table public.quiz_prog enable row level security;
alter table public.quiz_day enable row level security; alter table public.league_members enable row level security; alter table public.league_done enable row level security;
alter table public.academy_certs enable row level security;
revoke all on public.xp_log, public.quiz_key, public.quiz_prog, public.quiz_day, public.league_members, public.league_done, public.academy_certs from anon, authenticated;

-- answer key of data/smc-exam-en.json (qid = lesson index * 100 + question index)
insert into public.quiz_key(qid, c) values (0,0),(1,0),(2,0),(3,0),(4,0),(5,0),(6,0),(7,0),(8,0),(9,0),(10,0),(11,0),(100,0),(101,0),(102,0),(103,0),(104,0),(105,0),(106,0),(107,0),(108,0),(109,0),(110,0),(111,0),(200,0),(201,0),(202,0),(203,0),(204,0),(205,0),(206,0),(207,0),(208,0),(209,0),(210,0),(300,0),(301,0),(302,0),(303,0),(304,0),(305,0),(306,0),(307,0),(308,0),(309,0),(310,0),(311,0),(312,0),(313,0),(400,0),(401,0),(402,0),(403,0),(404,0),(405,0),(406,0),(407,0),(408,0),(500,0),(501,0),(502,0),(503,0),(504,0),(505,0),(506,0),(507,0),(508,0),(600,0),(601,0),(602,0),(603,0),(604,0),(605,0),(606,0),(607,0),(608,0),(609,0),(700,0),(701,0),(702,0),(703,0),(704,0),(705,0),(706,0),(707,0),(708,0),(800,0),(801,0),(802,0),(803,0),(804,0),(805,0),(806,0),(807,0),(808,0),(900,0),(901,0),(902,0),(903,0),(904,0),(905,0),(906,0),(907,0),(1000,0),(1001,0),(1002,0),(1003,0),(1004,0),(1005,0),(1006,0),(1007,0),(1008,0),(1009,0),(1100,0),(1101,0),(1102,0),(1103,0),(1104,0),(1105,0),(1106,0),(1107,0),(1108,0),(1200,0),(1201,0),(1202,0),(1203,0),(1204,0),(1205,0),(1206,0),(1207,0),(1208,0),(1300,0),(1301,0),(1302,0),(1303,0),(1304,0),(1305,0),(1306,0),(1307,0),(1308,0),(1400,0),(1401,0),(1402,0),(1403,0),(1404,0),(1405,0),(1406,0),(1407,0),(1408,0),(1409,0),(1410,0),(1411,0),(1500,0),(1501,0),(1502,0),(1503,0),(1504,0),(1505,0),(1506,0),(1507,0),(1508,0),(1600,0),(1601,0),(1602,0),(1603,0),(1604,0),(1605,0),(1606,0),(1607,0),(1608,0),(1609,0),(1700,0),(1701,0),(1702,0),(1703,0),(1704,0),(1705,0),(1706,0),(1707,0),(1708,0),(1800,0),(1801,0),(1802,0),(1803,0),(1804,0),(1805,0),(1806,0),(1807,0),(1900,0),(1901,0),(1902,0),(1903,0),(1904,0),(1905,0),(1906,0),(2000,0),(2001,0),(2002,0),(2003,0),(2004,0),(2005,0),(2006,0),(2007,0),(2100,0),(2101,0),(2102,0),(2103,0),(2104,0),(2105,0),(2106,0),(2107,0),(2108,0),(2200,0),(2201,0),(2202,0),(2203,0),(2204,0),(2205,0),(2206,0),(2207,0),(2208,0),(2300,0),(2301,0),(2302,0),(2303,0),(2304,0),(2305,0),(2306,0),(2307,0),(2308,0),(2309,0),(2310,0),(2400,0),(2401,0),(2402,0),(2403,0),(2404,0),(2405,0),(2406,0),(2407,0),(2408,0),(2500,0),(2501,0),(2502,0),(2503,0),(2504,0),(2505,0),(2506,0),(2507,0),(2508,0),(2509,0),(2600,0),(2601,0),(2602,0),(2603,0),(2604,0),(2605,0),(2606,0),(2607,0),(2608,0),(2609,0),(2700,0),(2701,0),(2702,0),(2703,0),(2704,0),(2705,0),(2706,0),(2707,0),(2708,0),(2800,0),(2801,0),(2802,0),(2803,0),(2804,0),(2805,0),(2806,0),(2807,0),(2808,0),(2900,0),(2901,0),(2902,0),(2903,0),(2904,0),(2905,0),(2906,0),(2907,0),(3000,0),(3001,0),(3002,0),(3003,0),(3004,0),(3005,0),(3006,0),(3007,0),(3008,0),(3100,0),(3101,0),(3102,0),(3103,0),(3104,0),(3105,0),(3106,0),(3107,0),(3108,0),(3200,0),(3201,0),(3202,0),(3203,0),(3204,0),(3205,0),(3206,0),(3207,0),(3208,0),(3209,0),(3300,0),(3301,0),(3302,0),(3303,0),(3304,0),(3305,0),(3306,0),(3307,0),(3308,0),(3400,0),(3401,0),(3402,0),(3403,0),(3404,0),(3405,0),(3406,0),(3407,0),(3408,0),(3500,0),(3501,0),(3502,0),(3503,0),(3504,0),(3505,0),(3506,0),(3507,0),(3600,0),(3601,0),(3602,0),(3603,0),(3604,0),(3605,0),(3606,0),(3607,0),(3608,0),(3700,0),(3701,0),(3702,0),(3703,0),(3704,0),(3705,0),(3706,0),(3707,0),(3708,0) on conflict (qid) do update set c = excluded.c;

create or replace function public.pk_week(d date) returns date language sql immutable as $$ select d - (extract(isodow from d)::int - 1) $$;
create or replace function public.qa_level(x int) returns int language sql immutable as $$ select greatest(1, floor((1 + sqrt(1 + 4 * greatest(x, 0) / 25.0)) / 2)::int) $$;
create or replace function public.qa_level_xp(n int) returns int language sql immutable as $$ select 25 * n * (n - 1) $$;

-- add XP and make sure the user is in this week's league
create or replace function public.qa_xp(p_uid uuid, p_amt int, p_src text) returns void
language plpgsql security definer set search_path = public as $$
declare w date := pk_week(pk_today()); t int; g int;
begin
  if p_amt <= 0 then return; end if;
  insert into xp_log(user_id, src, amt) values (p_uid, p_src, p_amt);
  update profiles set xp = xp + p_amt where id = p_uid returning tier into t;
  if not exists (select 1 from league_members where week = w and user_id = p_uid) then
    select grp into g from league_members where week = w and tier = t group by grp having count(*) < 30 order by grp limit 1;
    if g is null then select coalesce(max(grp), 0) + 1 into g from league_members where week = w and tier = t; end if;
    insert into league_members(week, user_id, tier, grp) values (w, p_uid, t, g) on conflict do nothing;
  end if;
end $$;

-- v3 resolve + 10 XP when a trade hits TP
create or replace function public.qa_resolve(p_attempt bigint) returns void
language plpgsql security definer set search_path = public as $$
declare a attempts; c challenges; r record; i int := 0; e numeric; done boolean := false; lastc bigint;
begin
  select * into a from attempts where id = p_attempt; if not found or a.outcome <> 'open' then return; end if;
  select * into c from challenges where id = a.challenge_id; e := c.entry;
  lastc := (extract(epoch from now()) * 1000)::bigint - 900000;
  for r in select h, l from kl15 where t >= c.cut and t <= lastc order by t loop
    i := i + 1;
    if a.side = 'buy' then
      if r.l <= e - a.sl then update attempts set outcome='sl', bars=i, points=-1 where id=a.id; done := true; exit; end if;
      if r.h >= e + a.tp then update attempts set outcome='tp', bars=i, points=round(a.tp/a.sl,1) where id=a.id; perform qa_xp(a.user_id, 10, 'tp'); done := true; exit; end if;
    else
      if r.h >= e + a.sl then update attempts set outcome='sl', bars=i, points=-1 where id=a.id; done := true; exit; end if;
      if r.l <= e - a.tp then update attempts set outcome='tp', bars=i, points=round(a.tp/a.sl,1) where id=a.id; perform qa_xp(a.user_id, 10, 'tp'); done := true; exit; end if;
    end if;
  end loop;
  if not done then update attempts set bars = i where id = a.id; end if;
end $$;

-- v4 submit + 10 XP per chart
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
  perform qa_xp(auth.uid(), 10, 'chart');
  perform qa_resolve(aid);
  update attempts set notified = true where id = aid and outcome <> 'open';
  perform qa_streak_hit(auth.uid(), pk_today());
  return get_today_challenges();
exception when unique_violation then raise exception 'You have already answered this chart';
end $$;

-- level, XP and certificate status
create or replace function public.get_level() returns jsonb
language plpgsql security definer set search_path = public as $$
declare p profiles; lv int; ch int; cert academy_certs;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  select * into p from profiles where id = auth.uid();
  lv := qa_level(p.xp);
  select count(*) into ch from attempts where user_id = p.id;
  select * into cert from academy_certs where user_id = p.id;
  return jsonb_build_object('xp', p.xp, 'level', lv, 'cur', qa_level_xp(lv), 'next', qa_level_xp(lv + 1), 'charts', ch,
    'name', p.display_name, 'eligible', lv >= 10 and ch >= 40, 'cert', cert.id, 'cert_name', cert.name, 'cert_date', cert.issued);
end $$;

create or replace function public.claim_certificate(p_name text) returns text
language plpgsql security definer set search_path = public as $$
declare p profiles; n text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'); ch int; cid text; old text;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select id into old from academy_certs where user_id = auth.uid(); if old is not null then return old; end if;
  select * into p from profiles where id = auth.uid();
  select count(*) into ch from attempts where user_id = p.id;
  if qa_level(p.xp) < 10 or ch < 40 then raise exception 'Reach Level 10 and take at least 40 charts first'; end if;
  if length(n) < 3 or length(n) > 60 or n !~ '^[[:alpha:] .''-]+$' then raise exception 'Please type your full name (letters only)'; end if;
  loop
    cid := 'QFTA-' || upper(substr(md5(random()::text || clock_timestamp()::text || p.id::text), 1, 4)) || '-' || upper(substr(md5(random()::text), 1, 4));
    exit when not exists (select 1 from academy_certs where id = cid);
  end loop;
  insert into academy_certs(id, user_id, name, issued, level, charts) values (cid, p.id, n, pk_today(), qa_level(p.xp), ch);
  return cid;
end $$;

create or replace function public.get_academy_cert(p_id text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', id, 'name', name, 'issued', issued, 'level', level, 'charts', charts) from academy_certs where id = upper(trim(p_id))
$$;

-- daily quiz: 5 questions, wrong ones come back tomorrow, right ones after 3, 7, 14, 30, 60 days
create or replace function public.get_quiz() returns jsonb
language plpgsql security definer set search_path = public as $$
declare t date := pk_today(); d quiz_day; q int[];
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  select * into d from quiz_day where user_id = auth.uid() and day = t;
  if not found then
    select array_agg(qid) into q from (
      select qid from (select qid, 0 k, due, box from quiz_prog where user_id = auth.uid() and due <= t
                       union all select qk.qid, 1, null, null from quiz_key qk where not exists (select 1 from quiz_prog p where p.user_id = auth.uid() and p.qid = qk.qid)) x
      order by k, due nulls last, box nulls last, qid limit 5) y;
    if q is null or array_length(q, 1) < 5 then
      select array_agg(qid) into q from (select qid from quiz_prog where user_id = auth.uid() order by due, qid limit 5) z;
    end if;
    insert into quiz_day(user_id, day, qids) values (auth.uid(), t, q) returning * into d;
  end if;
  return jsonb_build_object('day', d.day, 'qids', to_jsonb(d.qids), 'ans', d.ans,
    'done', (select count(*) from jsonb_object_keys(d.ans)) >= array_length(d.qids, 1),
    'learned', (select count(*) from quiz_prog where user_id = auth.uid() and box >= 3), 'total', (select count(*) from quiz_key));
end $$;

create or replace function public.answer_quiz(p_qid int, p_choice int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t date := pk_today(); d quiz_day; k int; ok boolean; nb int; gain int; done boolean; rn int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into d from quiz_day where user_id = auth.uid() and day = t for update;
  if not found or not (p_qid = any(d.qids)) then raise exception 'This question is not in today''s set'; end if;
  select c into k from quiz_key where qid = p_qid;
  if d.ans ? p_qid::text then return jsonb_build_object('ok', (d.ans -> p_qid::text ->> 'ok')::boolean, 'c', k, 'again', true); end if;
  ok := p_choice = k;
  update quiz_day set ans = ans || jsonb_build_object(p_qid::text, jsonb_build_object('ch', p_choice, 'ok', ok)) where user_id = auth.uid() and day = t returning * into d;
  insert into quiz_prog(user_id, qid, box, due, seen, right_n) values (auth.uid(), p_qid, case when ok then 1 else 0 end, t + case when ok then 3 else 1 end, 1, case when ok then 1 else 0 end)
  on conflict (user_id, qid) do update set
    box = case when ok then least(quiz_prog.box + 1, 5) else 0 end,
    due = t + case when ok then (array[3,7,14,30,60])[least(quiz_prog.box + 1, 5)] else 1 end,
    seen = quiz_prog.seen + 1, right_n = quiz_prog.right_n + case when ok then 1 else 0 end;
  gain := case when ok then 2 else 1 end;
  perform qa_xp(auth.uid(), gain, 'quiz');
  done := (select count(*) from jsonb_object_keys(d.ans)) >= array_length(d.qids, 1);
  if done then perform qa_xp(auth.uid(), 5, 'quiz_done'); gain := gain + 5; perform qa_streak_hit(auth.uid(), t); end if;
  select count(*) into rn from jsonb_each(d.ans) where (value ->> 'ok')::boolean;
  return jsonb_build_object('ok', ok, 'c', k, 'gain', gain, 'done', done, 'right', rn);
end $$;

-- weekly league (Mon 00:00 to Sun 24:00 PKT): groups of up to 30 in each tier; top 7 go up, bottom 5 go down in groups of 15+
create or replace function public.get_league() returns jsonb
language plpgsql security definer set search_path = public as $$
declare w date := pk_week(pk_today()); m league_members; p profiles; rows jsonb; n int; ws timestamptz;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  select * into p from profiles where id = auth.uid();
  if p.league_note is not null then update profiles set league_note = null where id = p.id; end if;
  ws := w::timestamp at time zone 'Asia/Karachi';
  select * into m from league_members where week = w and user_id = p.id;
  if not found then
    return jsonb_build_object('joined', false, 'tier', p.tier, 'note', p.league_note, 'ends', extract(epoch from (ws + interval '7 days')) * 1000);
  end if;
  select count(*) into n from league_members where week = w and tier = m.tier and grp = m.grp;
  select jsonb_agg(r order by r.rank) into rows from (
    select row_number() over (order by coalesce(x.wxp, 0) desc, lm.user_id = p.id desc, pr.created_at) rank,
           case when pr.show_on_board or pr.id = p.id then pr.display_name else 'Trader ' || upper(left(pr.id::text, 4)) end name,
           coalesce(x.wxp, 0) xp, pr.id = p.id me
    from league_members lm join profiles pr on pr.id = lm.user_id
    left join (select user_id, sum(amt) wxp from xp_log where ts >= ws group by user_id) x on x.user_id = lm.user_id
    where lm.week = w and lm.tier = m.tier and lm.grp = m.grp) r;
  return jsonb_build_object('joined', true, 'tier', m.tier, 'grp', m.grp, 'size', n, 'rows', rows, 'note', p.league_note,
    'up', case when m.tier < 4 then 7 else 0 end, 'down', case when m.tier > 0 and n >= 15 then 5 else 0 end,
    'ends', extract(epoch from (ws + interval '7 days')) * 1000);
end $$;

create or replace function public.qa_league_rollover() returns int
language plpgsql security definer set search_path = public as $$
declare w date := pk_week(pk_today()) - 7; ws timestamptz := (pk_week(pk_today()) - 7)::timestamp at time zone 'Asia/Karachi'; r record; k int := 0;
begin
  if exists (select 1 from league_done where week = w) then return 0; end if;
  for r in
    select lm.user_id, lm.tier, rank() over (partition by lm.tier, lm.grp order by coalesce(x.wxp, 0) desc) rk,
           count(*) over (partition by lm.tier, lm.grp) n, coalesce(x.wxp, 0) wxp
    from league_members lm left join (select user_id, sum(amt) wxp from xp_log where ts >= ws and ts < ws + interval '7 days' group by user_id) x on x.user_id = lm.user_id
    where lm.week = w
  loop
    if r.rk <= 7 and r.tier < 4 and r.wxp > 0 then update profiles set tier = r.tier + 1, league_note = 'up:' || (r.tier + 1) || ':' || r.rk where id = r.user_id;
    elsif r.n >= 15 and r.rk > r.n - 5 and r.tier > 0 then update profiles set tier = r.tier - 1, league_note = 'down:' || (r.tier - 1) || ':' || r.rk where id = r.user_id;
    else update profiles set league_note = 'stay:' || r.tier || ':' || r.rk where id = r.user_id; end if;
    k := k + 1;
  end loop;
  insert into league_done(week) values (w);
  return k;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_leaderboard(text,int), public.get_push_key(), public.get_academy_cert(text) to anon, authenticated;
grant execute on function public.get_today_challenges(), public.submit_attempt(int,text,numeric,numeric),
  public.get_my_stats(), public.update_profile(text,text,boolean), public.get_streak(),
  public.save_push_sub(text,text,text), public.del_push_sub(text),
  public.get_level(), public.claim_certificate(text), public.get_quiz(), public.answer_quiz(int,int), public.get_league() to authenticated;
grant execute on function public.qa_push_result_jobs(), public.qa_push_remind_jobs() to service_role;

-- backfill XP from past charts (10 per chart, 10 more per TP) and place this week's active users in a league
do $b$ begin
  if not exists (select 1 from public.xp_log) then
    insert into public.xp_log(user_id, ts, src, amt) select user_id, created_at, 'chart', 10 from public.attempts;
    insert into public.xp_log(user_id, ts, src, amt) select user_id, created_at, 'tp', 10 from public.attempts where outcome = 'tp';
    update public.profiles p set xp = coalesce((select sum(amt) from public.xp_log x where x.user_id = p.id), 0);
    insert into public.league_members(week, user_id, tier, grp)
      select distinct public.pk_week(public.pk_today()), user_id, 0, 1 from public.xp_log
      where ts >= public.pk_week(public.pk_today())::timestamp at time zone 'Asia/Karachi' on conflict do nothing;
  end if;
end $b$;

select cron.unschedule('qa-league') where exists (select 1 from cron.job where jobname = 'qa-league');
select cron.schedule('qa-league', '5 19 * * 0', 'select public.qa_league_rollover()');   -- Monday 00:05 PKT

select (select count(*) from quiz_key) questions, (select count(*) from xp_log) xp_rows, (select max(xp) from profiles) top_xp,
  (select count(*) from league_members) in_league, (select count(*) from cron.job where jobname like 'qa-%') jobs;
