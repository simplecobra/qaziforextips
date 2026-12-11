-- QFT Academy (11 Dec 2026): assistant teachers (e.g. Irfan Bhutto) in the Teacher Panel.
-- Role 'owner' (Dr. Qazi) can do everything. Role 'staff' can do everything EXCEPT things that change a result:
--   mark a quiz pass/fail by hand, delete an attempt (retake), issue/take back a certificate, and manage teachers.
-- The owner adds a teacher by Gmail address; the teacher gets access the first time they sign in with that email.
alter table public.lq_admins add column if not exists role text not null default 'owner';
alter table public.lq_admins drop constraint if exists lq_admins_role_chk;
alter table public.lq_admins add constraint lq_admins_role_chk check (role in ('owner', 'staff'));
create table if not exists public.lq_staff_emails (email text primary key, name text not null default '', added_at timestamptz not null default now());
alter table public.lq_staff_emails enable row level security;
revoke all on public.lq_staff_emails from anon, authenticated;

create or replace function public.lq_is_owner() returns boolean
language sql stable security definer set search_path = public as $$ select exists(select 1 from lq_admins where user_id = auth.uid() and role = 'owner') $$;

-- role of the signed-in user ('owner' / 'staff' / null); links an invited email on first sign-in
create or replace function public.lq_my_role() returns text
language plpgsql security definer set search_path = public, auth as $$
declare em text; r text;
begin
  if auth.uid() is null then return null; end if;
  select role into r from lq_admins where user_id = auth.uid();
  if r is not null then return r; end if;
  select lower(email) into em from auth.users where id = auth.uid();
  if em is not null and exists(select 1 from lq_staff_emails where email = em) then
    insert into lq_admins(user_id, role) values (auth.uid(), 'staff') on conflict (user_id) do nothing;
    return 'staff';
  end if;
  return null;
end $$;

create or replace function public.lq_admin_staff() returns jsonb
language plpgsql security definer set search_path = public, auth as $$
begin
  if not lq_is_owner() then raise exception 'Only Dr. Qazi can manage teachers'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('email', s.email, 'name', s.name, 'added_at', s.added_at,
      'joined', exists(select 1 from lq_admins a join auth.users u on u.id = a.user_id where lower(u.email) = s.email)) order by s.added_at)
    from lq_staff_emails s), '[]'::jsonb);
end $$;

create or replace function public.lq_admin_staff_set(p_email text, p_name text default '', p_add boolean default true) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare em text := lower(btrim(coalesce(p_email, '')));
begin
  if not lq_is_owner() then raise exception 'Only Dr. Qazi can manage teachers'; end if;
  if em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Enter a valid email'; end if;
  if p_add then
    insert into lq_staff_emails(email, name) values (em, left(btrim(coalesce(p_name, '')), 60))
      on conflict (email) do update set name = excluded.name;
    insert into lq_admins(user_id, role) select id, 'staff' from auth.users where lower(email) = em on conflict (user_id) do nothing;
  else
    delete from lq_staff_emails where email = em;
    delete from lq_admins a using auth.users u where u.id = a.user_id and lower(u.email) = em and a.role = 'staff';
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- owner-only: pass/fail by hand, delete an attempt, certificate
do $do$
declare f text; def text;
begin
  foreach f in array array['public.lq_admin_override(uuid,text,text)', 'public.lq_admin_reset_attempt(uuid,text)', 'public.lq_admin_cert(uuid,boolean)'] loop
    def := pg_get_functiondef(f::regprocedure);
    def := replace(def, 'if not lq_is_admin() then raise exception ''admin only''; end if;',
                        'if not lq_is_owner() then raise exception ''Only Dr. Qazi can do this (pass/fail, retake or certificate)''; end if;');
    if position('lq_is_owner()' in def) = 0 then raise exception 'guard not found in %', f; end if;
    execute def;
  end loop;
end $do$;

revoke execute on function public.lq_admin_staff(), public.lq_admin_staff_set(text, text, boolean), public.lq_my_role(), public.lq_is_owner() from public, anon;
grant execute on function public.lq_admin_staff(), public.lq_admin_staff_set(text, text, boolean), public.lq_my_role(), public.lq_is_owner() to authenticated;
