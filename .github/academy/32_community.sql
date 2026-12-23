-- 32: Live chart Community (23 Dec 2026)
-- Posts per symbol (Question / Analysis / Lesson) with an optional chart picture + drawings,
-- replies, likes, reports, moderators. Everything goes through security-definer RPCs; tables are closed.
-- Moderators = Dr. Qazi (owner) + Teacher Panel staff (lq_admins) + emails in cm_mod_emails (owner adds them).

create table if not exists public.cm_posts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  sym text not null,
  tf text not null default '',
  kind text not null check (kind in ('q', 'a', 'l')),
  body text not null,
  img text,
  snap jsonb,
  a_name text not null default '',
  a_avatar text not null default '',
  a_role text not null default '',
  likes int not null default 0,
  replies int not null default 0,
  reports int not null default 0,
  hidden boolean not null default false,
  hide_why text not null default '',
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists cm_posts_sym_idx on public.cm_posts (sym, id desc);
create index if not exists cm_posts_id_idx on public.cm_posts (id desc);
create index if not exists cm_posts_user_idx on public.cm_posts (user_id, created_at desc);

create table if not exists public.cm_replies (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.cm_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  a_name text not null default '',
  a_avatar text not null default '',
  a_role text not null default '',
  verified boolean not null default false,
  reports int not null default 0,
  hidden boolean not null default false,
  hide_why text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists cm_replies_post_idx on public.cm_replies (post_id, id);
create index if not exists cm_replies_user_idx on public.cm_replies (user_id, created_at desc);

create table if not exists public.cm_likes (
  post_id bigint not null references public.cm_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (post_id, user_id)
);
create table if not exists public.cm_reports (
  kind text not null check (kind in ('p', 'r')),
  target bigint not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null default '',
  created_at timestamptz not null default now(),
  primary key (kind, target, user_id)
);
create table if not exists public.cm_bans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  until timestamptz not null,
  reason text not null default '',
  by_user uuid,
  created_at timestamptz not null default now()
);
create table if not exists public.cm_mod_emails (
  email text primary key,
  name text not null default '',
  added_at timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['cm_posts', 'cm_replies', 'cm_likes', 'cm_reports', 'cm_bans', 'cm_mod_emails'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- role of the signed-in user in the community: owner / staff / mod / ''
create or replace function public.cm_role() returns text
language plpgsql stable security definer set search_path = public, auth as $$
declare r text; em text;
begin
  if auth.uid() is null then return ''; end if;
  select role into r from lq_admins where user_id = auth.uid();
  if r is not null then return r; end if;
  select lower(email) into em from auth.users where id = auth.uid();
  if em is not null and exists (select 1 from cm_mod_emails where email = em) then return 'mod'; end if;
  return '';
end $$;

-- spam check: 'reject:<why>' (never saved), 'hold:<why>' (saved but hidden for review) or null
create or replace function public.cm_check(p text) returns text
language plpgsql immutable as $$
declare t text := lower(coalesce(p, '')); u text;
begin
  if t ~ '(\+92|0092)[\s-]?3\d{2}[\s-]?\d{3}[\s-]?\d{4}' or t ~ '(^|[^0-9])03\d{2}[\s-]?\d{3}[\s-]?\d{4}($|[^0-9])' or t ~ '\+\d[\d\s-]{9,15}\d' then return 'reject:phone'; end if;
  if t ~ '(wa\.me|chat\.whatsapp|t\.me/|telegram\.me|discord\.gg|bit\.ly|tinyurl)' then return 'reject:link'; end if;
  for u in select m[1] from regexp_matches(t, '(?:https?://|www\.)([a-z0-9.-]+)', 'g') as m loop
    if u !~ '(^|\.)(qaziforextips\.com|youtube\.com|youtu\.be|tradingview\.com|forexfactory\.com|investing\.com)$' then return 'reject:link'; end if;
  end loop;
  if t ~ '(whats ?app|واٹس ?ایپ|وٹس ?ایپ|telegram|ٹیلی ?گرام|inbox|in box|ان ?باکس|dm me|message me|account manag|اکاؤنٹ ?مینج|اکاونٹ ?مینج|vip group|paid group|signal group|سگنل گروپ|100% ?(profit|sure|guarantee)|guaranteed profit|daily profit|investment plan|double your)' then return 'hold:words'; end if;
  return null;
end $$;

create or replace function public.cm_author(out a_name text, out a_avatar text)
language plpgsql stable security definer set search_path = public, auth as $$
declare m jsonb;
begin
  select coalesce(raw_user_meta_data, '{}'::jsonb) into m from auth.users where id = auth.uid();
  a_name := left(btrim(coalesce(nullif(m ->> 'full_name', ''), nullif(m ->> 'name', ''), nullif(m ->> 'username', ''), 'Trader')), 60);
  a_avatar := left(coalesce(nullif(m ->> 'avatar_custom', ''), nullif(m ->> 'avatar_url', ''), nullif(m ->> 'picture', ''), ''), 400);
end $$;

-- common guard for writing: login, not banned, name not reserved
create or replace function public.cm_guard() returns text
language plpgsql security definer set search_path = public, auth as $$
declare r text := cm_role(); b timestamptz; nm text; av text;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select until into b from cm_bans where user_id = auth.uid();
  if b is not null and b > now() then raise exception 'banned until %', to_char(b at time zone 'Asia/Karachi', 'DD Mon YYYY'); end if;
  select a.a_name, a.a_avatar into nm, av from cm_author() a;
  if r = '' and nm ~* '(qazi|qft|admin|moderator|support|قاضی|ایڈمن)' then raise exception 'name reserved'; end if;
  return r;
end $$;

create or replace function public.cm_post(p_sym text, p_tf text, p_kind text, p_body text, p_img text default null, p_snap jsonb default null)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare r text := cm_guard(); chk text; nm text; av text; nid bigint; b text := btrim(coalesce(p_body, ''));
begin
  if p_sym is null or p_sym !~ '^[A-Za-z0-9._!-]{1,30}$' then raise exception 'bad symbol'; end if;
  if p_kind not in ('q', 'a', 'l') then raise exception 'bad type'; end if;
  if length(b) < 3 then raise exception 'too short'; end if;
  if length(b) > 3000 then raise exception 'too long'; end if;
  if p_img is not null and p_img !~ ('^' || auth.uid()::text || '/[0-9]{10,14}\.webp$') then raise exception 'bad image'; end if;
  if p_snap is not null and length(p_snap::text) > 80000 then raise exception 'drawings too big'; end if;
  if r = '' then
    if exists (select 1 from cm_posts where user_id = auth.uid() and created_at > now() - interval '60 seconds') then raise exception 'slow down'; end if;
    if (select count(*) from cm_posts where user_id = auth.uid() and created_at > now() - interval '1 day') >= 15 then raise exception 'daily limit'; end if;
  end if;
  chk := cm_check(b);
  if chk like 'reject:%' then raise exception '%', chk; end if;
  select a.a_name, a.a_avatar into nm, av from cm_author() a;
  insert into cm_posts (user_id, sym, tf, kind, body, img, snap, a_name, a_avatar, a_role, hidden, hide_why, approved)
    values (auth.uid(), upper(p_sym), left(coalesce(p_tf, ''), 10), p_kind, b, p_img, p_snap, nm, av, r,
            r = '' and chk is not null, case when r = '' and chk is not null then 'auto' else '' end, r <> '')
    returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'held', r = '' and chk is not null);
end $$;

create or replace function public.cm_reply(p_post bigint, p_body text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare r text := cm_guard(); chk text; nm text; av text; nid bigint; b text := btrim(coalesce(p_body, '')); held boolean;
begin
  if not exists (select 1 from cm_posts where id = p_post and (not hidden or user_id = auth.uid() or r <> '')) then raise exception 'post not found'; end if;
  if length(b) < 1 then raise exception 'too short'; end if;
  if length(b) > 1500 then raise exception 'too long'; end if;
  if r = '' then
    if exists (select 1 from cm_replies where user_id = auth.uid() and created_at > now() - interval '15 seconds') then raise exception 'slow down'; end if;
    if (select count(*) from cm_replies where user_id = auth.uid() and created_at > now() - interval '1 day') >= 80 then raise exception 'daily limit'; end if;
  end if;
  chk := cm_check(b);
  if chk like 'reject:%' then raise exception '%', chk; end if;
  held := r = '' and chk is not null;
  select a.a_name, a.a_avatar into nm, av from cm_author() a;
  insert into cm_replies (post_id, user_id, body, a_name, a_avatar, a_role, hidden, hide_why)
    values (p_post, auth.uid(), b, nm, av, r, held, case when held then 'auto' else '' end) returning id into nid;
  if not held then update cm_posts set replies = replies + 1 where id = p_post; end if;
  return jsonb_build_object('ok', true, 'id', nid, 'held', held);
end $$;

create or replace function public.cm_like(p_post bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare liked boolean; n int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if exists (select 1 from cm_likes where post_id = p_post and user_id = auth.uid()) then
    delete from cm_likes where post_id = p_post and user_id = auth.uid(); liked := false;
    update cm_posts set likes = greatest(0, likes - 1) where id = p_post returning likes into n;
  else
    insert into cm_likes (post_id, user_id) values (p_post, auth.uid()); liked := true;
    update cm_posts set likes = likes + 1 where id = p_post returning likes into n;
  end if;
  return jsonb_build_object('liked', liked, 'likes', coalesce(n, 0));
end $$;

create or replace function public.cm_report(p_kind text, p_id bigint, p_reason text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_kind not in ('p', 'r') then raise exception 'bad kind'; end if;
  insert into cm_reports (kind, target, user_id, reason) values (p_kind, p_id, auth.uid(), left(coalesce(p_reason, ''), 200)) on conflict do nothing;
  if not found then return jsonb_build_object('ok', true, 'again', true); end if;
  if p_kind = 'p' then
    update cm_posts set reports = reports + 1 where id = p_id returning reports into n;
    update cm_posts set hidden = true, hide_why = 'reports' where id = p_id and n >= 3 and a_role = '' and not hidden;
  else
    update cm_replies set reports = reports + 1 where id = p_id returning reports into n;
    update cm_replies set hidden = true, hide_why = 'reports' where id = p_id and n >= 3 and a_role = '' and not hidden;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- delete: the author, or any moderator
create or replace function public.cm_delete(p_kind text, p_id bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r text := cm_role(); pid bigint; was_hidden boolean;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_kind = 'p' then
    delete from cm_posts where id = p_id and (user_id = auth.uid() or r <> '');
  else
    delete from cm_replies where id = p_id and (user_id = auth.uid() or r <> '') returning post_id, hidden into pid, was_hidden;
    if pid is not null and not was_hidden then update cm_posts set replies = greatest(0, replies - 1) where id = pid; end if;
  end if;
  if not found and pid is null then raise exception 'not allowed'; end if;
  return jsonb_build_object('ok', true);
end $$;

-- moderator actions: hide / show / verify / unverify (reply) / approve / unapprove (post, for public pages)
create or replace function public.cm_mod(p_kind text, p_id bigint, p_act text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r text := cm_role(); pid bigint; h boolean;
begin
  if r = '' then raise exception 'moderators only'; end if;
  if p_kind = 'p' then
    if p_act = 'hide' then update cm_posts set hidden = true, hide_why = 'mod' where id = p_id;
    elsif p_act = 'show' then update cm_posts set hidden = false, hide_why = '', reports = 0 where id = p_id;
    elsif p_act = 'approve' then update cm_posts set approved = true, hidden = false, hide_why = '' where id = p_id;
    elsif p_act = 'unapprove' then update cm_posts set approved = false where id = p_id;
    else raise exception 'bad action'; end if;
  else
    select post_id, hidden into pid, h from cm_replies where id = p_id;
    if pid is null then raise exception 'not found'; end if;
    if p_act = 'hide' then update cm_replies set hidden = true, hide_why = 'mod' where id = p_id; if not h then update cm_posts set replies = greatest(0, replies - 1) where id = pid; end if;
    elsif p_act = 'show' then update cm_replies set hidden = false, hide_why = '', reports = 0 where id = p_id; if h then update cm_posts set replies = replies + 1 where id = pid; end if;
    elsif p_act = 'verify' then update cm_replies set verified = true where id = p_id;
    elsif p_act = 'unverify' then update cm_replies set verified = false where id = p_id;
    else raise exception 'bad action'; end if;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.cm_ban(p_kind text, p_id bigint, p_days int, p_reason text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare r text := cm_role(); u uuid; tr text;
begin
  if r = '' then raise exception 'moderators only'; end if;
  if p_kind = 'p' then select user_id, a_role into u, tr from cm_posts where id = p_id; else select user_id, a_role into u, tr from cm_replies where id = p_id; end if;
  if u is null then raise exception 'not found'; end if;
  if tr <> '' and r <> 'owner' then raise exception 'only Dr. Qazi can ban a moderator'; end if;
  if p_days <= 0 then delete from cm_bans where user_id = u; return jsonb_build_object('ok', true, 'unbanned', true); end if;
  insert into cm_bans (user_id, until, reason, by_user) values (u, now() + make_interval(days => least(p_days, 3650)), left(coalesce(p_reason, ''), 200), auth.uid())
    on conflict (user_id) do update set until = excluded.until, reason = excluded.reason, by_user = excluded.by_user, created_at = now();
  update cm_posts set hidden = true, hide_why = 'ban' where user_id = u and not hidden and created_at > now() - interval '3 days';
  update cm_replies set hidden = true, hide_why = 'ban' where user_id = u and not hidden and created_at > now() - interval '3 days';
  return jsonb_build_object('ok', true);
end $$;

-- owner: manage community moderators by Gmail address
create or replace function public.cm_mods() returns jsonb
language plpgsql security definer set search_path = public, auth as $$
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  return jsonb_build_object(
    'mods', coalesce((select jsonb_agg(jsonb_build_object('email', email, 'name', name, 'added_at', added_at) order by added_at) from cm_mod_emails), '[]'::jsonb),
    'staff', coalesce((select jsonb_agg(jsonb_build_object('email', u.email, 'role', a.role)) from lq_admins a join auth.users u on u.id = a.user_id), '[]'::jsonb));
end $$;
create or replace function public.cm_mod_set(p_email text, p_name text default '', p_add boolean default true) returns jsonb
language plpgsql security definer set search_path = public as $$
declare em text := lower(btrim(coalesce(p_email, '')));
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  if em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Enter a valid email'; end if;
  if p_add then insert into cm_mod_emails (email, name) values (em, left(btrim(coalesce(p_name, '')), 60)) on conflict (email) do update set name = excluded.name;
  else delete from cm_mod_emails where email = em; end if;
  return jsonb_build_object('ok', true);
end $$;

-- JSON of one post for the reader
create or replace function public.cm_pj(p public.cm_posts, r text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', p.id, 'sym', p.sym, 'tf', p.tf, 'kind', p.kind, 'body', p.body, 'img', p.img, 'snap', p.snap is not null,
    'name', p.a_name, 'avatar', p.a_avatar, 'role', p.a_role, 'likes', p.likes, 'replies', p.replies, 'at', p.created_at,
    'mine', p.user_id = auth.uid(), 'liked', exists (select 1 from cm_likes l where l.post_id = p.id and l.user_id = auth.uid()),
    'hidden', p.hidden, 'why', case when r <> '' or p.user_id = auth.uid() then p.hide_why else '' end, 'approved', p.approved,
    'reports', case when r <> '' then p.reports else 0 end)
$$;

-- feed: one symbol (or all), newest first, 20 at a time
create or replace function public.cm_feed(p_sym text default null, p_before bigint default null, p_kind text default null, p_limit int default 20)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r text := cm_role();
begin
  return jsonb_build_object('role', r, 'posts', coalesce((select jsonb_agg(cm_pj(s.p, r) order by (s.p).id desc) from (
    select p from cm_posts p
    where (p_sym is null or p.sym = upper(p_sym)) and (p_before is null or p.id < p_before) and (p_kind is null or p.kind = p_kind)
      and (not p.hidden or p.user_id = auth.uid() or r <> '')
    order by p.id desc limit least(greatest(coalesce(p_limit, 20), 1), 50)) s), '[]'::jsonb));
end $$;

-- one post with its replies (verified answers first) and its drawings
create or replace function public.cm_thread(p_id bigint)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r text := cm_role(); p cm_posts;
begin
  select * into p from cm_posts where id = p_id and (not hidden or user_id = auth.uid() or r <> '');
  if p.id is null then return null; end if;
  return jsonb_build_object('role', r, 'post', cm_pj(p, r), 'snap', p.snap, 'replies', coalesce((select jsonb_agg(jsonb_build_object(
      'id', x.id, 'body', x.body, 'name', x.a_name, 'avatar', x.a_avatar, 'role', x.a_role, 'verified', x.verified, 'at', x.created_at,
      'mine', x.user_id = auth.uid(), 'hidden', x.hidden, 'why', case when r <> '' or x.user_id = auth.uid() then x.hide_why else '' end,
      'reports', case when r <> '' then x.reports else 0 end) order by x.verified desc, x.id)
    from cm_replies x where x.post_id = p.id and (not x.hidden or x.user_id = auth.uid() or r <> '')), '[]'::jsonb));
end $$;

-- moderators: everything hidden or reported, newest first
create or replace function public.cm_queue()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r text := cm_role();
begin
  if r = '' then raise exception 'moderators only'; end if;
  return jsonb_build_object(
    'posts', coalesce((select jsonb_agg(cm_pj(s.p, r) order by (s.p).id desc) from (select p from cm_posts p where p.hidden or p.reports > 0 order by p.id desc limit 50) s), '[]'::jsonb),
    'replies', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'post_id', x.post_id, 'body', x.body, 'name', x.a_name, 'hidden', x.hidden, 'why', x.hide_why, 'reports', x.reports, 'at', x.created_at) order by x.id desc)
      from (select * from cm_replies where hidden or reports > 0 order by id desc limit 50) x), '[]'::jsonb));
end $$;

revoke execute on function public.cm_role(), public.cm_check(text), public.cm_author(), public.cm_guard(), public.cm_pj(public.cm_posts, text),
  public.cm_post(text, text, text, text, text, jsonb), public.cm_reply(bigint, text), public.cm_like(bigint), public.cm_report(text, bigint, text),
  public.cm_delete(text, bigint), public.cm_mod(text, bigint, text), public.cm_ban(text, bigint, int, text), public.cm_mods(), public.cm_mod_set(text, text, boolean),
  public.cm_feed(text, bigint, text, int), public.cm_thread(bigint), public.cm_queue() from public, anon, authenticated;
grant execute on function public.cm_feed(text, bigint, text, int), public.cm_thread(bigint) to anon, authenticated;
grant execute on function public.cm_role(), public.cm_post(text, text, text, text, text, jsonb), public.cm_reply(bigint, text), public.cm_like(bigint),
  public.cm_report(text, bigint, text), public.cm_delete(text, bigint), public.cm_mod(text, bigint, text), public.cm_ban(text, bigint, int, text),
  public.cm_mods(), public.cm_mod_set(text, text, boolean), public.cm_queue() to authenticated;

-- pictures: public bucket, each user writes only in their own folder
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('community', 'community', true, 400000, array['image/webp'])
  on conflict (id) do update set public = true, file_size_limit = 400000, allowed_mime_types = array['image/webp'];
drop policy if exists "cm own upload" on storage.objects;
create policy "cm own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'community' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "cm own delete" on storage.objects;
create policy "cm own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'community' and (storage.foldername(name))[1] = auth.uid()::text);
