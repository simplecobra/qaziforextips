-- QFT Academy v4 (9 Dec 2026): daily streak, streak shields and web-push result alerts (phase 1 of the "come back daily" plan).
-- Streak = active days. Saturday and Sunday never break a streak (market closed); a missed weekday breaks it unless a shield covers it.
-- A shield is earned free at every 7-day step (max 2 held). Nothing can be bought.

alter table public.profiles
  add column if not exists streak int not null default 0,
  add column if not exists best_streak int not null default 0,
  add column if not exists last_day date,
  add column if not exists shields int not null default 0;

alter table public.attempts add column if not exists notified boolean not null default false;
update public.attempts set notified = true where outcome <> 'open' and notified = false;

create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  p256dh text not null, auth text not null,
  last_remind date,
  created_at timestamptz not null default now());
alter table public.push_subs enable row level security;

create table if not exists public.push_keys (
  id int primary key default 1 check (id = 1),
  public_key text not null, private_key text not null,
  subject text not null default 'mailto:qaziforextips@gmail.com');
alter table public.push_keys enable row level security;
revoke all on public.push_subs, public.push_keys from anon, authenticated;
grant all on public.push_subs, public.push_keys to service_role;

-- weekdays strictly between two dates (the days that would break a streak)
create or replace function public.qa_missed(a date, b date) returns int
language sql immutable as $$
  select count(*)::int from generate_series(a + 1, b - 1, interval '1 day') d where extract(isodow from d) < 6
$$;

-- record one active day for a user and move the streak
create or replace function public.qa_streak_hit(p_uid uuid, p_day date) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p profiles; m int; used int := 0; earned boolean := false;
begin
  select * into p from profiles where id = p_uid for update;
  if not found then return jsonb_build_object('new', false); end if;
  if p.last_day is not null and p_day <= p.last_day then return jsonb_build_object('new', false, 'streak', p.streak); end if;
  if p.last_day is null then p.streak := 1;
  else
    m := qa_missed(p.last_day, p_day);
    if m = 0 then p.streak := p.streak + 1;
    elsif m <= p.shields then p.shields := p.shields - m; used := m; p.streak := p.streak + 1;
    else p.streak := 1; end if;
  end if;
  if p.streak % 7 = 0 and p.shields < 2 then p.shields := p.shields + 1; earned := true; end if;
  p.best_streak := greatest(p.best_streak, p.streak);
  update profiles set streak = p.streak, best_streak = p.best_streak, shields = p.shields, last_day = p_day where id = p_uid;
  return jsonb_build_object('new', true, 'streak', p.streak, 'used', used, 'earned', earned,
    'milestone', p.streak in (3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365));
end $$;

-- what the dashboard shows
create or replace function public.get_streak() returns jsonb
language plpgsql security definer set search_path = public as $$
declare p profiles; t date := pk_today(); m int := 0; alive boolean; mon date; wk jsonb;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  select * into p from profiles where id = auth.uid();
  if p.last_day is not null then m := qa_missed(p.last_day, t); end if;
  alive := p.last_day is not null and m <= p.shields;
  mon := t - (extract(isodow from t)::int - 1);
  select jsonb_agg(jsonb_build_object('d', d::date, 'on', exists (
           select 1 from attempts a where a.user_id = p.id and (a.created_at at time zone 'Asia/Karachi')::date = d::date)) order by d)
    into wk from generate_series(mon, mon + 6, interval '1 day') d;
  return jsonb_build_object('streak', case when alive then p.streak else 0 end, 'best', p.best_streak, 'shields', p.shields,
    'today_done', p.last_day = t, 'alive', alive, 'shield_needed', case when alive then m else 0 end,
    'weekday', extract(isodow from t) < 6, 'today', t, 'week', wk);
end $$;

-- the trade itself (same as v3) + one streak hit for today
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
  update attempts set notified = true where id = aid and outcome <> 'open';   -- solved instantly: the user already sees it
  perform qa_streak_hit(auth.uid(), pk_today());
  return get_today_challenges();
exception when unique_violation then raise exception 'You have already answered this chart';
end $$;

