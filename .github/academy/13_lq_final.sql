-- QFT Academy v8 (10 Dec 2026): strategy lectures + PAM Final Exam (100 random questions, 3 days) + certificate.
-- A lecture row can draw its questions from other lectures (pool) and set its own number of questions (nq).
alter table public.lq_lectures drop constraint if exists lq_lectures_stage_check;
alter table public.lq_lectures add constraint lq_lectures_stage_check check (stage in ('basic','advance','strategy','final'));
alter table public.lq_lectures add column if not exists pool text[];
alter table public.lq_lectures add column if not exists nq int;
insert into public.lq_settings(k, v) values ('final_pass', '50'::jsonb) on conflict (k) do nothing;

create table if not exists public.pam_certs (
  id text primary key, user_id uuid unique not null references public.profiles(id) on delete cascade,
  name text not null, batch int not null, score numeric not null, total int not null, issued date not null);
alter table public.pam_certs enable row level security;
revoke all on public.pam_certs from anon, authenticated;

-- number of questions a lecture quiz gives
create or replace function public.lq_nq(l lq_lectures) returns int language sql stable security definer set search_path = public as $$
  select least(coalesce(l.nq, (select v::text::int from lq_settings where k = 'nq')),
               (select count(*)::int from lq_questions q where q.code = any(coalesce(l.pool, array[l.code])))) $$;

create or replace function public.lq_overview() returns jsonb
language plpgsql security definer set search_path = public as $$
declare st pam_students; pass numeric := lq_set('pass')::text::numeric; rows jsonb;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into st from pam_students where user_id = auth.uid();
  if st.user_id is null then return jsonb_build_object('joined', false); end if;
  select jsonb_agg(x order by x.stage_o, x.ord) into rows from (
    select l.code, l.stage, case l.stage when 'basic' then 0 when 'advance' then 1 when 'strategy' then 2 else 3 end stage_o, l.ord, l.video, l.title_en, l.title_ur,
           s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at,
           case when s.opens_at is null then 'unscheduled' when now() < s.opens_at then 'upcoming'
                when now() < s.opens_at + make_interval(hours => s.hours) then 'open' else 'closed' end state,
           a.started_at is not null started, a.submitted_at, case when a.user_id is null then null else lq_score(a) end score,
           case when a.user_id is null then lq_nq(l) else array_length(a.qids, 1) end total
    from lq_lectures l left join lq_schedule s on s.batch = st.batch and s.code = l.code
    left join lq_attempts a on a.user_id = auth.uid() and a.code = l.code) x;
  return jsonb_build_object('joined', true, 'batch', st.batch, 'name', st.broker_name, 'account', st.account, 'broker', st.broker,
    'verified', st.verified, 'blocked', st.blocked, 'pass', pass, 'lectures', coalesce(rows, '[]'::jsonb), 'now', now(),
    'cert', (select id from pam_certs where user_id = auth.uid()));
end $$;

create or replace function public.lq_start(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare st pam_students; s lq_schedule; a lq_attempts; ids text[]; pm jsonb; l lq_lectures; qs jsonb;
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
    'submitted_at', a.submitted_at, 'score', lq_score(a), 'closes_at', case when s.batch is null then null else s.opens_at + make_interval(hours => s.hours) end,
    'pts', lq_set('pts'), 'pass', lq_set('pass'));
end $$;

-- answer: also return which video the window belongs to (final exam mixes lectures)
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
  return jsonb_build_object('ok', ok, 'tries', n, 'pts', case when ok then p end, 's', q.s, 'e', q.e, 'v', (select video from lq_lectures where code = q.code),
    'score', lq_score(a), 'answered', (select count(*) from jsonb_object_keys(a.pts)), 'total', array_length(a.qids, 1));
end $$;

