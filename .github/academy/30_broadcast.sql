-- QFT Notifications v1 (17 Dec 2026): one place to send a notice to the app, website, live chart and phone/PC push.
-- * Guests (no login) can subscribe too, and every subscriber picks categories.
-- * Owner (Dr. Qazi) writes a notice from a template in qft-notify-admin.html, sends a test to his own devices, then to all.
-- * New YouTube videos (not Shorts) become a notice automatically (edge function qa-push?mode=yt, every 15 min).
--   Until the owner turns on "auto to all", an automatic notice goes to the owner's own devices only.
-- * Sending runs in batches of 100 from a queue (edge function qa-push?mode=bcast, every minute while the queue has rows).
-- Run once in the Supabase SQL editor. Safe to re-run.

-- 1) subscribers: guests allowed, categories per device
alter table public.push_subs alter column user_id drop not null;
alter table public.push_subs add column if not exists topics text[] not null default array['video','tool','lesson','batch','offer','update'];
alter table public.push_subs add column if not exists lang text;
alter table public.push_subs add column if not exists src text;   -- where it was made: app / web / chart / dashboard

create or replace function public.qft_topics_ok(t text[]) returns text[]
language sql immutable as $$
  select coalesce(array_agg(distinct x order by x), '{}') from unnest(coalesce(t, '{}')) x
  where x in ('video','tool','lesson','batch','offer','update','news','gold','live','outlook')
$$;

-- only real browser push services (so nobody can make our server post to another address)
create or replace function public.qft_push_host_ok(e text) returns boolean
language sql immutable as $$
  select length(e) <= 1000 and e ~ '^https://(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.apple\.com)/'
$$;

-- subscribe this device (guest or member). A member's link is never removed by a guest call.
create or replace function public.save_guest_sub(p_endpoint text, p_p256dh text, p_auth text, p_topics text[] default null, p_lang text default null, p_src text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare t text[] := qft_topics_ok(p_topics);
begin
  if not qft_push_host_ok(p_endpoint) then raise exception 'bad endpoint'; end if;
  if length(coalesce(p_p256dh, '')) not between 40 and 200 or length(coalesce(p_auth, '')) not between 10 and 100 then raise exception 'bad keys'; end if;
  if p_topics is null then t := array['batch','lesson','offer','tool','update','video']; end if;
  if auth.uid() is not null then insert into profiles(id) values (auth.uid()) on conflict do nothing; end if;
  insert into push_subs(endpoint, user_id, p256dh, auth, topics, lang, src)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth, t, left(p_lang, 5), left(p_src, 20))
  on conflict (endpoint) do update set user_id = coalesce(auth.uid(), push_subs.user_id), p256dh = excluded.p256dh, auth = excluded.auth,
    topics = case when p_topics is null then push_subs.topics else excluded.topics end,
    lang = coalesce(excluded.lang, push_subs.lang), src = coalesce(push_subs.src, excluded.src);
  return true;
end $$;

create or replace function public.set_sub_topics(p_endpoint text, p_topics text[]) returns boolean
language sql security definer set search_path = public as $$
  update push_subs set topics = qft_topics_ok(p_topics) where endpoint = p_endpoint returning true
$$;
create or replace function public.del_guest_sub(p_endpoint text) returns boolean
language sql security definer set search_path = public as $$
  delete from push_subs where endpoint = p_endpoint returning true
$$;

-- 2) notices
create table if not exists public.qft_notices (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  cat text not null default 'update',
  title text not null,
  body text not null default '',
  url text not null default '/',
  image text,
  banner boolean not null default true,       -- show on the live chart / app banner
  status text not null default 'draft',       -- draft / test / sending / sent / held (auto notice waiting for owner)
  auto boolean not null default false,         -- made by the YouTube check
  queued int not null default 0, sent int not null default 0, gone int not null default 0, failed int not null default 0,
  test_sent int not null default 0);
alter table public.qft_notices add column if not exists ref text;   -- e.g. YouTube video id
create index if not exists qft_notices_sent on public.qft_notices (status, sent_at desc);
alter table public.qft_notices enable row level security;
revoke all on public.qft_notices from anon, authenticated;

create table if not exists public.qft_notice_queue (
  id bigserial primary key,
  notice_id bigint not null references public.qft_notices(id) on delete cascade,
  endpoint text not null,
  test boolean not null default false);