-- push subscriptions
create or replace function public.save_push_sub(p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000 then raise exception 'bad endpoint'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  insert into push_subs(endpoint, user_id, p256dh, auth) values (p_endpoint, auth.uid(), p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
  return true;
end $$;
create or replace function public.del_push_sub(p_endpoint text) returns boolean
language sql security definer set search_path = public as $$
  delete from push_subs where endpoint = p_endpoint and user_id = auth.uid() returning true
$$;
create or replace function public.get_push_key() returns text
language sql stable security definer set search_path = public as $$ select public_key from push_keys where id = 1 $$;

-- jobs for the qa-push edge function (service role only). Rows are marked as sent when picked.
create or replace function public.qa_push_result_jobs() returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb;
begin
  with r as (update attempts set notified = true where notified = false and outcome <> 'open' returning user_id, challenge_id, outcome, points),
  u as (select r.user_id, count(*) n, count(*) filter (where outcome = 'tp') tp, count(*) filter (where outcome = 'sl') sl, sum(points) pts,
          min(c.slot) as slot, min(c.day) as dday from r join challenges c on c.id = r.challenge_id group by r.user_id)
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'tag', 'qa-result', 'url', '/academy-dashboard.html?src=push',
    'title', case when u.n = 1 and u.tp = 1 then '🎯 TP hit! +' || trim(to_char(u.pts, 'FM990.0')) || 'R'
                  when u.n = 1 then '🛑 SL hit (-1R)'
                  else '📊 ' || u.n || ' trades closed: ' || u.tp || ' TP, ' || u.sl || ' SL' end,
    'body', case when u.n = 1 then 'Your chart ' || u.slot || ' (' || to_char(u.dday, 'DD Mon') || ') has a result. See how price moved, then take today''s 3 new charts.'
                 else 'Total ' || case when u.pts >= 0 then '+' else '' end || trim(to_char(u.pts, 'FM990.0')) || 'R. See what happened and take today''s 3 new charts.' end)), '[]'::jsonb)
    into out from u join push_subs s on s.user_id = u.user_id;
  return out;
end $$;

-- 8 PM PKT weekday reminder for subscribers who have not been active today (once a day)
create or replace function public.qa_push_remind_jobs() returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb; t date := pk_today();
begin
  if extract(isodow from t) >= 6 then return '[]'::jsonb; end if;
  with s as (update push_subs ps set last_remind = t from profiles p
             where p.id = ps.user_id and (ps.last_remind is null or ps.last_remind < t) and (p.last_day is null or p.last_day < t)
             returning ps.endpoint, ps.p256dh, ps.auth, p.streak, p.shields, p.last_day)
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth, 'tag', 'qa-streak', 'url', '/academy-dashboard.html?src=remind',
    'title', case when last_day is not null and qa_missed(last_day, t) <= shields and streak > 0 then '🔥 Keep your ' || streak || '-day streak' else '📈 Today''s 3 Gold charts are waiting' end,
    'body', case when last_day is not null and qa_missed(last_day, t) <= shields and streak > 0 and qa_missed(last_day, t + 1) > shields
                 then 'Take one chart before midnight or your streak ends. It takes 2 minutes.'
                 else 'Read the chart, set your SL and TP, and grow your streak. It takes 2 minutes.' end)), '[]'::jsonb)
    into out from s;
  return out;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_leaderboard(text,int), public.get_push_key() to anon, authenticated;
grant execute on function public.get_today_challenges(), public.submit_attempt(int,text,numeric,numeric),
  public.get_my_stats(), public.update_profile(text,text,boolean), public.get_streak(),
  public.save_push_sub(text,text,text), public.del_push_sub(text) to authenticated;
grant execute on function public.qa_push_result_jobs(), public.qa_push_remind_jobs() to service_role;

-- backfill streaks from past activity (replays every active day in order)
update public.profiles set streak = 0, best_streak = 0, last_day = null, shields = 0;
do $$ declare r record; begin
  for r in select distinct user_id, (created_at at time zone 'Asia/Karachi')::date d from public.attempts order by user_id, d loop
    perform public.qa_streak_hit(r.user_id, r.d);
  end loop;
end $$;

-- schedule the push sender (edge function qa-push, deployed with JWT check off): results 5 min after each hourly refresh, reminder 8 PM PKT on weekdays
select cron.unschedule('qa-push-results') where exists (select 1 from cron.job where jobname = 'qa-push-results');
select cron.unschedule('qa-push-remind') where exists (select 1 from cron.job where jobname = 'qa-push-remind');
select cron.schedule('qa-push-results', '22 * * * *', $c$select extensions.http_post('https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=results', '{}', 'application/json')$c$);
select cron.schedule('qa-push-remind', '0 15 * * 1-5', $c$select extensions.http_post('https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=remind', '{}', 'application/json')$c$);

select (select count(*) from profiles where streak > 0) with_streak, (select max(best_streak) from profiles) best,
  (select count(*) from attempts where notified = false) pending, (select count(*) from cron.job where jobname like 'qa-%') jobs;
