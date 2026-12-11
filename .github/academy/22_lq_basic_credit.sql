-- QFT Academy (11 Dec 2026): online quizzes start with Batch 66's Advance stage.
-- Every verified student of a batch listed in setting 'basic_credit_batches' (now [66]) gets all Basic quizzes
-- credited as completed with full marks (1 mark per question). Batch 67 onward does the Basic quizzes normally.
-- Credit is given the moment the teacher verifies the student (trigger), and never overwrites a real attempt.
insert into public.lq_settings(k, v) values ('basic_credit_batches', '[66]'::jsonb) on conflict (k) do update set v = excluded.v;

create or replace function public.lq_credit_basic(p_user uuid) returns int
language plpgsql security definer set search_path = public as $$
declare st pam_students; l lq_lectures; ids text[]; pm jsonb; n int := 0; fullpt numeric := coalesce((lq_set('pts') ->> 0)::numeric, 1);
begin
  select * into st from pam_students where user_id = p_user;
  if st.user_id is null or not st.verified then return 0; end if;
  if not coalesce(lq_set('basic_credit_batches'), '[]'::jsonb) @> to_jsonb(st.batch) then return 0; end if;
  for l in select * from lq_lectures where stage = 'basic' order by ord loop
    if lq_nq(l) < 1 or exists(select 1 from lq_attempts where user_id = p_user and code = l.code) then continue; end if;
    select array_agg(id), jsonb_agg(p) into ids, pm from (
      select q.id, (select jsonb_agg(i) from generate_series(0, 3) i) p
      from lq_questions q where q.code = any(coalesce(l.pool, array[l.code])) order by random() limit lq_nq(l)) z;
    if ids is null then continue; end if;
    insert into lq_attempts(user_id, batch, code, qids, perm, tries, pts, started_at, submitted_at)
      values (p_user, st.batch, l.code, ids, pm,
              (select jsonb_object_agg(x, 1) from unnest(ids) x), (select jsonb_object_agg(x, fullpt) from unnest(ids) x), now(), now());
    n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function public.lq_credit_basic(uuid) from public, anon, authenticated;

create or replace function public.lq_credit_basic_trg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.verified and (tg_op = 'INSERT' or not coalesce(old.verified, false) or old.batch is distinct from new.batch) then
    perform lq_credit_basic(new.user_id);
  end if;
  return new;
end $$;
drop trigger if exists lq_credit_basic on public.pam_students;
create trigger lq_credit_basic after insert or update of verified, batch on public.pam_students
  for each row execute function public.lq_credit_basic_trg();

-- students already verified in a credited batch
select public.lq_credit_basic(user_id) from public.pam_students where verified;
