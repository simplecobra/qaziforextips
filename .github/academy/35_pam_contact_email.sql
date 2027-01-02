-- Optional email of a PAM student, used only to send a password reset link (login stays the broker account number).
-- Nobody but the server function "pam-auth" and the teacher views read it. Safe to run again.
alter table public.pam_students add column if not exists contact_email text not null default '';
