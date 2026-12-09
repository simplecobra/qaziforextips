// QFT Academy push sender (Supabase Edge Function "qa-push", JWT check off; called by pg_cron).
// ?mode=results : TP/SL results that closed since the last run
// ?mode=remind  : 8 PM PKT weekday streak reminder
// ?mode=init    : only make sure the VAPID key pair exists
// ?mode=alerts  : live-chart price alerts (every minute): check prices (Binance / Deriv), push the ones that were hit
// The VAPID key pair is created here on the first run and kept in the locked table push_keys, so nobody has to handle a secret.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { "content-type": "application/json" } });

// last 3 one-minute candles [open time, high, low] and the latest price, so a quick spike between two runs is not missed
async function binPx(code: string) {
  for (const host of ["https://data-api.binance.vision", "https://api.binance.com"]) {
    try {
      const rows = await (await fetch(`${host}/api/v3/klines?symbol=${code}&interval=1m&limit=3`)).json();
      if (!Array.isArray(rows) || !rows.length) continue;
      return { c: rows.map((x: (string | number)[]) => [Math.floor(+x[0] / 1000), +x[2], +x[3]]), px: +rows[rows.length - 1][4] };
    } catch (_) { /* try the next host */ }
  }
  return null;
}
type Px = { c: number[][]; px: number };
function derPx(code: string): Promise<Px | null> {
  return new Promise((resolve) => {
    let done = false;
    const ws = new WebSocket("wss://api.derivws.com/trading/v1/options/ws/public");
    const end = (v: Px | null) => { if (done) return; done = true; try { ws.close(); } catch (_) { /* closed */ } resolve(v); };
    const t = setTimeout(() => end(null), 8000);
    ws.onopen = () => ws.send(JSON.stringify({ ticks_history: code, style: "candles", granularity: 60, count: 3, end: "latest" }));
    ws.onmessage = (e) => { clearTimeout(t); try { const d = JSON.parse(String(e.data)); const c = d.candles || []; if (!c.length) return end(null);
      end({ c: c.map((x: Record<string, number>) => [+x.epoch, +x.high, +x.low]), px: +c[c.length - 1].close }); } catch (_) { end(null); } };
    ws.onerror = () => { clearTimeout(t); end(null); };
  });
}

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
  let r;
  if (mode === "alerts") {
    const c = await sb.rpc("qa_alert_codes");
    if (c.error) return json({ error: c.error.message });
    const codes = (c.data || []) as Array<{ feed: string; code: string }>;
    if (!codes.length) return json({ mode, codes: 0 });
    const px = (await Promise.all(codes.map((x) => (x.feed === "b" ? binPx(x.code) : derPx(x.code)).then((p) => (p ? { feed: x.feed, code: x.code, ...p } : null)).catch(() => null)))).filter(Boolean);
    r = await sb.rpc("qa_alert_fire", { p_px: px });
  } else r = await sb.rpc(mode === "remind" ? "qa_push_remind_jobs" : "qa_push_result_jobs");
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
