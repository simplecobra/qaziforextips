-- QFT own ads (20 Dec 2026): small promo popups (YouTube subscribe, FB group, WhatsApp, admission ...)
-- managed from qft-ads-admin.html (owner only). Visitors read active ads with qft_ads_live() and send counts with qft_ad_hit().

create table if not exists public.qft_ads (
  id bigint generated always as identity primary key,
  name text not null default 'Ad',
  active boolean not null default false,
  ad jsonb not null default '{}'::jsonb,          -- look + rules (kind, title, body, image, link, colors, pages, timing ...)
  start_at timestamptz,
  end_at timestamptz,
  weight int not null default 1,
  views bigint not null default 0,
  clicks bigint not null default 0,
  closes bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.qft_ads enable row level security;   -- no direct access; only the functions below

create table if not exists public.qft_ads_settings (
  id int primary key default 1 check (id = 1),
  s jsonb not null default '{"on":true,"gap":3,"maxSession":3,"maxDay":6}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.qft_ads_settings(id) values (1) on conflict (id) do nothing;
alter table public.qft_ads_settings enable row level security;

-- public: active ads now + global settings
create or replace function public.qft_ads_live() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'settings', (select s from qft_ads_settings where id = 1),
    'ads', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'w', weight, 'ad', ad) order by id)
      from qft_ads where active and (start_at is null or start_at <= now()) and (end_at is null or end_at > now())), '[]'::jsonb))
$$;

-- public: count a view / click / close
create or replace function public.qft_ad_hit(p_id bigint, p_kind text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_kind = 'view' then update qft_ads set views = views + 1 where id = p_id and active;
  elsif p_kind = 'click' then update qft_ads set clicks = clicks + 1 where id = p_id and active;
  elsif p_kind = 'close' then update qft_ads set closes = closes + 1 where id = p_id and active;
  end if;
end $$;

-- owner: list everything with stats
create or replace function public.qft_ads_admin() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'Owner only'; end if;
  return jsonb_build_object(
    'settings', (select s from qft_ads_settings where id = 1),
    'ads', coalesce((select jsonb_agg(to_jsonb(a) order by a.active desc, a.updated_at desc) from qft_ads a), '[]'::jsonb));
end $$;

-- owner: create (p_id null) or update an ad
create or replace function public.qft_ad_save(p_id bigint, p_name text, p_active boolean, p_ad jsonb,
  p_start timestamptz default null, p_end timestamptz default null, p_weight int default 1) returns bigint
language plpgsql security definer set search_path = public as $$
declare nid bigint;
begin
  if not lq_is_owner() then raise exception 'Owner only'; end if;
  if p_id is null then
    insert into qft_ads(name, active, ad, start_at, end_at, weight)
      values (left(coalesce(nullif(btrim(p_name), ''), 'Ad'), 80), coalesce(p_active, false), coalesce(p_ad, '{}'::jsonb), p_start, p_end, greatest(1, least(10, coalesce(p_weight, 1))))
      returning id into nid;
  else
    update qft_ads set name = left(coalesce(nullif(btrim(p_name), ''), 'Ad'), 80), active = coalesce(p_active, false), ad = coalesce(p_ad, '{}'::jsonb),
      start_at = p_start, end_at = p_end, weight = greatest(1, least(10, coalesce(p_weight, 1))), updated_at = now()
      where id = p_id returning id into nid;
  end if;
  return nid;
end $$;

create or replace function public.qft_ad_toggle(p_id bigint, p_active boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'Owner only'; end if;
  update qft_ads set active = p_active, updated_at = now() where id = p_id;
end $$;

create or replace function public.qft_ad_delete(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'Owner only'; end if;
  delete from qft_ads where id = p_id;
end $$;

create or replace function public.qft_ad_reset(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'Owner only'; end if;
  update qft_ads set views = 0, clicks = 0, closes = 0 where id = p_id;
end $$;

create or replace function public.qft_ads_settings_set(p_s jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not lq_is_owner() then raise exception 'Owner only'; end if;
  update qft_ads_settings set s = coalesce(p_s, s), updated_at = now() where id = 1;
end $$;

revoke all on function public.qft_ads_admin(), public.qft_ad_save(bigint, text, boolean, jsonb, timestamptz, timestamptz, int),
  public.qft_ad_toggle(bigint, boolean), public.qft_ad_delete(bigint), public.qft_ad_reset(bigint), public.qft_ads_settings_set(jsonb) from anon, public;
grant execute on function public.qft_ads_admin(), public.qft_ad_save(bigint, text, boolean, jsonb, timestamptz, timestamptz, int),
  public.qft_ad_toggle(bigint, boolean), public.qft_ad_delete(bigint), public.qft_ad_reset(bigint), public.qft_ads_settings_set(jsonb) to authenticated;
grant execute on function public.qft_ads_live(), public.qft_ad_hit(bigint, text) to anon, authenticated;

-- ad pictures: public bucket, only the owner can upload / replace / delete
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('qft-ads', 'qft-ads', true, 307200, array['image/webp','image/jpeg','image/png','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 307200, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "qft ads owner insert" on storage.objects;
drop policy if exists "qft ads owner update" on storage.objects;
drop policy if exists "qft ads owner delete" on storage.objects;
create policy "qft ads owner insert" on storage.objects for insert to authenticated with check (bucket_id = 'qft-ads' and public.lq_is_owner());
create policy "qft ads owner update" on storage.objects for update to authenticated using (bucket_id = 'qft-ads' and public.lq_is_owner());
create policy "qft ads owner delete" on storage.objects for delete to authenticated using (bucket_id = 'qft-ads' and public.lq_is_owner());
