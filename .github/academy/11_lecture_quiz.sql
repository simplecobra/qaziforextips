-- QFT Academy v7 (10 Dec 2026): PAM lecture quizzes + admin panel.
-- Each lecture has a question bank. A student of a batch gets 20 random questions (options shuffled per student)
-- while the lecture is open (default 48 hours from the schedule time). A wrong answer shows the 2-minute window
-- of the YouTube video where the answer is taught; the student can try again.
-- Marks per question by the try on which it was answered right: settings 'pts' (default [1,1,0.5,0] = 1st/2nd full,
-- 3rd half, 4th and later zero). Pass = 50% (10 of 20). Two failed (or missed) basic quizzes = not eligible for Advance.
-- All tables locked (RLS on, no policies); everything goes through SECURITY DEFINER functions.

create table if not exists public.lq_lectures (
  code text primary key, stage text not null check (stage in ('basic','advance')), ord int not null,
  video text not null, title_en text not null, title_ur text not null default '', dur int not null default 0);
create table if not exists public.lq_questions (
  id text primary key, code text not null references public.lq_lectures(code) on delete cascade,
  s int not null, e int not null, level text not null default 'medium',
  q_ur text not null, o_ur jsonb not null, q_en text not null, o_en jsonb not null, c int not null check (c between 0 and 3));
create index if not exists lq_questions_code on public.lq_questions(code);
create table if not exists public.lq_schedule (
  batch int not null, code text not null references public.lq_lectures(code) on delete cascade,
  opens_at timestamptz not null, hours int not null default 48, primary key (batch, code));
create table if not exists public.pam_students (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  broker_name text not null, broker text not null default '', account text not null unique, phone text not null default '',
  batch int not null, verified boolean not null default false, blocked boolean not null default false,
  via text not null default 'link', created_at timestamptz not null default now());
create table if not exists public.lq_attempts (
  user_id uuid not null references public.profiles(id) on delete cascade, batch int not null,
  code text not null references public.lq_lectures(code) on delete cascade,
  qids text[] not null, perm jsonb not null,          -- perm[i] = shuffled order of option indexes for qids[i]
  tries jsonb not null default '{}'::jsonb,           -- {qid: number of tries}
  pts jsonb not null default '{}'::jsonb,             -- {qid: marks} for questions answered right
  started_at timestamptz not null default now(), submitted_at timestamptz,
  primary key (user_id, code));
create table if not exists public.lq_admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.lq_settings (k text primary key, v jsonb not null);
alter table public.lq_lectures enable row level security; alter table public.lq_questions enable row level security;
alter table public.lq_schedule enable row level security; alter table public.pam_students enable row level security;
alter table public.lq_attempts enable row level security; alter table public.lq_admins enable row level security;
alter table public.lq_settings enable row level security;
revoke all on public.lq_lectures, public.lq_questions, public.lq_schedule, public.pam_students, public.lq_attempts, public.lq_admins, public.lq_settings from anon, authenticated;
insert into public.lq_settings(k, v) values ('pts', '[1,1,0.5,0]'::jsonb), ('pass', '50'::jsonb), ('nq', '20'::jsonb), ('max_fails', '2'::jsonb)
  on conflict (k) do nothing;
-- the owner (Dr. Qazi) is the admin; more admins can be added to lq_admins
insert into public.lq_admins(user_id) select id from auth.users where lower(email) in ('qaziforextips@gmail.com') on conflict do nothing;

create or replace function public.lq_is_admin() returns boolean
language sql stable security definer set search_path = public as $$ select exists(select 1 from lq_admins where user_id = auth.uid()) $$;

create or replace function public.lq_set(p text) returns jsonb language sql stable security definer set search_path = public as $$ select v from lq_settings where k = p $$;

-- score of one attempt (marks of answered questions)
create or replace function public.lq_score(a lq_attempts) returns numeric language sql immutable as $$
  select coalesce(sum((value)::text::numeric), 0) from jsonb_each(a.pts) $$;