create index if not exists qft_notice_queue_n on public.qft_notice_queue (notice_id);
alter table public.qft_notice_queue enable row level security;
revoke all on public.qft_notice_queue from anon, authenticated;

create table if not exists public.qft_notify_settings (
  id int primary key default 1 check (id = 1),
  auto_all boolean not null default false,     -- false: automatic notices go to the owner only
  yt_auto boolean not null default true,
  yt_handle text not null default '@QaziForexTips',
  yt_channel text);
insert into public.qft_notify_settings(id) values (1) on conflict do nothing;
alter table public.qft_notify_settings enable row level security;
revoke all on public.qft_notify_settings from anon, authenticated;

create table if not exists public.qft_yt_seen (vid text primary key, seen_at timestamptz not null default now());
alter table public.qft_yt_seen enable row level security;
revoke all on public.qft_yt_seen from anon, authenticated;

grant all on public.push_subs, public.qft_notices, public.qft_notice_queue, public.qft_notify_settings, public.qft_yt_seen to service_role;
grant usage, select on all sequences in schema public to service_role;

-- 3) public feed for the bell / inbox / chart banner (sent notices only)
create or replace function public.qft_notices_feed() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 't', sent_at, 'cat', cat, 'title', title, 'body', body, 'url', url,
    'image', image, 'banner', banner) order by sent_at desc), '[]'::jsonb)
  from (select * from qft_notices where status in ('sending','sent') and sent_at is not null order by sent_at desc limit 30) x
$$;

-- 4) owner tools
create or replace function public.qft_clean_url(u text) returns text
language sql immutable as $$
  select case when u ~ '^/[^/]' or u = '/' then u
              when u ~ '^https://(www\.)?qaziforextips\.com(/|$)' then u
              when u ~ '^https://(www\.|m\.)?youtube\.com/' or u ~ '^https://youtu\.be/' then u
              else '/' end
$$;

