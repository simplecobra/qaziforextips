-- 09: live chart drawings + indicators saved to the student's account (Dec 2026)
-- One row per user. data = { "<key>": {"v": <json>, "t": <ms epoch>} }
-- keys: "d:<SYMBOL>" (drawings of one pair), "std" (indicators), "ind" (built-in indicators), "fav", "ifav", "dsty"
create table if not exists public.chart_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.chart_state enable row level security;
revoke all on public.chart_state from anon, authenticated;

create or replace function public.get_chart_state()
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); r jsonb;
begin
  if u is null then return null; end if;
  select data into r from chart_state where user_id = u;
  return coalesce(r, '{}'::jsonb);
end $$;

create or replace function public.save_chart_state(p_key text, p_val jsonb, p_t bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); cur jsonb; nd jsonb;
begin
  if u is null then raise exception 'login required'; end if;
  if p_key is null or length(p_key) > 40 or p_key !~ '^(d:[A-Za-z0-9._-]{1,30}|std|ind|fav|ifav|dsty|wl|ctf|lay|itpl)$' then raise exception 'bad key'; end if;
  if p_val is not null and length(p_val::text) > 200000 then raise exception 'too big'; end if;
  select data into cur from chart_state where user_id = u for update;
  cur := coalesce(cur, '{}'::jsonb);
  if (cur -> p_key ->> 't') is not null and (cur -> p_key ->> 't')::bigint > p_t then
    return jsonb_build_object('ok', false, 'newer', cur -> p_key);   -- another device saved later
  end if;
  nd := cur || jsonb_build_object(p_key, jsonb_build_object('v', coalesce(p_val, 'null'::jsonb), 't', p_t));
  if length(nd::text) > 1500000 then raise exception 'chart storage full'; end if;
  insert into chart_state(user_id, data, updated_at) values (u, nd, now())
    on conflict (user_id) do update set data = excluded.data, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.get_chart_state() from public, anon;
revoke all on function public.save_chart_state(text, jsonb, bigint) from public, anon;
grant execute on function public.get_chart_state() to authenticated;
grant execute on function public.save_chart_state(text, jsonb, bigint) to authenticated;
