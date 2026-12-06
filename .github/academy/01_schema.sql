-- QFT Academy portal - phase 1 schema (6 Dec 2026)
-- Tables are locked (RLS on, no policies); everything goes through SECURITY DEFINER functions.

create extension if not exists http with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Trader',
  city text default '',
  show_on_board boolean not null default true,
  is_pam boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create table if not exists public.challenges (
  id serial primary key,
  day date unique not null,
  symbol text not null default 'XAUUSD',
  timeframe text not null default 'H1',
  candles jsonb not null,   -- visible: [[o,h,l,c],...] oldest first, last one = entry candle
  entry numeric not null,   -- close of last visible candle
  future jsonb not null     -- hidden until the student answers: next 48 candles
);
alter table public.challenges enable row level security;

create table if not exists public.attempts (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  challenge_id int not null references public.challenges(id) on delete cascade,
  side text not null check (side in ('buy','sell')),
  sl numeric not null,
  tp numeric not null,
  outcome text not null,     -- tp / sl / open
  bars int,                  -- candles until result
  points numeric not null,
  created_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);
alter table public.attempts enable row level security;
create index if not exists attempts_created_idx on public.attempts(created_at);

revoke all on public.profiles, public.challenges, public.attempts from anon, authenticated;

-- profile row for every new signup
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, display_name, city)
  values (new.id,
          left(coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''), split_part(new.email,'@',1)), 30),
          left(coalesce(new.raw_user_meta_data->>'city',''), 30))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.pk_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Karachi')::date $$;

-- today's chart (no future candles unless already answered)
create or replace function public.get_today_challenge() returns jsonb
language plpgsql security definer set search_path = public as $$
declare c challenges; a attempts;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into c from challenges where day = pk_today();
  if not found then return jsonb_build_object('none', true); end if;
  select * into a from attempts where user_id = auth.uid() and challenge_id = c.id;
  return jsonb_build_object('id', c.id, 'day', c.day, 'symbol', c.symbol, 'timeframe', c.timeframe,
    'candles', c.candles, 'entry', c.entry,
    'attempt', case when a.id is null then null else to_jsonb(a) - 'user_id' end,
    'future', case when a.id is null then null else c.future end);
end $$;

-- answer today's chart: side + SL/TP distance in $ from entry
create or replace function public.submit_attempt(p_side text, p_sl numeric, p_tp numeric) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c challenges; k jsonb; i int := 0; res text := 'open'; nbar int := null; pts numeric := 0;
        hi numeric; lo numeric; e numeric; rr numeric;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_side not in ('buy','sell') then raise exception 'side must be buy or sell'; end if;
  select * into c from challenges where day = pk_today();
  if not found then raise exception 'no challenge today'; end if;
  e := c.entry;
  if p_sl < e*0.001 or p_sl > e*0.03 then raise exception 'Stop Loss must be between % and % dollars', round(e*0.001,2), round(e*0.03,2); end if;
  rr := round(p_tp / p_sl, 1);
  if rr < 1 or rr > 5 then raise exception 'Risk to reward must be between 1:1 and 1:5'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  for k in select value from jsonb_array_elements(c.future) loop
    i := i + 1; hi := (k->>1)::numeric; lo := (k->>2)::numeric;
    if p_side = 'buy' then
      if lo <= e - p_sl then res := 'sl'; exit; end if;      -- SL checked first (conservative)
      if hi >= e + p_tp then res := 'tp'; exit; end if;
    else
      if hi >= e + p_sl then res := 'sl'; exit; end if;
      if lo <= e - p_tp then res := 'tp'; exit; end if;
    end if;
  end loop;
  if res = 'tp' then pts := rr; nbar := i; elsif res = 'sl' then pts := -1; nbar := i; end if;
  insert into attempts(user_id, challenge_id, side, sl, tp, outcome, bars, points)
  values (auth.uid(), c.id, p_side, p_sl, p_tp, res, nbar, pts);
  return get_today_challenge();
exception when unique_violation then raise exception 'You have already answered today''s chart';
end $$;

-- public leaderboard: today / month / all
create or replace function public.get_leaderboard(p_period text default 'month', p_limit int default 10) returns jsonb
language sql security definer set search_path = public as $$
  with a as (
    select at.* from attempts at join challenges ch on ch.id = at.challenge_id
    where case p_period
      when 'today' then ch.day = pk_today()
      when 'month' then date_trunc('month', ch.day) = date_trunc('month', pk_today())
      else true end)
  , s as (
    select p.display_name, p.city, p.is_pam, sum(a.points) pts, count(*) n,
           count(*) filter (where a.outcome='tp') wins, min(a.created_at) first_at
    from a join profiles p on p.id = a.user_id
    where p.show_on_board
    group by p.id)
  select coalesce(jsonb_agg(x order by x.rank), '[]'::jsonb) from (
    select row_number() over (order by pts desc, wins desc, n desc, first_at) as rank,
           display_name as name, city, is_pam as pam, pts as points, n as charts, wins
    from s order by pts desc, wins desc, n desc, first_at limit least(greatest(p_limit,1),50)) x
$$;

create or replace function public.get_my_stats() returns jsonb
language plpgsql security definer set search_path = public as $$
declare p profiles;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  select * into p from profiles where id = auth.uid();
  return jsonb_build_object(
    'profile', to_jsonb(p) - 'id',
    'points', (select coalesce(sum(points),0) from attempts where user_id = p.id),
    'charts', (select count(*) from attempts where user_id = p.id),
    'wins', (select count(*) from attempts where user_id = p.id and outcome='tp'),
    'losses', (select count(*) from attempts where user_id = p.id and outcome='sl'),
    'history', (select coalesce(jsonb_agg(jsonb_build_object('day',c.day,'side',a.side,'sl',a.sl,'tp',a.tp,
                 'outcome',a.outcome,'points',a.points) order by c.day desc),'[]'::jsonb)
                from (select * from attempts where user_id = p.id order by created_at desc limit 30) a
                join challenges c on c.id = a.challenge_id));
end $$;

create or replace function public.update_profile(p_name text, p_city text, p_show boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if length(trim(coalesce(p_name,''))) < 2 then raise exception 'Name is too short'; end if;
  insert into profiles(id) values (auth.uid()) on conflict do nothing;
  update profiles set display_name = left(trim(p_name),30), city = left(trim(coalesce(p_city,'')),30),
         show_on_board = coalesce(p_show,true) where id = auth.uid();
  return get_my_stats();
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_leaderboard(text,int) to anon, authenticated;
grant execute on function public.get_today_challenge(), public.submit_attempt(text,numeric,numeric),
  public.get_my_stats(), public.update_profile(text,text,boolean) to authenticated;
