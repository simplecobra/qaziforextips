// QFT Academy push sender (Supabase Edge Function "qa-push", JWT check off; called by pg_cron).
// ?mode=results : TP/SL results that closed since the last run
// ?mode=remind  : 8 PM PKT weekday streak reminder
// ?mode=init    : only make sure the VAPID key pair exists
// The VAPID key pair is created here on the first run and kept in the locked table push_keys, so nobody has to handle a secret.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });

Deno.serve(async (req) => {
  const mode = new URL(req.url).searchParams.get("mode") || "results";
  let { data: k } = await sb.from("push_keys").select("*").eq("id", 1).maybeSingle();
  if (!k) {
    const v = webpush.generateVAPIDKeys();
    const row = { id: 1, public_key: v.publicKey, private_key: v.privateKey, subject: "mailto:qaziforextips@gmail.com" };
    const ins = await sb.from("push_keys").insert(row);
    if (ins.error) return json({ error: ins.error.message });
    k = row;
  }
  if (mode === "init") return json({ ok: true, key: k.public_key });
  webpush.setVapidDetails(k.subject, k.public_key, k.private_key);
  const r = await sb.rpc(mode === "remind" ? "qa_push_remind_jobs" : "qa_push_result_jobs");
  if (r.error) return json({ error: r.error.message });
  const jobs = (r.data || []) as Array<Record<string, string>>;
  let sent = 0, gone = 0, failed = 0;
  for (const j of jobs) {
    try {
      await webpush.sendNotification({ endpoint: j.endpoint, keys: { p256dh: j.p256dh, auth: j.auth } },
        JSON.stringify({ title: j.title, body: j.body, url: j.url, tag: j.tag }), { TTL: 6 * 3600 });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { await sb.from("push_subs").delete().eq("endpoint", j.endpoint); gone++; } else failed++;
    }
  }
  return json({ mode, jobs: jobs.length, sent, gone, failed });
});
