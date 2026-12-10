-- QFT Academy v11 (10 Dec 2026):
--  * Marks: right on 1st try = 1, 2nd try = 1/2, 3rd try or later = 0. Pass mark 60% (lecture quizzes and Final Exam).
--  * A new student can log in but cannot open any quiz until the teacher verifies the account.
--  * Admin full control per student: verify, block, edit details, pass/fail a quiz by hand, give extra time,
--    reset an attempt, issue/revoke the certificate, remove the student.
update public.lq_settings set v = '[1,0.5,0]'::jsonb where k = 'pts';
update public.lq_settings set v = '60'::jsonb where k in ('pass', 'final_pass');
insert into public.lq_settings(k, v) values ('final_pass', '60'::jsonb) on conflict (k) do nothing;

-- teacher's decisions for one student and one quiz: result by hand (pass/fail) and/or extra time
create table if not exists public.lq_overrides (
  user_id uuid not null references public.profiles(id) on delete cascade,
  code text not null references public.lq_lectures(code) on delete cascade,
  result text check (result in ('pass', 'fail')), until timestamptz,
  set_at timestamptz not null default now(), primary key (user_id, code));
alter table public.lq_overrides enable row level security;
revoke all on public.lq_overrides from anon, authenticated;

create or replace function public.lq_overview() returns jsonb
language plpgsql security definer set search_path = public as $$
declare st pam_students; pass numeric := lq_set('pass')::text::numeric; rows jsonb;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into st from pam_students where user_id = auth.uid();
  if st.user_id is null then return jsonb_build_object('joined', false); end if;
  select jsonb_agg(x order by x.stage_o, x.ord) into rows from (
    select l.code, l.stage, case l.stage when 'basic' then 0 when 'advance' then 1 when 'strategy' then 2 else 3 end stage_o, l.ord, l.video, l.title_en, l.title_ur,
           s.opens_at, greatest(s.opens_at + make_interval(hours => s.hours), o.until) closes_at,
           case when o.until is not null and now() < o.until and (s.opens_at is null or now() >= s.opens_at) then 'open'
                when s.opens_at is null then 'unscheduled' when now() < s.opens_at then 'upcoming'
                when now() < s.opens_at + make_interval(hours => s.hours) then 'open' else 'closed' end state,
           a.started_at is not null started, a.submitted_at, case when a.user_id is null then null else lq_score(a) end score,
           case when a.user_id is null then lq_nq(l) else array_length(a.qids, 1) end total, o.result ovr
    from lq_lectures l left join lq_schedule s on s.batch = st.batch and s.code = l.code
    left join lq_attempts a on a.user_id = auth.uid() and a.code = l.code
    left join lq_overrides o on o.user_id = auth.uid() and o.code = l.code where l.stage <> 'live') x;
  return jsonb_build_object('joined', true, 'batch', st.batch, 'name', st.broker_name, 'account', st.account, 'broker', st.broker,
    'verified', st.verified, 'blocked', st.blocked, 'pass', pass, 'pts', lq_set('pts'), 'lectures', coalesce(rows, '[]'::jsonb), 'now', now(),
    'cert', (select id from pam_certs where user_id = auth.uid()));
end $$;

