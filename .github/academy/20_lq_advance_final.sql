-- QFT Academy v11 (11 Dec 2026)
-- 1) Money Management Plan + Multiple Time Frame move after the strategies.
-- 2) Advance Final Assignment after Flag Pattern: 100 questions from every Advance lecture, open 48 h, pass 60%.
-- 3) Pool quizzes give an equal share from each lecture and avoid questions the student already had.
begin;
update lq_lectures set stage = 'strategy', ord = (select max(ord) from lq_lectures where stage = 'strategy') + 1 where code = 'B10';
update lq_lectures set stage = 'strategy', ord = (select max(ord) from lq_lectures where stage = 'strategy') + 1 where code = 'B11';
insert into lq_lectures(code, stage, ord, video, title_en, title_ur, dur, pool, nq)
select 'AF', 'advance', (select max(ord) from lq_lectures where stage = 'advance') + 1, (select video from lq_lectures where code = 'A09'),
  'Advance Final Assignment (all Advance lectures)', 'ایڈوانس فائنل اسائنمنٹ (تمام ایڈوانس لیکچرز)', 0,
  array['A01','A02','A03','A04','A05','A06','A07','A08','A09'], 100
on conflict (code) do update set stage = excluded.stage, ord = excluded.ord, pool = excluded.pool, nq = excluded.nq, title_en = excluded.title_en, title_ur = excluded.title_ur;
update lq_settings set v = '60'::jsonb where k in ('pass', 'final_pass');
create or replace function public.lq_start(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare seen text[]; st pam_students; s lq_schedule; a lq_attempts; o lq_overrides; ids text[]; pm jsonb; l lq_lectures; qs jsonb; cl timestamptz;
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
    -- pool quizzes (finals): an equal share from every lecture, questions the student already had come last
    if l.pool is not null then
      select coalesce(array_agg(x), '{}') into seen from lq_attempts pa, unnest(pa.qids) x where pa.user_id = auth.uid() and pa.code <> p_code;
    else seen := '{}'; end if;
    select array_agg(id), jsonb_agg(p) into ids, pm from (
      select z0.id, (select jsonb_agg(i order by random()) from generate_series(0, 3) i) p from (
        select q.id, row_number() over (partition by q.code order by (q.id = any(seen)), random()) rn
        from lq_questions q where q.code = any(coalesce(l.pool, array[l.code]))) z0
      order by z0.rn, random() limit lq_nq(l)) z;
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
commit;
select string_agg(code || ' ' || stage || '#' || ord || ' ' || title_en || ' (gives ' || lq_nq(l) || ')', ' || ' order by case stage when 'basic' then 0 when 'advance' then 1 when 'strategy' then 2 else 3 end, ord) from lq_lectures l where stage in ('advance','strategy','final');
