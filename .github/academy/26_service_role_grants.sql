-- 13 Dec 2026: the pam-auth edge function (account-number signup) failed with "This batch code is not valid"
-- because service_role had no privileges on these tables (the query errored, so the code looked invalid).
grant usage on schema public to service_role;
grant select, insert, update, delete on public.batch_codes, public.pam_students, public.profiles, public.lq_admins to service_role;