create or replace function public.lq_start(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare st pam_students; s lq_schedule; a lq_attempts; o lq_overrides; ids text[]; pm jsonb; l lq_lectures; qs jsonb; cl timestamptz;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into st from pam_students where user_id = auth.uid();
  if st.user_id is null then raise exception 'Join your batch first'; end if;
  if st.blocked then raise exception 'Your access is paused. Please contact your teacher.'; end if;
  if not st.verified then raise exception 'Your account is waiting for verification by your teacher. All options open after verification.'; end if;
  select * into l from lq_lectures where code = p_code; if l.code is null then raise exception 'Lecture not found'; end if;
  select * into a from lq_attempts where user_id = auth.uid() and code = p_code;
  select * into s from lq_schedule where batch = st.batch and code = p_code;
  select * into o from lq_overrides where user_id = auth.uid() and code = p_code;
  cl := greatest(s.opens_at + make_interval(hours => s.hours), o.until);
  if a.user_id is null then
    if (s.batch is null and o.until is null) or now() < coalesce(s.opens_at, '-infinity') then raise exception 'This quiz is not open yet'; end if;
    if now() >= cl then raise exception 'This quiz is closed'; end if;
    select array_agg(id), jsonb_agg(p) into ids, pm from (
      select q.id, (select jsonb_agg(i order by random()) from generate_series(0, 3) i) p
      from lq_questions q where q.code = any(coalesce(l.pool, array[l.code])) order by random() limit lq_nq(l)) z;
    if ids is null then raise exception 'No questions yet for this lecture'; end if;
    insert into lq_attempts(user_id, batch, code, qids, perm) values (auth.uid(), st.batch, p_code, ids, pm) returning * into a;
  end if;
  select jsonb_agg(jsonb_build_object('id', q.id, 'q_ur', q.q_ur, 'q_en', q.q_en, 'v', ql.video,
           'o_ur', (select jsonb_agg(q.o_ur -> (j.v::text::int) order by j.n) from jsonb_array_elements(a.perm -> (u.n::int - 1)) with ordinality j(v, n)),
           'o_en', (select jsonb_agg(q.o_en -> (j.v::text::int) order by j.n) from jsonb_array_elements(a.perm -> (u.n::int - 1)) with ordinality j(v, n)),
           'tries', coalesce((a.tries ->> q.id)::int, 0), 'pts', a.pts -> q.id,
           's', case when coalesce((a.tries ->> q.id)::int, 0) > 0 then q.s end, 'e', case when coalesce((a.tries ->> q.id)::int, 0) > 0 then q.e end) order by u.n)
    into qs from unnest(a.qids) with ordinality u(id, n) join lq_questions q on q.id = u.id join lq_lectures ql on ql.code = q.code;
  return jsonb_build_object('code', l.code, 'stage', l.stage, 'video', l.video, 'title_en', l.title_en, 'title_ur', l.title_ur, 'questions', qs,
    'submitted_at', a.submitted_at, 'score', lq_score(a), 'closes_at', cl, 'pts', lq_set('pts'), 'pass', lq_set('pass'));
end $$;

create or replace function public.lq_answer(p_code text, p_qid text, p_choice int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a lq_attempts; s lq_schedule; o lq_overrides; st pam_students; q lq_questions; i int; real int; n int; ok boolean; p numeric; ptsarr jsonb := lq_set('pts');
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into st from pam_students where user_id = auth.uid();
  if st.user_id is null or st.blocked or not st.verified then raise exception 'Your access is paused. Please contact your teacher.'; end if;
  select * into a from lq_attempts where user_id = auth.uid() and code = p_code for update;
  if a.user_id is null then raise exception 'Start the quiz first'; end if;
  if a.submitted_at is not null then raise exception 'This quiz is already submitted'; end if;
  select * into s from lq_schedule where batch = a.batch and code = p_code;
  select * into o from lq_overrides where user_id = auth.uid() and code = p_code;
  if now() >= coalesce(greatest(s.opens_at + make_interval(hours => s.hours), o.until), 'infinity') then raise exception 'This quiz is closed'; end if;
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
  return jsonb_build_object('ok', ok, 'tries', n, 'pts', case when ok then p end, 's', q.s, 'e', q.e, 'v', (select video from lq_lectures where code = q.code),
    'score', lq_score(a), 'answered', (select count(*) from jsonb_object_keys(a.pts)), 'total', array_length(a.qids, 1));
end $$;

-- admin list: teacher's pass/fail and extra time are part of every cell
create or replace function public.lq_admin_students(p_batch int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pass numeric := lq_set('pass')::text::numeric; mf int := lq_set('max_fails')::text::int; res jsonb;
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  with lec as (select l.*, s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at from lq_lectures l left join lq_schedule s on s.batch = p_batch and s.code = l.code where l.stage <> 'live'),
  cells as (
    select p.user_id, l.code, l.stage, l.ord, o.result ovr, o.until,
      case when o.result is not null then o.result
           when a.user_id is null then (case when coalesce(greatest(l.closes_at, o.until), 'infinity') <= now() then 'missed'
                                             when (l.opens_at is not null and now() >= l.opens_at) or o.until > now() then 'pending' else 'none' end)
           when a.submitted_at is null and now() < coalesce(greatest(l.closes_at, o.until), 'infinity') then 'working'
           when lq_score(a) * 100 >= pass * array_length(a.qids, 1) then 'pass' else 'fail' end st,
      case when a.user_id is null then null else lq_score(a) end score, array_length(a.qids, 1) total, a.submitted_at
    from pam_students p cross join lec l left join lq_attempts a on a.user_id = p.user_id and a.code = l.code
    left join lq_overrides o on o.user_id = p.user_id and o.code = l.code
    where p.batch = p_batch)
  select jsonb_agg(jsonb_build_object('user_id', p.user_id, 'name', p.broker_name, 'account', p.account, 'broker', p.broker, 'phone', p.phone,
      'verified', p.verified, 'blocked', p.blocked, 'joined', p.created_at, 'google_name', pr.display_name, 'via', p.via,
      'email', (select email from auth.users u where u.id = p.user_id), 'cert', (select id from pam_certs c where c.user_id = p.user_id),
      'cells', (select jsonb_object_agg(c.code, jsonb_build_object('st', c.st, 'score', c.score, 'total', c.total, 'ovr', c.ovr, 'until', c.until)) from cells c where c.user_id = p.user_id),
      'basic_fails', (select count(*) from cells c where c.user_id = p.user_id and c.stage = 'basic' and c.st in ('fail','missed')),
      'adv_fails', (select count(*) from cells c where c.user_id = p.user_id and c.stage in ('advance','strategy') and c.st in ('fail','missed')),
      'eligible', (select count(*) from cells c where c.user_id = p.user_id and c.stage = 'basic' and c.st in ('fail','missed')) < mf)
    order by p.verified, p.broker_name) into res
  from pam_students p left join profiles pr on pr.id = p.user_id where p.batch = p_batch;
  return jsonb_build_object('students', coalesce(res, '[]'::jsonb),
    'lectures', (select jsonb_agg(jsonb_build_object('code', code, 'stage', stage, 'ord', ord, 'title_en', title_en, 'title_ur', title_ur, 'video', video,
        'opens_at', opens_at, 'closes_at', closes_at, 'nq', (select count(*) from lq_questions q where q.code = any(coalesce(lec2.pool, array[lec2.code]))), 'gives', (select lq_nq(l2) from lq_lectures l2 where l2.code = lec2.code))
        order by case stage when 'basic' then 0 when 'advance' then 1 when 'strategy' then 2 else 3 end, ord)
      from (select l.*, s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at from lq_lectures l left join lq_schedule s on s.batch = p_batch and s.code = l.code where l.stage <> 'live') lec2),
    'batches', (select jsonb_agg(distinct batch) from (select batch from pam_students union select batch from lq_schedule union select batch from batch_codes) b),
    'codes', (select jsonb_agg(code) from batch_codes where batch = p_batch and active),
    'pass', pass, 'final_pass', lq_set('final_pass'), 'pts', lq_set('pts'), 'max_fails', mf);
end $$;

-- edit every detail of a student
drop function if exists public.lq_admin_student_set(uuid, boolean, boolean, text, text, int);
create or replace function public.lq_admin_student_set(p_user uuid, p_verified boolean default null, p_blocked boolean default null,
  p_name text default null, p_account text default null, p_batch int default null, p_broker text default null, p_phone text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  if nullif(btrim(p_account), '') is not null and exists(select 1 from pam_students where account = btrim(p_account) and user_id <> p_user) then
    raise exception 'This account number belongs to another student'; end if;
  update pam_students set verified = coalesce(p_verified, verified), blocked = coalesce(p_blocked, blocked),
    broker_name = coalesce(nullif(btrim(p_name), ''), broker_name), account = coalesce(nullif(btrim(p_account), ''), account), batch = coalesce(p_batch, batch),
    broker = coalesce(left(btrim(p_broker), 40), broker), phone = coalesce(left(btrim(p_phone), 20), phone)
    where user_id = p_user;
  if not found then raise exception 'Student not found'; end if;
  if p_batch is not null then update profiles set batch = p_batch where id = p_user; update lq_attempts set batch = p_batch where user_id = p_user; end if;
  return jsonb_build_object('ok', true);
end $$;

-- pass or fail a quiz by hand ('pass' | 'fail'; null clears the teacher's result)
create or replace function public.lq_admin_override(p_user uuid, p_code text, p_result text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  if p_result is not null and p_result not in ('pass', 'fail') then raise exception 'Use pass or fail'; end if;
  insert into lq_overrides(user_id, code, result) values (p_user, p_code, p_result)
    on conflict (user_id, code) do update set result = excluded.result, set_at = now();
  delete from lq_overrides where user_id = p_user and code = p_code and result is null and until is null;
  return jsonb_build_object('ok', true);
end $$;

-- give one student extra time on one quiz (hours from now; null or 0 removes it)
create or replace function public.lq_admin_extend(p_user uuid, p_code text, p_hours int default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u timestamptz := case when coalesce(p_hours, 0) > 0 then now() + make_interval(hours => p_hours) end;
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  insert into lq_overrides(user_id, code, until) values (p_user, p_code, u)
    on conflict (user_id, code) do update set until = excluded.until, set_at = now();
  delete from lq_overrides where user_id = p_user and code = p_code and result is null and until is null;
  return jsonb_build_object('ok', true, 'until', u);
end $$;

-- issue (p_issue true) or take back (false) the PAM certificate by hand
create or replace function public.lq_admin_cert(p_user uuid, p_issue boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare st pam_students; a lq_attempts; cid text;
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  if not p_issue then delete from pam_certs where user_id = p_user; return jsonb_build_object('ok', true); end if;
  select * into st from pam_students where user_id = p_user; if st.user_id is null then raise exception 'Student not found'; end if;
  select id into cid from pam_certs where user_id = p_user; if cid is not null then return jsonb_build_object('cert', cid); end if;
  select x.* into a from lq_attempts x join lq_lectures l on l.code = x.code where x.user_id = p_user and l.stage = 'final' limit 1;
  loop
    cid := 'QFPA-' || upper(substr(md5(random()::text), 1, 4)) || '-' || upper(substr(md5(random()::text), 1, 4));
    exit when not exists (select 1 from pam_certs where id = cid);
  end loop;
  insert into pam_certs(id, user_id, name, batch, score, total, issued)
    values (cid, p_user, st.broker_name, st.batch, coalesce(lq_score(a), 0), coalesce(array_length(a.qids, 1), 0), pk_today());
  return jsonb_build_object('cert', cid);
end $$;

-- remove a student from the course with all quiz records.
-- An account-number login (made only for this course) is deleted too; a Google/email login is kept
-- (it may be used elsewhere on the site, and the admin's own login is never deleted).
create or replace function public.lq_admin_remove_student(p_user uuid) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare st pam_students; em text; gone boolean := false;
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  select * into st from pam_students where user_id = p_user; if st.user_id is null then raise exception 'Student not found'; end if;
  select email into em from auth.users where id = p_user;
  delete from lq_attempts where user_id = p_user; delete from lq_overrides where user_id = p_user; delete from pam_certs where user_id = p_user;
  delete from pam_students where user_id = p_user;
  update profiles set is_pam = false where id = p_user;
  if st.via = 'account' and em like '%@pam.qaziforextips.com' and not exists(select 1 from lq_admins where user_id = p_user) then
    delete from auth.users where id = p_user; gone := true;
  end if;
  return jsonb_build_object('ok', true, 'login_deleted', gone);
end $$;

grant execute on function public.lq_overview(), public.lq_start(text), public.lq_answer(text, text, int), public.lq_admin_students(int),
  public.lq_admin_student_set(uuid, boolean, boolean, text, text, int, text, text), public.lq_admin_override(uuid, text, text),
  public.lq_admin_extend(uuid, text, int), public.lq_admin_cert(uuid, boolean), public.lq_admin_remove_student(uuid) to authenticated;
revoke execute on function public.lq_admin_override(uuid, text, text), public.lq_admin_extend(uuid, text, int), public.lq_admin_cert(uuid, boolean),
  public.lq_admin_remove_student(uuid) from anon;