-- link the logged-in account to a PAM batch (used by account-number sign-up too, through the edge function)
create or replace function public.pam_link(p_code text, p_account text, p_name text, p_broker text, p_phone text default '') returns jsonb
language plpgsql security definer set search_path = public as $$
declare b int; acc text := regexp_replace(coalesce(p_account, ''), '\s', '', 'g'); nm text := btrim(coalesce(p_name, ''));
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select batch into b from batch_codes where code = upper(btrim(coalesce(p_code, ''))) and active;
  if b is null then raise exception 'This batch code is not valid'; end if;
  if acc !~ '^[0-9A-Za-z-]{4,20}$' then raise exception 'Enter your broker account number'; end if;
  if length(nm) < 3 or length(nm) > 60 then raise exception 'Enter your full name as on your broker account'; end if;
  if exists(select 1 from pam_students where account = acc and user_id <> auth.uid()) then raise exception 'This account number is already registered'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  insert into pam_students(user_id, broker_name, broker, account, phone, batch)
    values (auth.uid(), nm, left(btrim(coalesce(p_broker, '')), 40), acc, left(btrim(coalesce(p_phone, '')), 20), b)
    on conflict (user_id) do update set broker_name = excluded.broker_name, broker = excluded.broker, account = excluded.account,
      phone = excluded.phone, batch = excluded.batch, verified = case when pam_students.account = excluded.account and pam_students.broker_name = excluded.broker_name then pam_students.verified else false end;
  update profiles set batch = b, is_pam = true where id = auth.uid();
  return jsonb_build_object('batch', b);
end $$;

-- student's overview: their PAM record and every lecture of the course with its state
create or replace function public.lq_overview() returns jsonb
language plpgsql security definer set search_path = public as $$
declare st pam_students; pass numeric := lq_set('pass')::text::numeric; nq int := lq_set('nq')::text::int; rows jsonb;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into st from pam_students where user_id = auth.uid();
  if st.user_id is null then return jsonb_build_object('joined', false); end if;
  select jsonb_agg(x order by x.stage_o, x.ord) into rows from (
    select l.code, l.stage, case l.stage when 'basic' then 0 else 1 end stage_o, l.ord, l.video, l.title_en, l.title_ur,
           s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at,
           case when s.opens_at is null then 'unscheduled' when now() < s.opens_at then 'upcoming'
                when now() < s.opens_at + make_interval(hours => s.hours) then 'open' else 'closed' end state,
           a.started_at is not null started, a.submitted_at, case when a.user_id is null then null else lq_score(a) end score,
           least(nq, (select count(*) from lq_questions q where q.code = l.code))::int total
    from lq_lectures l left join lq_schedule s on s.batch = st.batch and s.code = l.code
    left join lq_attempts a on a.user_id = auth.uid() and a.code = l.code) x;
  return jsonb_build_object('joined', true, 'batch', st.batch, 'name', st.broker_name, 'account', st.account, 'broker', st.broker,
    'verified', st.verified, 'blocked', st.blocked, 'pass', pass, 'lectures', coalesce(rows, '[]'::jsonb), 'now', now());
end $$;