create or replace function public.qft_notice_save(p jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare nid bigint := nullif(p->>'id', '')::bigint; c text := coalesce(p->>'cat', 'update');
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  if c not in ('video','tool','lesson','batch','offer','update','news','gold','live','outlook') then raise exception 'bad category'; end if;
  if length(trim(coalesce(p->>'title', ''))) < 3 then raise exception 'Title likhein'; end if;
  if nid is null then
    insert into qft_notices(cat, title, body, url, image, banner)
    values (c, left(trim(p->>'title'), 90), left(coalesce(p->>'body', ''), 240), qft_clean_url(coalesce(p->>'url', '/')),
            nullif(left(p->>'image', 400), ''), coalesce((p->>'banner')::boolean, true))
    returning id into nid;
  else
    update qft_notices set cat = c, title = left(trim(p->>'title'), 90), body = left(coalesce(p->>'body', ''), 240),
      url = qft_clean_url(coalesce(p->>'url', '/')), image = nullif(left(p->>'image', 400), ''), banner = coalesce((p->>'banner')::boolean, true)
    where id = nid and status in ('draft', 'test', 'held');
    if not found then raise exception 'Ye notice bheja ja chuka hai, is ko badla nahi ja sakta'; end if;
  end if;
  return nid;
end $$;

-- p_to = 'test' (owner's own devices) or 'all' (every subscriber of that category)
create or replace function public.qft_notice_send(p_id bigint, p_to text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n qft_notices; q int;
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  select * into n from qft_notices where id = p_id for update;
  if not found then raise exception 'notice not found'; end if;
  if p_to = 'test' then
    insert into qft_notice_queue(notice_id, endpoint, test) select n.id, s.endpoint, true from push_subs s where s.user_id = auth.uid();
    get diagnostics q = row_count;
    if q = 0 then raise exception 'Aap ke kisi device par notification on nahi. Pehle isi page par "Is device par on karein" dabayein.'; end if;
    update qft_notices set status = case when status in ('draft','held') then 'test' else status end where id = n.id;
  elsif p_to = 'all' then
    if n.status in ('sending', 'sent') then raise exception 'Ye notice pehle hi sab ko ja chuka hai'; end if;
    insert into qft_notice_queue(notice_id, endpoint) select n.id, s.endpoint from push_subs s where n.cat = any(s.topics);
    get diagnostics q = row_count;
    update qft_notices set status = 'sending', sent_at = now(), queued = q where id = n.id;
  else raise exception 'bad target'; end if;
  return jsonb_build_object('id', n.id, 'queued', q);
end $$;

create or replace function public.qft_notice_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  return (select coalesce(jsonb_agg(to_jsonb(x) - 'ref' order by x.id desc), '[]'::jsonb) from (
    select n.*, (select count(*) from qft_notice_queue q where q.notice_id = n.id) as waiting from qft_notices n order by id desc limit 60) x);
end $$;

create or replace function public.qft_notice_delete(p_id bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  delete from qft_notices where id = p_id and status in ('draft', 'test', 'held');
  return found;
end $$;

-- take a sent notice off the bell / banner (the push already sent cannot be taken back)
create or replace function public.qft_notice_hide(p_id bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  delete from qft_notice_queue where notice_id = p_id;
  update qft_notices set status = 'hidden' where id = p_id and status in ('sending', 'sent');
  return found;
end $$;

create or replace function public.qft_notify_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  select jsonb_build_object(
    'total', count(*), 'guests', count(*) filter (where user_id is null), 'members', count(*) filter (where user_id is not null),
    'mine', count(*) filter (where user_id = auth.uid()),
    'd7', count(*) filter (where created_at > now() - interval '7 days'),
    'topics', (select coalesce(jsonb_object_agg(t, c), '{}'::jsonb) from (select unnest(topics) t, count(*) c from push_subs group by 1) z),
    'settings', (select to_jsonb(s) from qft_notify_settings s where id = 1))
  into r from push_subs;
  return r;
end $$;

create or replace function public.qft_notify_settings_set(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'owner only'; end if;
  update qft_notify_settings set
    auto_all = coalesce((p->>'auto_all')::boolean, auto_all),
    yt_auto = coalesce((p->>'yt_auto')::boolean, yt_auto),
    yt_handle = coalesce(nullif(trim(p->>'yt_handle'), ''), yt_handle),
    yt_channel = case when p ? 'yt_channel' then nullif(trim(p->>'yt_channel'), '') else yt_channel end
  where id = 1;
  return (select to_jsonb(s) from qft_notify_settings s where id = 1);
end $$;

-- 5) jobs for the qa-push edge function (service role only)
create or replace function public.qa_bcast_jobs() returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb;
begin
  with pick as (
    delete from qft_notice_queue where id in (select id from qft_notice_queue order by test desc, id limit 100 for update skip locked)
    returning notice_id, endpoint, test)
  select coalesce(jsonb_agg(jsonb_build_object('nid', n.id, 'test', p.test, 'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
    'tag', 'qft-n' || n.id, 'url', n.url, 'image', n.image,
    'title', case when p.test then '[TEST] ' else '' end || n.title, 'body', n.body)), '[]'::jsonb)
  into out from pick p join qft_notices n on n.id = p.notice_id join push_subs s on s.endpoint = p.endpoint;
  return out;
end $$;

-- edge function reports the counts back: p = [{nid, test, sent, gone, failed}]
create or replace function public.qa_bcast_done(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  for r in select * from jsonb_array_elements(coalesce(p, '[]'::jsonb)) loop
    if (r->>'test')::boolean then
      update qft_notices set test_sent = test_sent + (r->>'sent')::int where id = (r->>'nid')::bigint;
    else
      update qft_notices set sent = sent + (r->>'sent')::int, gone = gone + (r->>'gone')::int, failed = failed + (r->>'failed')::int
      where id = (r->>'nid')::bigint;
    end if;
  end loop;
  update qft_notices n set status = 'sent' where status = 'sending' and not exists (select 1 from qft_notice_queue q where q.notice_id = n.id);
end $$;

-- YouTube: which of these video ids are new? The first run only remembers what is there (sends nothing).
create or replace function public.qa_yt_new(p_ids text[]) returns text[]
language plpgsql security definer set search_path = public as $$
declare first_run boolean := not exists (select 1 from qft_yt_seen); fresh text[];
begin
  select coalesce(array_agg(v), '{}') into fresh from unnest(p_ids) v where v ~ '^[A-Za-z0-9_-]{11}$' and not exists (select 1 from qft_yt_seen s where s.vid = v);
  insert into qft_yt_seen(vid) select unnest(fresh) on conflict do nothing;
  if first_run then return '{}'; end if;
  return fresh;
end $$;

-- automatic notice (YouTube). Goes to all only when the owner has turned on auto_all; otherwise to the owner's devices.
create or replace function public.qa_notice_auto(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare st qft_notify_settings; nid bigint; q int;
begin
  select * into st from qft_notify_settings where id = 1;
  if exists (select 1 from qft_notices where ref = p->>'ref') then return jsonb_build_object('dup', true); end if;
  insert into qft_notices(cat, title, body, url, image, auto, ref, status, sent_at)
  values (coalesce(p->>'cat', 'video'), left(p->>'title', 90), left(coalesce(p->>'body', ''), 240), qft_clean_url(p->>'url'),
          nullif(p->>'image', ''), true, p->>'ref', case when st.auto_all then 'sending' else 'held' end, case when st.auto_all then now() end)
  returning id into nid;
  if st.auto_all then
    insert into qft_notice_queue(notice_id, endpoint) select nid, s.endpoint from push_subs s where coalesce(p->>'cat', 'video') = any(s.topics);
    get diagnostics q = row_count;
    update qft_notices set queued = q where id = nid;
  else
    insert into qft_notice_queue(notice_id, endpoint, test)
    select nid, s.endpoint, true from push_subs s join lq_admins a on a.user_id = s.user_id and a.role = 'owner';
  end if;
  return jsonb_build_object('id', nid, 'all', st.auto_all);
end $$;

create or replace function public.qa_notify_settings() returns jsonb
language sql stable security definer set search_path = public as $$ select to_jsonb(s) from qft_notify_settings s where id = 1 $$;
create or replace function public.qa_notify_set_channel(p_channel text) returns void
language sql security definer set search_path = public as $$ update qft_notify_settings set yt_channel = p_channel where id = 1 and p_channel ~ '^UC[A-Za-z0-9_-]{22}$' $$;

-- 6) permissions
revoke all on function public.save_guest_sub(text,text,text,text[],text,text), public.set_sub_topics(text,text[]), public.del_guest_sub(text),
  public.qft_notices_feed(), public.qft_notice_save(jsonb), public.qft_notice_send(bigint,text), public.qft_notice_list(),
  public.qft_notice_delete(bigint), public.qft_notice_hide(bigint), public.qft_notify_stats(), public.qft_notify_settings_set(jsonb),
  public.qa_bcast_jobs(), public.qa_bcast_done(jsonb), public.qa_yt_new(text[]), public.qa_notice_auto(jsonb),
  public.qa_notify_settings(), public.qa_notify_set_channel(text) from public, anon, authenticated;
grant execute on function public.save_guest_sub(text,text,text,text[],text,text), public.set_sub_topics(text,text[]), public.del_guest_sub(text),
  public.qft_notices_feed(), public.get_push_key() to anon, authenticated;
grant execute on function public.qft_notice_save(jsonb), public.qft_notice_send(bigint,text), public.qft_notice_list(),
  public.qft_notice_delete(bigint), public.qft_notice_hide(bigint), public.qft_notify_stats(), public.qft_notify_settings_set(jsonb) to authenticated;
grant execute on function public.qa_bcast_jobs(), public.qa_bcast_done(jsonb), public.qa_yt_new(text[]), public.qa_notice_auto(jsonb),
  public.qa_notify_settings(), public.qa_notify_set_channel(text) to service_role;

-- 7) schedule: send queue every minute (only when it has rows), YouTube check every 15 minutes
select cron.unschedule('qa-bcast') where exists (select 1 from cron.job where jobname = 'qa-bcast');
select cron.unschedule('qa-yt') where exists (select 1 from cron.job where jobname = 'qa-yt');
select cron.schedule('qa-bcast', '* * * * *', $c$select extensions.http_post('https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=bcast', '{}', 'application/json') where exists (select 1 from public.qft_notice_queue)$c$);
select cron.schedule('qa-yt', '*/15 * * * *', $c$select extensions.http_post('https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=yt', '{}', 'application/json') where (select yt_auto from public.qft_notify_settings where id = 1)$c$);

select (select count(*) from push_subs) subs, (select count(*) from qft_notices) notices, (select count(*) from cron.job where jobname in ('qa-bcast','qa-yt')) jobs;
