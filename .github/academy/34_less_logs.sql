-- 34: fewer Supabase logs (23 Dec 2026). The every-minute jobs call the edge function only when there is something to check.
select cron.alter_job((select jobid from cron.job where jobname = 'qa-ind'),
  command := $c$select extensions.http_post('https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=ind', '{}', 'application/json') where exists (select 1 from public.ind_alerts where fired_at is null)$c$);
select cron.alter_job((select jobid from cron.job where jobname = 'qa-alerts'),
  command := $c$select extensions.http_post('https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qa-push?mode=alerts', '{}', 'application/json') where exists (select 1 from public.price_alerts where fired_at is null)$c$);
-- news reminders go 30 and 5 minutes before an event: every 5 minutes is enough
select cron.alter_job((select jobid from cron.job where jobname = 'qa-news'), schedule := '*/5 * * * *');
-- keep only 3 days of job history
delete from cron.job_run_details where start_time < now() - interval '3 days';
select cron.schedule('qa-cron-clean', '40 21 * * *', $c$delete from cron.job_run_details where start_time < now() - interval '3 days'$c$);
select string_agg(jobname || ' | ' || schedule || ' | ' || active || ' | ' || right(command, 75), E'\n' order by jobid) as jobs, (select count(*) from cron.job_run_details) as history from cron.job;
