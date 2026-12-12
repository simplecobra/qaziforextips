-- get_my_rank now ranks the same way the leaderboard does (only players shown on the board, xp > 0,
-- same tie order), so "your place" always matches the list. A player hidden from the board still gets a place,
-- counted among the visible players, plus hidden=true so the page can say why the name is not in the list.
create or replace function public.get_my_rank(p_period text default 'week') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r record; me_show boolean;
begin
  if auth.uid() is null then return null; end if;
  select coalesce(show_on_board, true) into me_show from profiles where id = auth.uid();
  with l as (
    select user_id, sum(amt) xp, count(*) filter (where src = 'chart') charts, min(ts) first_at from xp_log
    where case p_period
      when 'today' then (ts at time zone 'Asia/Karachi')::date = pk_today()
      when 'week'  then (ts at time zone 'Asia/Karachi')::date >= pk_week(pk_today())
      when 'month' then date_trunc('month', (ts at time zone 'Asia/Karachi')::date) = date_trunc('month', pk_today())
      else true end
    group by user_id),
  v as (select l.* from l join profiles p on p.id = l.user_id where l.xp > 0 and (p.show_on_board or l.user_id = auth.uid())),
  k as (select user_id, xp, row_number() over (order by xp desc, charts desc, first_at) rk,
               lag(xp) over (order by xp desc, charts desc, first_at) above, count(*) over () tot from v)
  select * into r from k where user_id = auth.uid();
  if r.user_id is null then return jsonb_build_object('rank', null, 'xp', 0, 'hidden', not coalesce(me_show, true)); end if;
  return jsonb_build_object('rank', r.rk, 'xp', r.xp, 'gap', case when r.above is null then 0 else r.above - r.xp + 1 end,
    'total', r.tot, 'hidden', not coalesce(me_show, true));
end $$;
revoke execute on function public.get_my_rank(text) from public, anon;
grant execute on function public.get_my_rank(text) to authenticated;
