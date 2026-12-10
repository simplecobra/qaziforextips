-- QFT Academy v10 (10 Dec 2026): student's own detailed progress (first-try accuracy + questions to revise with video times).
-- Never returns correct answers, only the question and where it is taught.
create or replace function public.lq_my_review() returns jsonb
language plpgsql security definer set search_path = public as $$
declare res jsonb;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select jsonb_agg(jsonb_build_object(
      'code', a.code, 'stage', l.stage, 'ord', l.ord, 'title_en', l.title_en, 'title_ur', l.title_ur,
      'started_at', a.started_at, 'submitted_at', a.submitted_at, 'score', lq_score(a), 'total', array_length(a.qids, 1),
      'answered', (select count(*) from jsonb_object_keys(a.pts)),
      'first_try', (select count(*) from jsonb_each(a.tries) t where t.value::text::int = 1 and a.pts ? t.key),
      'retries', (select coalesce(sum(t.value::text::int - 1), 0) from jsonb_each(a.tries) t),
      'revise', (select jsonb_agg(jsonb_build_object('q_ur', q.q_ur, 'q_en', q.q_en, 's', q.s, 'e', q.e, 'v', ql.video,
                    'tries', coalesce((a.tries ->> q.id)::int, 0), 'pts', a.pts -> q.id) order by q.s)
                 from unnest(a.qids) u(id) join lq_questions q on q.id = u.id join lq_lectures ql on ql.code = q.code
                 where coalesce((a.tries ->> q.id)::int, 0) > 1 or (a.submitted_at is not null and not a.pts ? q.id)))
    order by case l.stage when 'basic' then 0 when 'advance' then 1 when 'strategy' then 2 else 3 end, l.ord) into res
  from lq_attempts a join lq_lectures l on l.code = a.code where a.user_id = auth.uid();
  return coalesce(res, '[]'::jsonb);
end $$;
grant execute on function public.lq_my_review() to authenticated;
