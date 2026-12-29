/* QFT Feed on a plain server (Oracle Cloud Always Free): runs the same relay code as the Cloudflare Worker.
   Caddy in front gives HTTPS; this listens on 127.0.0.1:8787. Durable Object storage/alarms are emulated here. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { WebSocketServer } from "ws";
import os from "node:os";
import { HStore } from "./hstore.mjs";
import { News } from "./news.mjs";

const DIR = process.env.QFT_STATE || "/var/lib/qft-feed", ENVF = process.env.QFT_ENV || "/etc/qft-feed/env.json";
const PUBLIC_CB = "https://qft-feed.qazi-basit1.workers.dev"; /* cTrader only knows this callback; the Worker forwards "o-" callbacks here */
fs.mkdirSync(DIR, { recursive: true });

/* ---- log ring (admin can read it at /__log?key=...) ---- */
const LOG = []; const keep = (lvl, a) => { LOG.push(new Date().toISOString() + " " + lvl + " " + a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")); if (LOG.length > 400) LOG.shift(); };
for (const k of ["log", "warn", "error"]) { const o = console[k].bind(console); console[k] = (...a) => { keep(k, a); o(...a); }; }
process.on("unhandledRejection", (e) => console.error("unhandled", String((e && e.stack) || e)));
process.on("uncaughtException", (e) => console.error("uncaught", String((e && e.stack) || e)));

let SECRETS = {}; try { SECRETS = JSON.parse(fs.readFileSync(ENVF, "utf8")); } catch (e) {}
const BUILD = "node-" + (process.env.QFT_BUILD || "dev");

/* ---- Durable Object emulation: one instance per name, JSON-file storage, one alarm each ---- */
class Storage {
  constructor(name) { this.f = path.join(DIR, name.replace(/[^a-z0-9_-]/gi, "_") + ".json"); try { this.m = new Map(Object.entries(JSON.parse(fs.readFileSync(this.f, "utf8")))); } catch (e) { this.m = new Map(); } this.alarmAt = null; this.timer = null; this.owner = null; }
  save() { clearTimeout(this.st); this.st = setTimeout(() => { const t = this.f + ".tmp"; fs.writeFileSync(t, JSON.stringify(Object.fromEntries(this.m))); fs.renameSync(t, this.f); }, 200); }
  async get(k) { return this.m.has(k) ? structuredClone(this.m.get(k)) : undefined; }
  async put(k, v) { this.m.set(k, structuredClone(v)); this.save(); }
  async delete(k) { const had = this.m.delete(k); this.save(); return had; }
  async getAlarm() { return this.alarmAt; }
  async setAlarm(t) { t = +t; clearTimeout(this.timer); this.alarmAt = t; this.timer = setTimeout(() => { this.alarmAt = null; const o = this.owner; if (o && o.obj.alarm) o.ready.then(() => o.obj.alarm()).catch((e) => console.error("alarm", String(e && e.message || e))); }, Math.max(0, t - Date.now())); }
  async deleteAlarm() { clearTimeout(this.timer); this.alarmAt = null; }
}
const objs = new Map();
let Klass = null, ENV = null;
function getObj(name) {
  let o = objs.get(name); if (o) return o;
  const storage = new Storage(name); let init = [];
  const state = { storage, blockConcurrencyWhile: (fn) => { const p = Promise.resolve().then(fn); init.push(p); return p; }, abort() {} };
  o = { name }; o.obj = new Klass(state, ENV); o.ready = Promise.all(init).catch(() => {}); storage.owner = o; objs.set(name, o);
  return o;
}
const HS = new HStore(path.join(DIR, "hist")); /* old candles on disk, at most 2 GB */
let NCFG = {}; try { NCFG = JSON.parse(fs.readFileSync(new URL("./news-config.json", import.meta.url), "utf8")); } catch (e) {}
const NEWS = new News(DIR, NCFG); /* headlines for the chart's News panel, see news.mjs */
function makeEnv() {
  return { ...SECRETS, IS_NODE: true, HSTORE: HS, VER: { id: BUILD },
    FEED: { idFromName: (n) => n, get: (id) => ({ fetch: async (input, init) => { const r = input instanceof Request ? input : new Request(input, init); const o = getObj(id); await o.ready; return o.obj.fetch(r); } }) } };
}

/* ---- server data counter (Admin Panel): bytes the VM's network card sends out = what Oracle counts against the free 10 TB/month.
   Read from the kernel (/sys/class/net/<nic>/statistics/tx_bytes) once a minute, kept per day (Pakistan date) in traffic.json. ---- */
const TRF = path.join(DIR, "traffic.json");
let TR = { days: {}, last: null, nic: "" }; try { TR = Object.assign(TR, JSON.parse(fs.readFileSync(TRF, "utf8"))); } catch (e) {}
function nicName() { try { let best = "", bx = -1; for (const n of fs.readdirSync("/sys/class/net")) { if (n === "lo" || /^(docker|veth|br-|virbr)/.test(n)) continue;
  const v = +fs.readFileSync("/sys/class/net/" + n + "/statistics/tx_bytes", "utf8"); if (v > bx) { bx = v; best = n; } } return best; } catch (e) { return ""; } }
function pkDay(ms) { return new Date(ms + 5 * 3600000).toISOString().slice(0, 10); }
function liveClients() { let n = 0; for (const o of objs.values()) { try { n += (o.obj && o.obj.clients) ? o.obj.clients.size : 0; } catch (e) {} } return n; }
function trTick() {
  try { if (!TR.nic) TR.nic = nicName(); if (!TR.nic) return; const st = "/sys/class/net/" + TR.nic + "/statistics/";
    const tx = +fs.readFileSync(st + "tx_bytes", "utf8"), rx = +fs.readFileSync(st + "rx_bytes", "utf8"), now = Date.now(), d = pkDay(now);
    const day = TR.days[d] || (TR.days[d] = { tx: 0, rx: 0, peak: 0 });
    if (TR.last) { const dt = tx >= TR.last.tx ? tx - TR.last.tx : tx, dr = rx >= TR.last.rx ? rx - TR.last.rx : rx; /* a reboot resets the kernel counters */
      if (dt < 5e11) day.tx += dt; if (dr < 5e11) day.rx += dr; }
    TR.last = { tx, rx, t: now }; day.peak = Math.max(day.peak || 0, liveClients());
    const ks = Object.keys(TR.days).sort(); while (ks.length > 400) delete TR.days[ks.shift()];
    const tmp = TRF + ".tmp"; fs.writeFileSync(tmp, JSON.stringify(TR)); fs.renameSync(tmp, TRF); } catch (e) { console.warn("traffic", String(e && e.message || e)); }
}
setTimeout(trTick, 5000); setInterval(trTick, 60000);
function trafficJson() {
  const now = Date.now(), m = pkDay(now).slice(0, 7), dim = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate(), today = pkDay(now);
  let mon = 0; const days = Object.keys(TR.days).sort().slice(-60).map((d) => { const v = TR.days[d]; if (d.slice(0, 7) === m) mon += v.tx; return { d, tx: v.tx, rx: v.rx, peak: v.peak || 0 }; });
  const dayNo = +today.slice(8, 10), frac = (dayNo - 1 + ((now + 5 * 3600000) % 86400000) / 86400000), est = frac > 0.05 ? mon / frac * dim : null;
  const first = Object.keys(TR.days).sort()[0] || today;
  let up = 0; try { up = +fs.readFileSync("/proc/uptime", "utf8").split(" ")[0]; } catch (e) {}
  const boot = TR.last && up > 3600 ? { tx: TR.last.tx, rx: TR.last.rx, days: up / 86400, perMonth: TR.last.tx / (up / 86400) * 30.4 } : null; /* kernel totals since the VM started: a fair rate from day one */
  return { ok: true, boot, nic: TR.nic, since: first, now, month: m, monthTx: mon, estMonthTx: est, limit: 10e12, cap: 9e12, today: TR.days[today] || null, clients: liveClients(), days,
    hist: HS.info(), vm: { cpus: os.cpus().length, mem: os.totalmem(), freeMem: os.freemem(), rss: process.memoryUsage().rss, load: os.loadavg() } };
}
const relay = await import("./relay.mjs");
Klass = relay.FeedV2; ENV = makeEnv();
const worker = relay.default;

function SETUP_HTML(done, msg) {
  return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>QFT Feed setup</title><body style="font:16px system-ui;max-width:560px;margin:40px auto;padding:0 16px">' +
    '<h2>QFT Feed (Oracle) setup</h2>' + (msg ? '<p style="padding:10px;background:#fff6d6;border-radius:8px">' + msg + '</p>' : '') +
    (done ? '<p>✅ Keys are set. This page is closed.</p>' :
    '<p>Paste the cTrader Open API app keys (openapi.ctrader.com → Applications → your app) and choose an admin key (a password for the connect link, 8+ characters).</p>' +
    '<form method="post"><p><label>Client ID<br><input name="CT_CLIENT_ID" required style="width:100%;padding:8px" autocomplete="off"></label></p>' +
    '<p><label>Client Secret<br><input name="CT_CLIENT_SECRET" type="password" required style="width:100%;padding:8px" autocomplete="off"></label></p>' +
    '<p><label>Admin key (your own password for this feed)<br><input name="FEED_ADMIN_KEY" type="password" required minlength="8" style="width:100%;padding:8px" autocomplete="new-password"></label></p>' +
    '<p><button style="padding:10px 18px;font-size:16px">Save</button></p></form>');
}
function adminOk(u) { return SECRETS.FEED_ADMIN_KEY && u.searchParams.get("key") === SECRETS.FEED_ADMIN_KEY; }
function toRequest(req, body) {
  let u = new URL(req.url, "https://" + (req.headers.host || "localhost"));
  if (u.pathname === "/auth/start" || u.pathname === "/auth/callback") { /* cTrader sees the registered Worker callback */
    const st = u.searchParams.get("state"); if (st && st.startsWith("o-")) u.searchParams.set("state", st.slice(2));
    u = new URL(u.pathname + u.search, PUBLIC_CB); }
  const h = new Headers(); for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) h.set(k, Array.isArray(v) ? v.join(", ") : v);
  return new Request(u, { method: req.method, headers: h, body: body && body.length ? body : undefined });
}
async function handle(req, body) {
  const u = new URL(req.url, "http://x");
  if (u.pathname === "/__setup" && req.method === "GET") return new Response(SETUP_HTML(!!SECRETS.CT_CLIENT_ID), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  if (u.pathname === "/__setup" && req.method === "POST") { /* one time: the owner pastes the cTrader app keys (page closes itself once set) */
    if (SECRETS.CT_CLIENT_ID) return new Response("already set", { status: 409 });
    let v = {}; try { v = JSON.parse(String(body)); } catch (e) { v = Object.fromEntries(new URLSearchParams(String(body))); }
    for (const k of ["CT_CLIENT_ID", "CT_CLIENT_SECRET", "FEED_ADMIN_KEY"]) v[k] = String(v[k] || "").trim();
    if (v.FEED_ADMIN_KEY.length < 8) return new Response(SETUP_HTML(false, "Admin key must be at least 8 characters."), { status: 400, headers: { "content-type": "text/html; charset=utf-8" } });
    if (!v.CT_CLIENT_ID || !v.CT_CLIENT_SECRET || !v.FEED_ADMIN_KEY) return new Response("missing", { status: 400 });
    fs.mkdirSync(path.dirname(ENVF), { recursive: true }); fs.writeFileSync(ENVF, JSON.stringify({ CT_CLIENT_ID: v.CT_CLIENT_ID, CT_CLIENT_SECRET: v.CT_CLIENT_SECRET, FEED_ADMIN_KEY: v.FEED_ADMIN_KEY }), { mode: 0o600 });
    console.log("setup: keys stored, restarting"); setTimeout(() => process.exit(0), 300);
    return new Response(SETUP_HTML(true, "Saved. The feed restarts now; next step: connect the cTrader account."), { headers: { "content-type": "text/html; charset=utf-8" } }); }
  if (u.pathname === "/__traffic") { const o = req.headers.origin || ""; const ok = /^https:\/\/(www\.)?qaziforextips\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
    return new Response(JSON.stringify(trafficJson()), { headers: { "content-type": "application/json", "cache-control": "no-store", ...(ok ? { "access-control-allow-origin": o, vary: "Origin" } : {}) } }); }
  if (u.pathname === "/news" && req.method === "GET") { const gz = /\bgzip\b/.test(String(req.headers["accept-encoding"] || "")); /* public headlines + links, same for everybody */
    return new Response(u.searchParams.has("st") ? JSON.stringify(NEWS.status()) : gz ? NEWS.gz : NEWS.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60", "access-control-allow-origin": "*", vary: "Accept-Encoding", ...(gz && !u.searchParams.has("st") ? { "content-encoding": "gzip" } : {}) } }); }
  if (u.pathname === "/__ver") return new Response(JSON.stringify({ build: BUILD, setup: !!SECRETS.CT_CLIENT_ID, up: Math.round(process.uptime()) }), { headers: { "content-type": "application/json" } });
  if (u.pathname === "/__log") return adminOk(u) ? new Response(LOG.join("\n")) : new Response("no", { status: 403 });
  if (u.pathname === "/b" || u.pathname.startsWith("/b/")) return new Response(JSON.stringify({ err: "backup lives on Cloudflare" }), { status: 404, headers: { "content-type": "application/json" } });
  if (u.pathname === "/auth/start" && req.method === "GET") { /* tag the OAuth state so the Worker forwards the callback here */
    const r = await worker.fetch(toRequest(req), ENV); const loc = r.headers.get("location");
    if (r.status === 302 && loc) return Response.redirect(loc.replace(/([?&]state=)/, "$1o-"), 302); return r; }
  if (req.headers.origin === "null" && req.method === "GET" && /^\/(h|sym|wq|q|status|sse)$/.test(u.pathname)) { /* old cached chart pages: the Cloudflare redirect turns Origin into "null" (public price data only) */
    req.headers.origin = "https://qaziforextips.com"; const r = await worker.fetch(toRequest(req), ENV);
    const h = new Headers(r.headers); h.set("access-control-allow-origin", "null"); const r2 = new Response(r.body, { status: r.status, headers: h }); if (r.sse) r2.sse = r.sse; return r2; }
  return worker.fetch(toRequest(req, body), ENV);
}
async function send(res, r, req) {
  const h = {}; r.headers.forEach((v, k) => { h[k] = v; });
  if (r.sse) return r.sse.bind(res, r.status, h, /\bgzip\b/.test(String((req && req.headers["accept-encoding"]) || ""))); /* live ticks: see SseStream in cfshim.mjs */
  res.writeHead(r.status, h);
  if (!r.body) return res.end();
  const rd = r.body.getReader(); res.on("close", () => { rd.cancel().catch(() => {}); });
  try { for (;;) { const { value, done } = await rd.read(); if (done) break; res.write(value); } } catch (e) {}
  res.end();
}
const srv = http.createServer((req, res) => {
  const chunks = []; req.on("data", (c) => chunks.push(c)); req.on("end", async () => {
    try { await send(res, await handle(req, Buffer.concat(chunks)), req); }
    catch (e) { console.error("req", req.url, String(e && e.stack || e)); try { res.writeHead(500, { "content-type": "application/json" }); res.end(JSON.stringify({ err: String(e.message || e) })); } catch (x) {} } });
});
srv.keepAliveTimeout = 65000; srv.requestTimeout = 0;
const wss = new WebSocketServer({ noServer: true });
srv.on("upgrade", async (req, socket, head) => {
  try { const r = await handle(req); if (r && r.__ws) wss.handleUpgrade(req, socket, head, (ws) => r.__ws.bind(ws)); else { socket.write("HTTP/1.1 " + (r ? r.status : 400) + " no\r\n\r\n"); socket.destroy(); } }
  catch (e) { socket.destroy(); }
});
srv.listen(+(process.env.PORT || 8787), process.env.HOST || "127.0.0.1", () => console.log("qft-feed node up", BUILD, "setup:", !!SECRETS.CT_CLIENT_ID));
NEWS.start();
/* warm start: like Cloudflare, the main object wakes itself on its alarm loop */
setTimeout(() => { if (!SECRETS.CT_CLIENT_ID) return; const ac = new AbortController(); /* a short visit starts the keep-alive loop (connect + warm charts) */
  fetch("http://127.0.0.1:" + (process.env.PORT || 8787) + "/sse?s=XAUUSDSPOT", { headers: { origin: "https://qaziforextips.com" }, signal: ac.signal }).catch(() => {}); setTimeout(() => ac.abort(), 3000); }, 1500);
