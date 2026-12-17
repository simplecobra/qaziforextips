// QFT Academy push sender (Supabase Edge Function "qa-push", JWT check off; called by pg_cron).
// ?mode=results : TP/SL results that closed since the last run
// ?mode=remind  : 8 PM PKT weekday streak reminder
// ?mode=init    : only make sure the VAPID key pair exists
// ?mode=alerts  : live-chart price alerts (every minute): check prices (Binance / Deriv), push the ones that were hit
// ?mode=ind     : live-chart indicator alerts (every minute): RSI / EMA / SMA / price on closed candles, push the ones that were hit
// ?mode=bcast   : QFT Notifications (17 Dec 2026): send up to 100 queued notices (owner tests first), report counts back
// ?mode=yt      : every 15 min: new YouTube video (not a Short) -> automatic "video" notice (first run only remembers what exists)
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

// closed candles for indicator alerts: [open epoch, close], oldest first (the candle still forming is left out)
const BIV: Record<number, string> = { 60: "1m", 300: "5m", 900: "15m", 1800: "30m", 3600: "1h", 7200: "2h", 14400: "4h", 86400: "1d" };
async function binCloses(code: string, tf: number): Promise<number[][] | null> {
  for (const host of ["https://data-api.binance.vision", "https://api.binance.com"]) {
    try {
      const rows = await (await fetch(`${host}/api/v3/klines?symbol=${code}&interval=${BIV[tf]}&limit=600`)).json();
      if (!Array.isArray(rows) || rows.length < 3) continue;
      return rows.slice(0, -1).map((x: (string | number)[]) => [Math.floor(+x[0] / 1000), +x[4]]);
    } catch (_) { /* next host */ }
  }
  return null;
}
function derCloses(code: string, tf: number): Promise<number[][] | null> {
  return new Promise((resolve) => {
    let done = false;
    const ws = new WebSocket("wss://api.derivws.com/trading/v1/options/ws/public");
    const end = (v: number[][] | null) => { if (done) return; done = true; try { ws.close(); } catch (_) { /* closed */ } resolve(v); };
    const t = setTimeout(() => end(null), 9000);
    ws.onopen = () => ws.send(JSON.stringify({ ticks_history: code, style: "candles", granularity: tf, count: 600, end: "latest" }));
    ws.onmessage = (e) => { clearTimeout(t); try { const d = JSON.parse(String(e.data)); const c = d.candles || []; if (c.length < 3) return end(null);
      end(c.slice(0, -1).map((x: Record<string, number>) => [+x.epoch, +x.close])); } catch (_) { end(null); } };
    ws.onerror = () => { clearTimeout(t); end(null); };
  });
}
function indVals(kind: string, len: number, cl: number[]): (number | null)[] {
  const out: (number | null)[] = [];
  if (kind === "price") return cl.slice();
  if (kind === "sma") { let s = 0; cl.forEach((v, i) => { s += v; if (i >= len) s -= cl[i - len]; out.push(i >= len - 1 ? s / len : null); }); return out; }
  if (kind === "ema") { const k = 2 / (len + 1); let e: number | null = null, s = 0; cl.forEach((v, i) => { if (i < len) { s += v; out.push(null); if (i === len - 1) { e = s / len; out[i] = e; } return; } e = v * k + (e as number) * (1 - k); out.push(e); }); return out; }
  let g = 0, l = 0; cl.forEach((v, i) => { if (i === 0) { out.push(null); return; } const d = v - cl[i - 1], up = Math.max(d, 0), dn = Math.max(-d, 0);
    if (i <= len) { g += up; l += dn; if (i === len) { g /= len; l /= len; out.push(l === 0 ? 100 : 100 - 100 / (1 + g / l)); } else out.push(null); return; }
    g = (g * (len - 1) + up) / len; l = (l * (len - 1) + dn) / len; out.push(l === 0 ? 100 : 100 - 100 / (1 + g / l)); });
  return out;
}
async function indJobs() {
  const c = await sb.rpc("qa_ind_list");
  if (c.error) return { error: c.error };
  const list = (c.data || []) as Array<{ id: number; feed: string; code: string; tf: number; kind: string; len: number; op: string; level: number; last_bar: number | null; last_val: number | null; since: number }>;
  if (!list.length) return { data: [] };
  const keys = [...new Set(list.map((a) => a.feed + "|" + a.code + "|" + a.tf))];
  const got: Record<string, number[][] | null> = {};
  await Promise.all(keys.map(async (k) => { const [f, code, tf] = k.split("|"); got[k] = await (f === "b" ? binCloses(code, +tf) : derCloses(code, +tf)).catch(() => null); }));
  const upd: Array<{ id: number; bar: number; val: number; hit: boolean }> = [];
  for (const a of list) {
    const rows = got[a.feed + "|" + a.code + "|" + a.tf]; if (!rows || rows.length < 3) continue;
    const v = indVals(a.kind, a.len, rows.map((r) => r[1])), n = rows.length, bar = rows[n - 1][0], cur = v[n - 1], prev = v[n - 2];
    if (cur === null || prev === null || (a.last_bar !== null && bar <= a.last_bar)) continue;
    const L = +a.level, fresh = bar + a.tf > a.since;
    const hit = fresh && (a.op === "cu" ? prev < L && cur >= L : a.op === "cd" ? prev > L && cur <= L : a.op === "cx" ? (prev < L && cur >= L) || (prev > L && cur <= L) : a.op === "gt" ? cur > L : cur < L);
    upd.push({ id: a.id, bar, val: +cur.toFixed(6), hit });
  }
  if (!upd.length) return { data: [] };
  return await sb.rpc("qa_ind_fire", { p: upd });
}