-- open (or continue) a lecture quiz: returns the student's 20 questions with shuffled options and their progress
create or replace function public.lq_start(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare st pam_students; s lq_schedule; a lq_attempts; nq int := lq_set('nq')::text::int; ids text[]; pm jsonb; l lq_lectures; qs jsonb;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into st from pam_students where user_id = auth.uid();
  if st.user_id is null then raise exception 'Join your batch first'; end if;
  if st.blocked then raise exception 'Your access is paused. Please contact your teacher.'; end if;
  select * into l from lq_lectures where code = p_code; if l.code is null then raise exception 'Lecture not found'; end if;
  select * into a from lq_attempts where user_id = auth.uid() and code = p_code;
  select * into s from lq_schedule where batch = st.batch and code = p_code;
  if a.user_id is null then
    if s.batch is null or now() < s.opens_at then raise exception 'This quiz is not open yet'; end if;
    if now() >= s.opens_at + make_interval(hours => s.hours) then raise exception 'This quiz is closed'; end if;
    select array_agg(id), jsonb_agg(p) into ids, pm from (
      select q.id, (select jsonb_agg(i order by random()) from generate_series(0, 3) i) p from lq_questions q where q.code = p_code order by random() limit nq) z;
    if ids is null then raise exception 'No questions yet for this lecture'; end if;
    insert into lq_attempts(user_id, batch, code, qids, perm) values (auth.uid(), st.batch, p_code, ids, pm) returning * into a;
  end if;
  select jsonb_agg(jsonb_build_object('id', q.id, 'q_ur', q.q_ur, 'q_en', q.q_en,
           'o_ur', (select jsonb_agg(q.o_ur -> (j.v::text::int) order by j.n) from jsonb_array_elements(a.perm -> (u.n::int - 1)) with ordinality j(v, n)),
           'o_en', (select jsonb_agg(q.o_en -> (j.v::text::int) order by j.n) from jsonb_array_elements(a.perm -> (u.n::int - 1)) with ordinality j(v, n)),
           'tries', coalesce((a.tries ->> q.id)::int, 0), 'pts', a.pts -> q.id,
           's', case when coalesce((a.tries ->> q.id)::int, 0) > 0 then q.s end, 'e', case when coalesce((a.tries ->> q.id)::int, 0) > 0 then q.e end) order by u.n)
    into qs from unnest(a.qids) with ordinality u(id, n) join lq_questions q on q.id = u.id;
  return jsonb_build_object('code', l.code, 'video', l.video, 'title_en', l.title_en, 'title_ur', l.title_ur, 'questions', qs,
    'submitted_at', a.submitted_at, 'score', lq_score(a), 'closes_at', case when s.batch is null then null else s.opens_at + make_interval(hours => s.hours) end,
    'pts', lq_set('pts'), 'pass', lq_set('pass'));
end $$;

-- answer one question (p_choice = index of the option as shown to the student)
create or replace function public.lq_answer(p_code text, p_qid text, p_choice int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a lq_attempts; s lq_schedule; q lq_questions; i int; real int; n int; ok boolean; p numeric; ptsarr jsonb := lq_set('pts');
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into a from lq_attempts where user_id = auth.uid() and code = p_code for update;
  if a.user_id is null then raise exception 'Start the quiz first'; end if;
  if a.submitted_at is not null then raise exception 'This quiz is already submitted'; end if;
  select * into s from lq_schedule where batch = a.batch and code = p_code;
  if s.batch is not null and now() >= s.opens_at + make_interval(hours => s.hours) then raise exception 'This quiz is closed'; end if;
  i := array_position(a.qids, p_qid); if i is null then raise exception 'Question not in your quiz'; end if;
  if a.pts ? p_qid then raise exception 'Already answered'; end if;
  if p_choice not between 0 and 3 then raise exception 'Bad choice'; end if;
  select * into q from lq_questions where id = p_qid;
  real := (a.perm -> (i - 1) ->> p_choice)::int;
  n := coalesce((a.tries ->> p_qid)::int, 0) + 1; ok := real = q.c;
  a.tries := a.tries || jsonb_build_object(p_qid, n);
  if ok then
    p := coalesce((ptsarr ->> (least(n, jsonb_array_length(ptsarr)) - 1))::numeric, 0);
    a.pts := a.pts || jsonb_build_object(p_qid, p);
  end if;
  update lq_attempts set tries = a.tries, pts = a.pts where user_id = a.user_id and code = a.code;
  return jsonb_build_object('ok', ok, 'tries', n, 'pts', case when ok then p end, 's', q.s, 'e', q.e, 'score', lq_score(a),
    'answered', (select count(*) from jsonb_object_keys(a.pts)), 'total', array_length(a.qids, 1));
end $$;

-- submit to the teacher (unanswered questions count as 0)
create or replace function public.lq_submit(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a lq_attempts; st pam_students; l lq_lectures; sc numeric; tot int; pass numeric := lq_set('pass')::text::numeric;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  update lq_attempts set submitted_at = coalesce(submitted_at, now()) where user_id = auth.uid() and code = p_code returning * into a;
  if a.user_id is null then raise exception 'Start the quiz first'; end if;
  select * into st from pam_students where user_id = auth.uid(); select * into l from lq_lectures where code = p_code;
  sc := lq_score(a); tot := array_length(a.qids, 1);
  return jsonb_build_object('score', sc, 'total', tot, 'passed', sc * 100 >= pass * tot, 'submitted_at', a.submitted_at,
    'name', st.broker_name, 'account', st.account, 'batch', st.batch, 'title_en', l.title_en, 'title_ur', l.title_ur, 'ord', l.ord, 'stage', l.stage,
    'first_try', (select count(*) from jsonb_each(a.tries) t where t.value::text::int = 1 and a.pts ? t.key));
end $$;

-- ---------------- admin ----------------
-- every student of a batch with one cell per lecture
create or replace function public.lq_admin_students(p_batch int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pass numeric := lq_set('pass')::text::numeric; mf int := lq_set('max_fails')::text::int; res jsonb;
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  with lec as (select l.*, s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at from lq_lectures l left join lq_schedule s on s.batch = p_batch and s.code = l.code),
  cells as (
    select p.user_id, l.code, l.stage, l.ord,
      case when a.user_id is null then (case when l.closes_at is not null and now() >= l.closes_at then 'missed' when l.opens_at is not null and now() >= l.opens_at then 'pending' else 'none' end)
           when a.submitted_at is null and (l.closes_at is null or now() < l.closes_at) then 'working'
           when lq_score(a) * 100 >= pass * array_length(a.qids, 1) then 'pass' else 'fail' end st,
      case when a.user_id is null then null else lq_score(a) end score, array_length(a.qids, 1) total, a.submitted_at
    from pam_students p cross join lec l left join lq_attempts a on a.user_id = p.user_id and a.code = l.code
    where p.batch = p_batch)
  select jsonb_agg(jsonb_build_object('user_id', p.user_id, 'name', p.broker_name, 'account', p.account, 'broker', p.broker, 'phone', p.phone,
      'verified', p.verified, 'blocked', p.blocked, 'joined', p.created_at, 'google_name', pr.display_name,
      'email', (select email from auth.users u where u.id = p.user_id),
      'cells', (select jsonb_object_agg(c.code, jsonb_build_object('st', c.st, 'score', c.score, 'total', c.total)) from cells c where c.user_id = p.user_id),
      'basic_fails', (select count(*) from cells c where c.user_id = p.user_id and c.stage = 'basic' and c.st in ('fail','missed')),
      'adv_fails', (select count(*) from cells c where c.user_id = p.user_id and c.stage = 'advance' and c.st in ('fail','missed')),
      'eligible', (select count(*) from cells c where c.user_id = p.user_id and c.stage = 'basic' and c.st in ('fail','missed')) < mf)
    order by p.broker_name) into res
  from pam_students p left join profiles pr on pr.id = p.user_id where p.batch = p_batch;
  return jsonb_build_object('students', coalesce(res, '[]'::jsonb),
    'lectures', (select jsonb_agg(jsonb_build_object('code', code, 'stage', stage, 'ord', ord, 'title_en', title_en, 'title_ur', title_ur, 'video', video,
        'opens_at', opens_at, 'closes_at', closes_at, 'nq', (select count(*) from lq_questions q where q.code = lec2.code)) order by case stage when 'basic' then 0 else 1 end, ord)
      from (select l.*, s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at from lq_lectures l left join lq_schedule s on s.batch = p_batch and s.code = l.code) lec2),
    'batches', (select jsonb_agg(distinct batch) from (select batch from pam_students union select batch from lq_schedule union select batch from batch_codes) b),
    'codes', (select jsonb_agg(code) from batch_codes where batch = p_batch and active),
    'pass', pass, 'max_fails', mf);
end $$;

-- one student's full record (every question, tries, marks)
create or replace function public.lq_admin_student(p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  return jsonb_build_object(
    'student', (select to_jsonb(p) || jsonb_build_object('email', (select email from auth.users u where u.id = p.user_id)) from pam_students p where p.user_id = p_user),
    'attempts', (select jsonb_agg(jsonb_build_object('code', a.code, 'title_en', l.title_en, 'started_at', a.started_at, 'submitted_at', a.submitted_at,
        'score', lq_score(a), 'total', array_length(a.qids, 1),
        'qs', (select jsonb_agg(jsonb_build_object('id', q.id, 'q_en', q.q_en, 'q_ur', q.q_ur, 'tries', coalesce((a.tries ->> q.id)::int, 0), 'pts', a.pts -> q.id, 's', q.s, 'e', q.e) order by u.n)
               from unnest(a.qids) with ordinality u(id, n) join lq_questions q on q.id = u.id))
        order by case l.stage when 'basic' then 0 else 1 end, l.ord)
      from lq_attempts a join lq_lectures l on l.code = a.code where a.user_id = p_user));
end $$;

-- which questions of a lecture students get wrong most (for the next class)
create or replace function public.lq_admin_qstats(p_batch int, p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare res jsonb;
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  select jsonb_agg(x order by x.wrong_rate desc, x.seen desc) into res from (
    select q.id, q.q_en, q.q_ur, q.s, q.e, count(*) seen,
           count(*) filter (where coalesce((a.tries ->> q.id)::int, 0) > 1 or (coalesce((a.tries ->> q.id)::int, 0) = 1 and not a.pts ? q.id)) wrong,
           round(100.0 * count(*) filter (where coalesce((a.tries ->> q.id)::int, 0) > 1 or (coalesce((a.tries ->> q.id)::int, 0) = 1 and not a.pts ? q.id)) / greatest(count(*), 1)) wrong_rate
    from lq_attempts a cross join lateral unnest(a.qids) u(id) join lq_questions q on q.id = u.id
    where a.batch = p_batch and a.code = p_code and coalesce((a.tries ->> q.id)::int, 0) > 0 group by q.id) x;
  return coalesce(res, '[]'::jsonb);
end $$;

-- set (or clear) when a lecture quiz opens for a batch
create or replace function public.lq_admin_schedule(p_batch int, p_code text, p_opens timestamptz, p_hours int default 48) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  if p_opens is null then delete from lq_schedule where batch = p_batch and code = p_code;
  else insert into lq_schedule(batch, code, opens_at, hours) values (p_batch, p_code, p_opens, greatest(1, coalesce(p_hours, 48)))
       on conflict (batch, code) do update set opens_at = excluded.opens_at, hours = excluded.hours; end if;
  return jsonb_build_object('ok', true);
end $$;

-- verify / block a student, fix their name or account, move them to another batch
create or replace function public.lq_admin_student_set(p_user uuid, p_verified boolean default null, p_blocked boolean default null,
  p_name text default null, p_account text default null, p_batch int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  update pam_students set verified = coalesce(p_verified, verified), blocked = coalesce(p_blocked, blocked),
    broker_name = coalesce(nullif(btrim(p_name), ''), broker_name), account = coalesce(nullif(btrim(p_account), ''), account), batch = coalesce(p_batch, batch)
    where user_id = p_user;
  if p_batch is not null then update profiles set batch = p_batch where id = p_user; end if;
  return jsonb_build_object('ok', true);
end $$;

-- let a student take one lecture again (deletes their attempt), e.g. after a genuine problem
create or replace function public.lq_admin_reset_attempt(p_user uuid, p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  delete from lq_attempts where user_id = p_user and code = p_code;
  return jsonb_build_object('ok', true);
end $$;

-- make a new batch code (e.g. for Batch 67)
create or replace function public.lq_admin_new_batch(p_batch int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  select code into c from batch_codes where batch = p_batch and active limit 1;
  if c is null then c := 'PAM' || p_batch || '-' || upper(substr(md5(random()::text), 1, 4)); insert into batch_codes(code, batch) values (c, p_batch); end if;
  return jsonb_build_object('code', c);
end $$;

grant execute on function public.lq_is_admin(), public.pam_link(text, text, text, text, text), public.lq_overview(), public.lq_start(text),
  public.lq_answer(text, text, int), public.lq_submit(text), public.lq_admin_students(int), public.lq_admin_student(uuid), public.lq_admin_qstats(int, text),
  public.lq_admin_schedule(int, text, timestamptz, int), public.lq_admin_student_set(uuid, boolean, boolean, text, text, int),
  public.lq_admin_reset_attempt(uuid, text), public.lq_admin_new_batch(int) to authenticated;
revoke execute on function public.lq_set(text), public.lq_score(lq_attempts) from anon, authenticated;