-- submit; passing the Final Exam issues the PAM certificate
create or replace function public.lq_submit(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a lq_attempts; st pam_students; l lq_lectures; sc numeric; tot int; ok boolean; cid text;
        pass numeric := lq_set('pass')::text::numeric; fpass numeric := coalesce(lq_set('final_pass')::text::numeric, 50);
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  update lq_attempts set submitted_at = coalesce(submitted_at, now()) where user_id = auth.uid() and code = p_code returning * into a;
  if a.user_id is null then raise exception 'Start the quiz first'; end if;
  select * into st from pam_students where user_id = auth.uid(); select * into l from lq_lectures where code = p_code;
  sc := lq_score(a); tot := array_length(a.qids, 1);
  ok := sc * 100 >= (case when l.stage = 'final' then fpass else pass end) * tot;
  if l.stage = 'final' and ok then
    select id into cid from pam_certs where user_id = auth.uid();
    if cid is null then
      loop
        cid := 'QFPA-' || upper(substr(md5(random()::text), 1, 4)) || '-' || upper(substr(md5(random()::text), 1, 4));
        exit when not exists (select 1 from pam_certs where id = cid);
      end loop;
      insert into pam_certs(id, user_id, name, batch, score, total, issued) values (cid, auth.uid(), st.broker_name, st.batch, sc, tot, pk_today());
    end if;
  end if;
  return jsonb_build_object('score', sc, 'total', tot, 'passed', ok, 'submitted_at', a.submitted_at, 'cert', cid,
    'name', st.broker_name, 'account', st.account, 'batch', st.batch, 'title_en', l.title_en, 'title_ur', l.title_ur, 'ord', l.ord, 'stage', l.stage,
    'first_try', (select count(*) from jsonb_each(a.tries) t where t.value::text::int = 1 and a.pts ? t.key));
end $$;

-- certificate check page reads both kinds
create or replace function public.get_academy_cert(p_id text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select jsonb_build_object('id', id, 'name', name, 'issued', issued, 'level', level, 'charts', charts, 'type', 'academy') from academy_certs where id = upper(trim(p_id))),
    (select jsonb_build_object('id', id, 'name', name, 'issued', issued, 'batch', batch, 'score', score, 'total', total, 'type', 'pam') from pam_certs where id = upper(trim(p_id))))
$$;

-- admin list: add strategy + final stages, certificate id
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
      'email', (select email from auth.users u where u.id = p.user_id), 'cert', (select id from pam_certs c where c.user_id = p.user_id),
      'cells', (select jsonb_object_agg(c.code, jsonb_build_object('st', c.st, 'score', c.score, 'total', c.total)) from cells c where c.user_id = p.user_id),
      'basic_fails', (select count(*) from cells c where c.user_id = p.user_id and c.stage = 'basic' and c.st in ('fail','missed')),
      'adv_fails', (select count(*) from cells c where c.user_id = p.user_id and c.stage in ('advance','strategy') and c.st in ('fail','missed')),
      'eligible', (select count(*) from cells c where c.user_id = p.user_id and c.stage = 'basic' and c.st in ('fail','missed')) < mf)
    order by p.broker_name) into res
  from pam_students p left join profiles pr on pr.id = p.user_id where p.batch = p_batch;
  return jsonb_build_object('students', coalesce(res, '[]'::jsonb),
    'lectures', (select jsonb_agg(jsonb_build_object('code', code, 'stage', stage, 'ord', ord, 'title_en', title_en, 'title_ur', title_ur, 'video', video,
        'opens_at', opens_at, 'closes_at', closes_at, 'nq', (select count(*) from lq_questions q where q.code = any(coalesce(lec2.pool, array[lec2.code]))), 'gives', (select lq_nq(l2) from lq_lectures l2 where l2.code = lec2.code))
        order by case stage when 'basic' then 0 when 'advance' then 1 when 'strategy' then 2 else 3 end, ord)
      from (select l.*, s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at from lq_lectures l left join lq_schedule s on s.batch = p_batch and s.code = l.code) lec2),
    'batches', (select jsonb_agg(distinct batch) from (select batch from pam_students union select batch from lq_schedule union select batch from batch_codes) b),
    'codes', (select jsonb_agg(code) from batch_codes where batch = p_batch and active),
    'pass', pass, 'max_fails', mf);
end $$;

grant execute on function public.lq_overview(), public.lq_start(text), public.lq_answer(text, text, int), public.lq_submit(text),
  public.get_academy_cert(text), public.lq_admin_students(int) to authenticated;
grant execute on function public.get_academy_cert(text) to anon;
revoke execute on function public.lq_nq(lq_lectures) from anon, authenticated;