// YouTube: newest videos from the channel feed; Shorts are left out (a Short's /shorts/ID page answers 200, a normal video redirects)
async function ytChannel(handle: string): Promise<string | null> {
  try {
    const h = await (await fetch(`https://www.youtube.com/${handle.startsWith("@") ? handle : "@" + handle}`, { headers: { "accept-language": "en" } })).text();
    const m = h.match(/"(?:externalId|channelId)":"(UC[A-Za-z0-9_-]{22})"/) || h.match(/channel_id=(UC[A-Za-z0-9_-]{22})/);
    return m ? m[1] : null;
  } catch (_) { return null; }
}
async function isShort(id: string): Promise<boolean> {
  try { const r = await fetch(`https://www.youtube.com/shorts/${id}`, { redirect: "manual" }); return r.status === 200; } catch (_) { return false; }
}
const unx = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
async function ytCheck() {
  const st = await sb.rpc("qa_notify_settings");
  if (st.error) return { error: st.error.message };
  const s = st.data as { yt_auto: boolean; yt_handle: string; yt_channel: string | null };
  if (!s?.yt_auto) return { off: true };
  let ch = s.yt_channel;
  if (!ch) { ch = await ytChannel(s.yt_handle); if (!ch) return { error: "channel id not found" }; await sb.rpc("qa_notify_set_channel", { p_channel: ch }); }
  const xml = await (await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${ch}`)).text();
  const items = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
    const e = m[1];
    return { id: (e.match(/<yt:videoId>([^<]+)</) || [])[1], title: unx((e.match(/<title>([^<]*)</) || [])[1] || "") };
  }).filter((x) => x.id);
  if (!items.length) return { error: "feed empty", ch };
  const nw = await sb.rpc("qa_yt_new", { p_ids: items.map((x) => x.id) });
  if (nw.error) return { error: nw.error.message };
  const fresh = (nw.data || []) as string[];
  const made: unknown[] = [];
  for (const id of fresh.slice(0, 3)) {
    if (await isShort(id)) { made.push({ id, short: true }); continue; }
    const it = items.find((x) => x.id === id)!;
    const r = await sb.rpc("qa_notice_auto", { p: { cat: "video", ref: "yt:" + id, title: "🎬 Nayi video: " + it.title.slice(0, 70),
      body: "Qazi Forex Tips par nayi video aa gayi hai. Abhi dekhein.", url: "https://www.youtube.com/watch?v=" + id,
      image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } });
    made.push({ id, r: r.data, e: r.error?.message });
  }
  return { ch, items: items.length, fresh: fresh.length, made };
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
  if (mode === "yt") {
    const y: Record<string, unknown> = await ytCheck();
    if (!Array.isArray(y.made) || !y.made.length) return json({ mode, ...y });
    // fall through to send what was queued (owner preview or everyone)
  }
  webpush.setVapidDetails(k.subject, k.public_key, k.private_key);
  let r;
  if (mode === "alerts") {
    const c = await sb.rpc("qa_alert_codes");
    if (c.error) return json({ error: c.error.message });
    const codes = (c.data || []) as Array<{ feed: string; code: string }>;
    if (!codes.length) return json({ mode, codes: 0 });
    const px = (await Promise.all(codes.map((x) => (x.feed === "b" ? binPx(x.code) : derPx(x.code)).then((p) => (p ? { feed: x.feed, code: x.code, ...p } : null)).catch(() => null)))).filter(Boolean);
    r = await sb.rpc("qa_alert_fire", { p_px: px });
  } else if (mode === "ind") r = await indJobs();
  else if (mode === "bcast" || mode === "yt") r = await sb.rpc("qa_bcast_jobs");
  else r = await sb.rpc(mode === "remind" ? "qa_push_remind_jobs" : "qa_push_result_jobs");
  if (r.error) return json({ error: r.error.message });
  const jobs = (r.data || []) as Array<Record<string, string>>;
  let sent = 0, gone = 0, failed = 0;
  const per: Record<string, { nid: string; test: boolean; sent: number; gone: number; failed: number }> = {};
  const one = async (j: Record<string, string>) => {
    const key = j.nid ? j.nid + "|" + j.test : "";
    if (key && !per[key]) per[key] = { nid: j.nid, test: String(j.test) === "true", sent: 0, gone: 0, failed: 0 };
    try {
      await webpush.sendNotification({ endpoint: j.endpoint, keys: { p256dh: j.p256dh, auth: j.auth } },
        JSON.stringify({ title: j.title, body: j.body, url: j.url, tag: j.tag, image: j.image || undefined }), { TTL: j.nid ? 24 * 3600 : 6 * 3600, urgency: "high" }); // high: Android delivers at once, even when the phone is idle (Doze)
      sent++; if (key) per[key].sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { await sb.from("push_subs").delete().eq("endpoint", j.endpoint); gone++; if (key) per[key].gone++; }
      else { failed++; if (key) per[key].failed++; }
    }
  };
  for (let i = 0; i < jobs.length; i += 20) await Promise.all(jobs.slice(i, i + 20).map(one));
  if (mode === "bcast" || mode === "yt") await sb.rpc("qa_bcast_done", { p: Object.values(per) });
  return json({ mode, jobs: jobs.length, sent, gone, failed });
});
