-- QFT Academy v9 (10 Dec 2026): Final term = 7 weekly live session recordings (stage 'live', hidden from tiles; used only as the Final Exam pool).
alter table public.lq_lectures drop constraint if exists lq_lectures_stage_check;
alter table public.lq_lectures add constraint lq_lectures_stage_check check (stage in ('basic','advance','strategy','final','live'));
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
    left join lq_attempts a on a.user_id = auth.uid() and a.code = l.code where l.stage <> 'live') x;
  return jsonb_build_object('joined', true, 'batch', st.batch, 'name', st.broker_name, 'account', st.account, 'broker', st.broker,
    'verified', st.verified, 'blocked', st.blocked, 'pass', pass, 'lectures', coalesce(rows, '[]'::jsonb), 'now', now(),
    'cert', (select id from pam_certs where user_id = auth.uid()));
end $$;

create or replace function public.lq_admin_students(p_batch int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare pass numeric := lq_set('pass')::text::numeric; mf int := lq_set('max_fails')::text::int; res jsonb;
begin
  if not lq_is_admin() then raise exception 'admin only'; end if;
  with lec as (select l.*, s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at from lq_lectures l left join lq_schedule s on s.batch = p_batch and s.code = l.code where l.stage <> 'live'),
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
      from (select l.*, s.opens_at, s.opens_at + make_interval(hours => s.hours) closes_at from lq_lectures l left join lq_schedule s on s.batch = p_batch and s.code = l.code where l.stage <> 'live') lec2),
    'batches', (select jsonb_agg(distinct batch) from (select batch from pam_students union select batch from lq_schedule union select batch from batch_codes) b),
    'codes', (select jsonb_agg(code) from batch_codes where batch = p_batch and active),
    'pass', pass, 'max_fails', mf);
end $$;
