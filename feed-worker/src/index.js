/* QFT Feed: relay between the cTrader Open API (FP Markets account) and the qaziforextips.com live chart.
   One Durable Object ("main") keeps ONE connection to cTrader (TCP + TLS, protobuf, port 5035), keeps the tokens,
   serves cached candle history and fans live prices out to every open chart over WebSocket.
   The client secret and tokens never leave this server.

   Endpoints (all GET):
     /sym                      -> which chart symbols the broker has, with digits
     /h?s=EURUSD&p=7&n=1500    -> candle history (p = cTrader period number, n = bars)
     /q                        -> last bid of every symbol
     /ws                       -> WebSocket; send {"sub":["EURUSD"]}, receive {"s":"EURUSD","b":1.08123,"t":1734000000000}
     /status                   -> health
     /auth/start?key=ADMIN     -> owner only: connect the cTrader account (OAuth)
     /auth/callback            -> OAuth redirect target */
import { connect } from "cloudflare:sockets";

const ORACLE = "https://feed.qaziforextips.com"; /* QFT Feed on Oracle Cloud Always Free */
const ORIGINS = [/^https:\/\/(www\.)?qaziforextips\.com$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const PT = { HEARTBEAT: 51, ERR_COMMON: 50, APP_AUTH: 2100, APP_AUTH_RES: 2101, ACC_AUTH: 2102, ACC_AUTH_RES: 2103, SYMS: 2114, SYMS_RES: 2115,
  SYM_ID: 2116, SYM_ID_RES: 2117, SUB_SPOTS: 2127, SUB_SPOTS_RES: 2128, SPOT: 2131, BARS: 2137, BARS_RES: 2138, ERR: 2142,
  TOKEN_INVALID: 2147, CLIENT_DISC: 2148, ACCS: 2149, ACCS_RES: 2150, ACC_DISC: 2164 };
const WARM_S = ["XAUUSDSPOT", "EURUSD", "GBPUSD", "USDJPY", "US30", "NAS100"], WARM_P = [1, 5, 7, 9, 10, 12];
const PSEC = { 1: 60, 2: 120, 3: 180, 4: 240, 5: 300, 6: 600, 7: 900, 8: 1800, 9: 3600, 10: 14400, 11: 43200, 12: 86400, 13: 604800, 14: 2678400 };

/* chart id -> broker names to look for (first match wins) */
const FX = "AUDCAD AUDCHF AUDJPY AUDNZD AUDUSD CADCHF CADJPY CHFJPY EURAUD EURCAD EURCHF EURGBP EURJPY EURNZD EURUSD GBPAUD GBPCAD GBPCHF GBPJPY GBPNZD GBPUSD NZDJPY NZDUSD USDCAD USDCHF USDJPY USDTRY USDPKR USDINR".split(" ");
const WANT = { XAUUSDSPOT: ["XAUUSD", "GOLD"], XAGUSD: ["XAGUSD", "SILVER"], XPTUSD: ["XPTUSD", "PLATINUM"],
  US30: ["US30", "DJ30", "WS30", "US30CASH", "DOW30"], NAS100: ["NAS100", "US100", "USTEC", "NDX100", "NAS100CASH"], SPX500: ["SPX500", "US500", "SP500", "US500CASH"],
  GER40: ["GER40", "DE40", "DAX40", "GER30", "DE30"], UK100: ["UK100", "FTSE100"], JPN225: ["JPN225", "JP225", "NIKKEI225", "J225"],
  USOIL: ["XTIUSD", "USOIL", "WTI", "SPOTCRUDE", "CRUDEOIL"], UKOIL: ["XBRUSD", "UKOIL", "BRENT", "SPOTBRENT"], DXY: ["USDX", "DXY", "USDINDEX", "DOLLARINDEX"] };
"USDNOK USDMXN USDSGD USDSEK NZDCAD EURSEK GBPSGD EURNOK EURHUF USDPLN USDDKK GBPNOK NZDCHF EURZAR USDZAR EURMXN EURPLN NZDSGD USDHUF EURCZK USDCZK EURDKK USDCNH GBPSEK GBPPLN AUDSGD CHFSGD EURSGD GBPDKK USDTHB".split(" ").forEach((k) => FX.push(k));
FX.forEach((k) => { WANT[k] = [k]; });
"XAUEUR XAUGBP XAUAUD XAUSGD XAUCNH XAGEUR XAGAUD XAGSGD XPDUSD XCUUSD XALUSD XNIUSD XZNUSD XPBUSD AUS200 HK50 CHINA50 EURO50 FRA40 SPA35 VIX COFFEE COCOA SUGAR COTTON WHEAT CORN".split(" ").forEach((k) => { WANT[k] = [k]; });
WANT.NATGAS = ["XNGUSD", "NATGAS", "NGAS"]; WANT.US10YR = ["US10YR", "UST10Y", "US10Y"];

/* ---------- minimal protobuf (only what the Open API needs) ---------- */
const te = new TextEncoder(), td = new TextDecoder();
function varint(v) { let n = BigInt(v); if (n < 0n) n += 1n << 64n; const out = []; do { let b = Number(n & 0x7fn); n >>= 7n; if (n) b |= 0x80; out.push(b); } while (n); return out; }
function cat(parts) { let len = 0; parts.forEach((p) => { len += p.length; }); const o = new Uint8Array(len); let i = 0; parts.forEach((p) => { o.set(p, i); i += p.length; }); return o; }
/* fields: [[num, value], ...]; value: number/bigint/bool -> varint, string -> utf8, Uint8Array -> bytes; arrays repeat the field */
function enc(fields) { const parts = [];
  for (const [num, val] of fields) { if (val === undefined || val === null) continue; const vals = Array.isArray(val) ? val : [val];
    for (const v of vals) {
      if (typeof v === "string" || v instanceof Uint8Array) { const b = typeof v === "string" ? te.encode(v) : v; parts.push(Uint8Array.from(varint((num << 3) | 2)), Uint8Array.from(varint(b.length)), b); }
      else parts.push(Uint8Array.from(varint((num << 3) | 0)), Uint8Array.from(varint(typeof v === "boolean" ? (v ? 1 : 0) : v))); } }
  return cat(parts); }
function dec(buf) { const f = {}; let i = 0;
  function rv() { let r = 0n, s = 0n, b; do { b = buf[i++]; r |= BigInt(b & 0x7f) << s; s += 7n; } while (b & 0x80); return r; }
  while (i < buf.length) { const key = Number(rv()), num = key >> 3, w = key & 7; let v;
    if (w === 0) v = rv(); else if (w === 2) { const l = Number(rv()); v = buf.subarray(i, i + l); i += l; } else if (w === 1) { v = buf.subarray(i, i + 8); i += 8; } else if (w === 5) { v = buf.subarray(i, i + 4); i += 4; } else throw new Error("wire " + w);
    (f[num] = f[num] || []).push(v); }
  return f; }
const N = (f, k, d) => (f[k] ? Number(BigInt.asIntN(64, f[k][0])) : d);
const S = (f, k) => (f[k] ? td.decode(f[k][0]) : "");
function easter(Y) { const a = Y % 19, b = Math.floor(Y / 100), c = Y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
  m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return Date.UTC(Y, Math.floor(n / 31) - 1, n % 31 + 1) / 864e5; } /* Easter Sunday, days since 1970 */
const TZF = {};
function wallTs(tz, day, sec) { /* wall-clock seconds of a day (days since 1970) in a time zone -> unix seconds, daylight saving included */
  const g = day * 86400 + sec; let f = TZF[tz];
  if (f === undefined) { try { f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }); } catch (e) { f = null; } TZF[tz] = f; }
  if (!f) return g;
  const off = (u) => { const o = {}; f.formatToParts(new Date(u * 1000)).forEach((x) => { o[x.type] = +x.value; }); return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) / 1000 - u; };
  return g - off(g - off(g)); }
const M = (f, k) => (f[k] || []).map((b) => dec(b));

function json(o, st, origin) { return new Response(JSON.stringify(o), { status: st || 200, headers: { "content-type": "application/json", "cache-control": "no-store", ...cors(origin) } }); }
function cors(origin) { return origin && ORIGINS.some((r) => r.test(origin)) ? { "access-control-allow-origin": origin, vary: "Origin" } : {}; }
function html(body, st) { return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>QFT Feed</title><body style="font:16px system-ui;max-width:640px;margin:40px auto;padding:0 16px;line-height:1.5">' + body, { status: st || 200, headers: { "content-type": "text/html; charset=utf-8" } }); }

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get("origin");
    if (req.method === "OPTIONS") return new Response(null, { headers: { ...cors(origin), "access-control-allow-methods": "GET", "access-control-max-age": "86400" } });
    if (url.pathname === "/") return html("<h2>QFT Feed</h2><p>Live chart data relay for qaziforextips.com.</p>");
    if (origin && !ORIGINS.some((r) => r.test(origin)) && !url.pathname.startsWith("/auth")) return new Response("forbidden", { status: 403 });
    if (url.pathname === "/auth/callback" && String(url.searchParams.get("state") || "").startsWith("o-")) return Response.redirect(ORACLE + "/auth/callback" + url.search, 302); /* cTrader login for the Oracle server */
    if (url.pathname.startsWith("/__")) return new Response("not found", { status: 404 });
    /* every deploy gets a fresh object (Cloudflare can keep an old object running old code); tokens live in the fixed "vault" object */
    /* "/b/..." = the backup broker feed (its own object and its own token); the cTrader callback finds it by its "b-" state */
    const pth = url.pathname, isB = pth === "/b" || pth.startsWith("/b/"), slot = isB || (pth === "/auth/callback" && String(url.searchParams.get("state") || "").startsWith("b-")) ? "b" : "";
    if (!env.IS_NODE && !slot && pth !== "/auth/start" && pth !== "/auth/callback") /* main feed now lives on the Oracle server: send old/cached chart pages there (CORS-safe redirect) */
      return new Response(null, { status: 307, headers: { location: ORACLE + pth + url.search, "cache-control": "no-store", ...cors(origin) } });
    const build = (env.VER && env.VER.id) || "dev", stub = env.FEED.get(env.FEED.idFromName((slot ? "bk-" : "main-") + build));
    let r2; if (isB) { const u2 = new URL(req.url); u2.pathname = pth.slice(2) || "/"; r2 = new Request(u2, req); } else r2 = new Request(req);
    r2.headers.set("x-qft-build", build); if (slot) r2.headers.set("x-qft-slot", slot);
    try { return await stub.fetch(r2); } catch (e) { /* e.g. Cloudflare daily free limit reached: answer clearly instead of a bare 1101 page */
      return new Response(JSON.stringify({ ok: false, error: String((e && e.message) || e) }), { status: 503, headers: { ...cors(origin), "content-type": "application/json", "cache-control": "no-store" } }); }
  },
};

export class FeedV2 {
  constructor(state, env) {
    this.state = state; this.env = env; this.sock = null; this.ready = null; this.pend = new Map(); this.seq = 0;
    this.clients = new Set(); this.last = {}; this.subbed = new Set(); this.cache = new Map(); this.hq = Promise.resolve(); this.bq = Promise.resolve(); this.slotP = Promise.resolve(); this.uBusy = 0; this.pq = [Promise.resolve(), Promise.resolve()]; this.pi = 0; this.fly = new Map(); this.hb = null; this.series = new Map(); this.boot = new Date().toISOString(); this.lastH = 0; this.warmT = 0; this.idleT = 0; this.err = "";
    this.slot = ""; state.blockConcurrencyWhile(async () => { this.slot = (await state.storage.get("slot")) || ""; });
  }
  host() { return { hostname: this.env.CT_HOST || (this.tok && this.tok.live === false ? "demo.ctraderapi.com" : "live.ctraderapi.com"), port: +(this.env.CT_PORT || 5035) }; }

  vault() { return this.env.FEED.get(this.env.FEED.idFromName("vault")); }
  vk(k) { return k !== "build" && this.slot ? k + "_" + this.slot : k; } /* each feed keeps its own token */
  async vget(k) { k = this.vk(k); try { const r = await this.vault().fetch("https://v/__vault/get?k=" + k); return r.ok ? await r.json() : null; } catch (e) { return null; } }
  async vput(k, v) { k = this.vk(k); await this.vault().fetch("https://v/__vault/put?k=" + k, { method: "POST", body: JSON.stringify(v === undefined ? null : v) }); }
  async loadTok() { if (!this.tok) this.tok = (await this.vget("tok")) || null; return this.tok; }
  retire() { /* a newer deploy is live: hand everyone over to it */
    this.retired = true; this.down("retired"); for (const c of this.clients) { try { if (c.end) c.end(); else c.ws.close(1012, "new version"); } catch (e) {} } this.clients.clear(); this.series.clear(); this.state.storage.deleteAlarm().catch(() => {}); }
  async fetch(req) {
    const url = new URL(req.url), origin = req.headers.get("origin"), p = url.pathname;
    if (p.startsWith("/__vault/")) { const k = url.searchParams.get("k"); /* only reached object-to-object: the Worker blocks /__ paths */
      if (p === "/__vault/get") return new Response(JSON.stringify((await this.state.storage.get("v:" + k)) ?? null));
      if (p === "/__vault/put") { const v = JSON.parse(await req.text()); if (v === null) await this.state.storage.delete("v:" + k); else await this.state.storage.put("v:" + k, v); return new Response("ok"); }
      return new Response("?", { status: 404 }); }
    const hs = req.headers.get("x-qft-slot") || ""; if (hs && hs !== this.slot) { this.slot = hs; this.tok = null; await this.state.storage.put("slot", hs); }
    const hb = req.headers.get("x-qft-build"), mine = this.env.VER && this.env.VER.id;
    if (hb && mine && hb !== mine) { /* the Worker is on a newer version than this object's code (rollout lag): don't serve stale logic */
      try { this.state.abort("code update"); } catch (e) {} return json({ err: "updating" }, 503, origin); }
    if (!this.build) { this.build = hb || "dev"; this.vput("build", this.build).catch(() => {}); }
    await this.loadTok();
    try {
      if (p === "/ws") return this.wsAccept(req);
      if (p === "/sse") return this.sseAccept(url, origin);
      if (p === "/status") { if (!this.colo) { this.colo = "?"; fetch("https://www.cloudflare.com/cdn-cgi/trace").then((r) => r.text()).then((x) => { const m = /colo=(\w+)/.exec(x); this.colo = m ? m[1] : "?"; }).catch(() => { this.colo = ""; }); } }
      if (p === "/status") return json({ ok: true, colo: this.colo, now: Date.now(), up: this.upMs || 0, connected: !!this.tok, account: this.tok ? { login: this.tok.login, broker: this.tok.broker, live: this.tok.live } : null, upstream: !!this.sock, clients: this.clients.size, symbols: this.map ? Object.keys(this.map).length : 0, err: this.err, ver: 6, build: this.build, boot: this.boot, series: this.series.size, ticks: this.nt || 0, pages: this.dbg || [], expires: this.tok ? new Date(this.tok.exp).toISOString() : null }, 200, origin);
      if (p === "/auth/start") return this.authStart(url);
      if (p === "/auth/callback") return this.authCb(url);
      if (!this.tok) return json({ err: "not_connected" }, 503, origin);
      if (p === "/sym") { await this.up(); return json({ ok: true, broker: this.tok.broker, live: this.tok.live, map: this.map }, 200, origin); }
      if (p === "/all") { await this.up(); const res = await this.req(PT.SYMS, enc([[2, this.tok.acct]])); const cats = {};
        M(res, 3).forEach((x) => { if (N(x, 3, 1) === 0) return; const c = N(x, 6, 0); (cats[c] = cats[c] || []).push(S(x, 2)); });
        return json({ ok: true, total: Object.values(cats).reduce((a, b) => a + b.length, 0), cats }, 200, origin); }
      if (p === "/wq") { /* watchlist: last price + previous trading-day close for up to 30 symbols */
        this.userT = Date.now(); await this.up(); const ks = String(url.searchParams.get("s") || "").split(",").filter((k) => this.map[k]).slice(0, 30), q = {};
        for (const k of ks) { try { const sr = await this.getSeries(k, 12, 10); const b = sr.bars, n = b.length; if (!n) continue;
          const last = this.last[k] ? this.last[k].b : b[n - 1][4], ref = n > 1 ? b[n - 2][4] : b[n - 1][1]; q[k] = { p: last, ref, d: this.map[k].d }; } catch (e) {} }
        return json({ ok: true, q }, 200, origin); }
      if (p === "/hours") { /* trading hours of every symbol for the next days (broker schedule minus broker holidays), for the "Market closed" strip */
        const q = url.searchParams.get("s"), r = await this.hours(q ? q.split(",").slice(0, 60) : null), res = json(r, 200, origin); res.headers.set("cache-control", "public, max-age=30"); return res; }
      if (p === "/q") { await this.up(); return json({ ok: true, q: this.last }, 200, origin); }
      if (p === "/fp") { /* estimated volume footprint (gold/forex): see fpGet */
        const r = await this.fpGet(url.searchParams.get("s"), +url.searchParams.get("tf"), +url.searchParams.get("n") || 100, +url.searchParams.get("st"));
        const res = json(r, 200, origin); res.headers.set("cache-control", "public, max-age=5"); return res; }
      if (p === "/sec") { const res = json(await this.secGet(url.searchParams.get("s"), +url.searchParams.get("p")), 200, origin); res.headers.set("cache-control", "no-store"); return res; } /* seconds candles: see secGet */
      if (p === "/h") { const to = +url.searchParams.get("to") || 0, res = json(await this.hist(url.searchParams.get("s"), +url.searchParams.get("p"), +url.searchParams.get("n") || 1000, to), 200, origin);
        if (to && to < Date.now()) res.headers.set("cache-control", "private, max-age=" + (to < Date.now() - 2 * 86400000 ? 86400 : 600)); return res; } /* closed candles do not change: the browser keeps the page */
      return json({ err: "not_found" }, 404, origin);
    } catch (e) { return json({ err: String((e && e.message) || e) }, 502, origin); }
  }

  /* ---------- OAuth (owner connects the FP Markets cTrader account once; tokens then refresh themselves) ---------- */
  redirect(url) { return url.origin + "/auth/callback"; }
  async authStart(url) {
    if (!this.env.FEED_ADMIN_KEY || url.searchParams.get("key") !== this.env.FEED_ADMIN_KEY) return html("<h3>Not allowed</h3><p>Admin key is missing or wrong.</p>", 403);
    const st = (this.slot ? this.slot + "-" : "") + crypto.randomUUID(), pref = String(url.searchParams.get("broker") || (this.slot ? "icmarkets|rawtrading" : "fpmarkets")).toLowerCase().replace(/[^a-z0-9|]/g, "");
    await this.vput("oauth", { st, t: Date.now(), pref });
    const u = "https://id.ctrader.com/my/settings/openapi/grantingaccess/?client_id=" + encodeURIComponent(this.env.CT_CLIENT_ID) + "&redirect_uri=" + encodeURIComponent(this.redirect(url)) + "&scope=accounts&product=web&state=" + st;
    return Response.redirect(u, 302);
  }
  async authCb(url) {
    const code = url.searchParams.get("code"), o = await this.vget("oauth");
    if (!code) return html("<h3>No code</h3><p>" + (url.searchParams.get("error") || "Access was not granted.") + "</p>", 400);
    if (!o || Date.now() - o.t > 15 * 60000 || (url.searchParams.get("state") && url.searchParams.get("state") !== o.st)) return html("<h3>Expired</h3><p>Please start again from the connect link.</p>", 400);
    const tu = (this.env.CT_TOKEN_URL || "https://openapi.ctrader.com/apps/token") + "?grant_type=authorization_code&code=" + encodeURIComponent(code) + "&redirect_uri=" + encodeURIComponent(this.redirect(url)) + "&client_id=" + encodeURIComponent(this.env.CT_CLIENT_ID) + "&client_secret=" + encodeURIComponent(this.env.CT_CLIENT_SECRET);
    const r = await (await fetch(tu)).json();
    if (!r.accessToken) return html("<h3>Token error</h3><p>" + (r.description || r.errorCode || "unknown") + "</p>", 400);
    const tok = { access: r.accessToken, refresh: r.refreshToken, exp: Date.now() + (r.expiresIn || 2628000) * 1000 };
    /* find the trading account(s) this token can see; prefer a live account */
    /* list the accounts on a SEPARATE short connection, so chart visitors using the main link can't interfere */
    const tmp = Object.assign(Object.create(Object.getPrototypeOf(this)), { state: this.state, env: this.env, pend: new Map(), seq: 0, clients: new Set(), series: new Map(), last: {}, subbed: new Set(), tok: { live: true }, retired: true });
    let list = [];
    try { await tmp.open(); const res = await tmp.req(PT.ACCS, enc([[2, tok.access]])); list = M(res, 4).map((a) => ({ id: N(a, 1), live: N(a, 2, 0) === 1, login: N(a, 3), broker: S(a, 6) })); }
    catch (e) { tmp.down("listed"); return html("<h3>cTrader error</h3><p>" + String(e.message || e) + "</p><p>Please open the connect link again.</p>", 502); }
    tmp.down("listed"); this.down("re-auth");
    const pref = o.pref || (this.slot ? "icmarkets|rawtrading" : "fpmarkets"), want = (a) => pref.split("|").some((x) => x && String(a.broker || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(x)); /* IC Markets shows as "Raw Trading Ltd" */
    const acc = list.filter((a) => a.live && want(a))[0] || list.filter(want)[0];
    if (!acc) return html("<h3>Account not found</h3><p>No " + pref + " account was shared. Accounts seen: " + list.map((a) => a.broker + " " + a.login + (a.live ? " (live)" : " (demo)")).join(", ") + "</p><p>Open the connect link again and tick the right account.</p>", 400);
    if (!acc) return html("<h3>No trading account</h3><p>This cTrader ID has no account that allowed access.</p>", 400);
    this.tok = { ...tok, acct: acc.id, live: acc.live, login: acc.login, broker: acc.broker }; await this.vput("tok", this.tok); await this.vput("oauth", null);
    this.map = null; await this.state.storage.delete("map");
    let n = 0; try { await this.up(); n = Object.keys(this.map || {}).length; } catch (e) { this.err = String(e.message || e); }
    return html("<h2>✅ Connected</h2><p>Account " + acc.login + " (" + (acc.broker || "broker") + ", " + (acc.live ? "live" : "demo") + ") is now feeding the QFT live chart.</p><p>Symbols found: " + n + "</p><p>You can close this page.</p>");
  }
  async refresh() {
    if (!this.tok || this.tok.exp - Date.now() > 5 * 86400000) return;
    const base = (this.env.CT_TOKEN_URL || "https://openapi.ctrader.com/apps/token") + "?grant_type=refresh_token&refresh_token=" + encodeURIComponent(this.tok.refresh) + "&client_id=" + encodeURIComponent(this.env.CT_CLIENT_ID) + "&client_secret=" + encodeURIComponent(this.env.CT_CLIENT_SECRET);
    let r = null; try { r = await (await fetch(base, { method: "POST" })).json(); } catch (e) {}
    if (!r || !r.accessToken) { try { r = await (await fetch(base)).json(); } catch (e) {} }
    if (r && r.accessToken) { this.tok = { ...this.tok, access: r.accessToken, refresh: r.refreshToken || this.tok.refresh, exp: Date.now() + (r.expiresIn || 2628000) * 1000 }; await this.vput("tok", this.tok); }
    else this.err = "token refresh failed: " + ((r && (r.description || r.errorCode)) || "no answer");
  }

  /* ---------- cTrader connection ---------- */
  async open() {
    const s = connect(this.host(), { secureTransport: this.env.CT_TLS === "off" ? "off" : "on", allowHalfOpen: false });
    this.sock = s; this.w = s.writable.getWriter(); this.readLoop(s);
    this.hb = setInterval(() => { this.send(PT.HEARTBEAT, new Uint8Array(0)); }, 9000);
    await this.req(PT.APP_AUTH, enc([[2, this.env.CT_CLIENT_ID], [3, this.env.CT_CLIENT_SECRET]]));
  }
  async readLoop(s) {
    const r = s.readable.getReader(); let buf = new Uint8Array(0);
    try {
      for (;;) { const { value, done } = await r.read(); if (done) break; buf = buf.length ? cat([buf, value]) : value;
        while (buf.length >= 4) { const len = ((buf[0] << 24) >>> 0) + (buf[1] << 16) + (buf[2] << 8) + buf[3]; if (buf.length < 4 + len) break;
          const msg = buf.slice(4, 4 + len); buf = buf.slice(4 + len); this.onMsg(dec(msg)); } }
    } catch (e) { this.err = "read: " + (e.message || e); }
    if (this.sock === s) this.down("closed");
  }
  onMsg(f) {
    const type = N(f, 1), payload = f[2] ? dec(f[2][0]) : {}, id = S(f, 3);
    if (type === PT.SPOT) { const sid = N(payload, 3), bid = N(payload, 4, 0); const k = this.byId && this.byId[sid]; if (!k) return;
      const ask = N(payload, 5, 0); if (ask) { this.asks = this.asks || {}; this.asks[k] = +(ask / 1e5).toFixed(this.map[k].d); if (!bid && this.last[k]) this.sendAsk(k); }
      if (!bid) return;
      const d = this.map[k].d, b = +(bid / 1e5).toFixed(d), t = N(payload, 8, 0) || Date.now(); this.last[k] = { b, t };
      this.nt = (this.nt || 0) + 1; this.tickSeries(k, b, t); if (this.fps) { const fs = this.fps.get(k); if (fs && t >= fs.hi) { fs.t.push(t); fs.b.push(b); fs.hi = t; } }
      const m = JSON.stringify({ s: k, b, t, r: Date.now() }); if (this.nAsk) this.sendAsk(k);
      for (const c of this.clients) if (c.subs.has(k) && !c.ask) { try { if (c.send) c.send(m); else c.ws.send(m); } catch (e) {} } return; }
    if (type === PT.TOKEN_INVALID || type === PT.ACC_DISC || type === PT.CLIENT_DISC) { this.err = "disconnected by server (" + type + ")"; this.down("server"); return; }
    if (id && this.pend.has(id)) { const p = this.pend.get(id); this.pend.delete(id); clearTimeout(p.to);
      if (type === PT.ERR || type === PT.ERR_COMMON) { const code = type === PT.ERR ? S(payload, 3) : S(payload, 2), desc = type === PT.ERR ? S(payload, 4) : S(payload, 3); const e = new Error(code + (desc ? ": " + desc : "")); e.code = code; p.rej(e); }
      else p.res(payload); }
  }
  send(type, payload, id) { if (!this.w) return; const m = enc([[1, type], [2, payload], [3, id]]), h = new Uint8Array(4), l = m.length; h[0] = l >>> 24; h[1] = (l >> 16) & 255; h[2] = (l >> 8) & 255; h[3] = l & 255; this.w.write(cat([h, m])).catch(() => {}); }
  req(type, payload, ms) { const id = "q" + ++this.seq; return new Promise((res, rej) => { const to = setTimeout(() => { this.pend.delete(id); rej(new Error("timeout")); }, ms || 15000); this.pend.set(id, { res, rej, to }); this.send(type, payload, id); }); }
  down(why) { if (this.hb) clearInterval(this.hb); this.hb = null; const s = this.sock; this.sock = null; this.w = null; this.ready = null; this.subbed = new Set();
    if (this.fps) this.fps.clear(); /* ticks are missing from here on: the next request reads them again */
    for (const [, p] of this.pend) { clearTimeout(p.to); p.rej(new Error("connection " + why)); } this.pend.clear(); if (s) { try { s.close(); } catch (e) {} }
    if (why !== "re-auth" && why !== "listed" && why !== "retired" && why !== "idle" && this.tok && !this.retired) this.state.storage.setAlarm(Date.now() + 5000); }
  up() {
    if (this.ready) return this.ready;
    this.ready = (async () => {
      await this.refresh(); await this.open();
      await this.req(PT.ACC_AUTH, enc([[2, this.tok.acct], [3, this.tok.access]]));
      await this.loadMap(); this.upAt = Math.floor(Date.now() / 1000); this.err = ""; this.touch(); for (const sr of this.series.values()) sr.t = 0; this.resub();
    })().catch((e) => { this.err = String(e.message || e); this.down("failed"); throw e; });
    return this.ready;
  }
  async loadMap() {
    if (!this.map) { const m = await this.state.storage.get("map"); if (m && Date.now() - m.t < 86400000 && m.acct === this.tok.acct && m.w === Object.keys(WANT).length) this.map = m.map; }
    if (!this.map) {
      const res = await this.req(PT.SYMS, enc([[2, this.tok.acct]])), list = M(res, 3).map((s) => ({ id: N(s, 1), name: S(s, 2), on: N(s, 3, 1) !== 0 }));
      const norm = (x) => x.toUpperCase().replace(/[^A-Z0-9]/g, ""), byName = {};
      list.forEach((s) => { const n = norm(s.name); if (s.on && !(n in byName)) byName[n] = s.id; });
      const pick = {}; Object.keys(WANT).forEach((k) => { for (const c of WANT[k]) { if (byName[c] !== undefined) { pick[k] = byName[c]; break; } } });
      const ids = Object.values(pick), info = {};
      for (let i = 0; i < ids.length; i += 50) { const r = await this.req(PT.SYM_ID, enc([[2, this.tok.acct], [3, ids.slice(i, i + 50)]])); M(r, 3).forEach((s) => { info[N(s, 1)] = N(s, 2, 5); }); }
      const map = {}; Object.keys(pick).forEach((k) => { map[k] = { id: pick[k], d: info[pick[k]] != null ? info[pick[k]] : 5 }; });
      this.map = map; await this.state.storage.put("map", { t: Date.now(), acct: this.tok.acct, w: Object.keys(WANT).length, map });
    }
    this.byId = {}; Object.keys(this.map).forEach((k) => { this.byId[this.map[k].id] = k; });
  }
  async hours(want) { /* is each market open, when it opens; schedules are read from the broker at most every 3 hours */
    await this.up(); const now = Math.floor(Date.now() / 1000);
    if (!this.hrs || now - this.hrs.t > 10800) { if (!this.hrsP) this.hrsP = (async () => {
        const ids = Object.values(this.map).map((m) => m.id), by = {};
        for (let i = 0; i < ids.length; i += 50) { const r = await this.req(PT.SYM_ID, enc([[2, this.tok.acct], [3, ids.slice(i, i + 50)]]));
          M(r, 3).forEach((x) => { by[N(x, 1)] = { tz: S(x, 26) || "UTC", iv: M(x, 13).map((q) => [N(q, 3, 0), N(q, 4, 0)]),
            hd: M(x, 33).map((q) => ({ n: S(q, 2), tz: S(q, 4) || S(x, 26) || "UTC", d: N(q, 5, 0), rec: N(q, 6, 0), a: N(q, 7, 0), b: N(q, 8, 0) })) }; }); }
        this.hrs = { t: now, by }; })().finally(() => { this.hrsP = null; });
      try { await this.hrsP; } catch (e) { if (!this.hrs) throw e; } }
    /* The broker sends no holiday list (checked 25 Dec 2026), so: Christmas and New Year close everything, Good Friday closes all but forex,
       and any other holiday or early close is seen from the prices: the schedule says open but no price for 30 minutes (10 after an opening).
       Answer per symbol: c closed now, e end of this session, o next opening, r why (weekend, break, holiday name), l last price time. */
    const out = {}, D = 86400, d0 = Math.floor(now / D), sun = d0 - (d0 + 4) % 7, NY = "America/New_York", linkOk = !!this.sock && this.upAt && now - this.upAt > 60, hol = [];
    [-1, 0, 1].forEach((i) => { const Y = new Date(now * 1000).getUTCFullYear() + i, U = (m, d) => Date.UTC(Y, m, d) / 864e5, ea = easter(Y);
      hol.push([U(11, 25), "christmas", 1], [U(0, 1), "newyear", 1], [ea - 2, "goodfriday", 0]); });
    const list = want ? want.filter((k) => this.map[k]) : Object.keys(this.map);
    list.forEach((k) => { const y = this.hrs.by[this.map[k].id]; if (!y || !y.iv.length) return;
      const fx = /^(EUR|GBP|USD|AUD|NZD|CAD|CHF|JPY|SGD|HKD|NOK|SEK|DKK|PLN|ZAR|MXN|TRY|CNH|HUF|CZK|THB)(EUR|GBP|USD|AUD|NZD|CAD|CHF|JPY|SGD|HKD|NOK|SEK|DKK|PLN|ZAR|MXN|TRY|CNH|HUF|CZK|THB)$/.test(k), all = [];
      for (let w = -2; w <= 2; w++) y.iv.forEach((q) => all.push([wallTs(y.tz, sun + w * 7, q[0]), wallTs(y.tz, sun + w * 7, q[1])]));
      y.hd.forEach((q) => hol.push([q.d, q.n, 2, k]));
      all.sort((p, q) => p[0] - q[0]); const offs = [], keep = all.filter((q) => { /* a holiday runs from 17:00 New York the evening before to 17:00 that day; a session mostly inside it is off */
        const x = hol.find((z) => (z[2] === 1 || (z[2] === 0 && !fx) || (z[2] === 2 && z[3] === k)) && Math.min(q[1], wallTs(NY, z[0], 61200)) - Math.max(q[0], wallTs(NY, z[0] - 1, 61200)) > (q[1] - q[0]) / 2); if (x) offs.push([q[0], q[1], x[1]]); return !x; }), o = [];
      keep.forEach((q) => { const z = o[o.length - 1]; if (z && q[0] <= z[1] + 300) z[1] = Math.max(z[1], q[1]); else o.push(q); }); /* a pause of a few minutes (forex rollover) is not "closed" */
      const l = this.last[k] ? Math.floor(this.last[k].t / 1000) : 0; let cur = o.find((q) => q[0] <= now && q[1] > now), c = cur ? 0 : 1;
      if (cur && linkOk && l && now - Math.max(l, cur[0]) > (l > cur[0] ? 1800 : 600)) c = 1;
      const from = c ? (l || now) : cur[1], nx = o.find((q) => q[0] >= (c ? now : cur[1]) && q !== cur && new Date(q[0] * 1000).getUTCDay() !== 6), op = nx ? nx[0] : 0;
      const hx = offs.find((q) => q[1] > (c ? now : cur[1]) - 1 && q[0] < (op || now + D)), ref = c ? now : cur[1], sat = ((g) => g === 6 || g === 0 || g === 5)(new Date(ref * 1000).getUTCDay());
      const r = hx ? hx[2] : c && cur ? "holiday" : op && op - ref < 5 * 3600 && op - from < 6 * 3600 ? "break" : sat && op - ref > 5 * 3600 || (op && op - ref < 5 * 3600 && new Date(op * 1000).getUTCDay() === 0) ? "weekend" : "hours";
      out[k] = { c, e: cur && !c ? cur[1] : 0, o: op, r, l }; });
    return { ok: true, now, s: out };
  }
  resub() { /* subscribe live prices for every symbol a chart is watching */
    if (!this.sock || !this.map) return; const need = new Set(); for (const c of this.clients) c.subs.forEach((k) => { if (this.map[k] && !this.subbed.has(k)) need.add(k); });
    for (const sr of this.series.values()) if (!this.subbed.has(sr.k)) need.add(sr.k);
    if (!need.size) return; const ids = [...need].map((k) => this.map[k].id); need.forEach((k) => this.subbed.add(k));
    this.req(PT.SUB_SPOTS, enc([[2, this.tok.acct], [3, ids], [4, true]])).catch((e) => { if (!/ALREADY/i.test(e.code || "")) need.forEach((k) => this.subbed.delete(k)); });
  }
  touch() { if (this.retired) return; this.idleT = Date.now(); this.state.storage.getAlarm().then((x) => { if (!x) this.state.storage.setAlarm(Date.now() + 3000); }).catch(() => {}); }
  async alarm() { /* every minute: keep the cTrader link open, refresh the token, keep popular charts ready in memory */
    if (this.retired) return; const cur = await this.vget("build"); if (this.build && cur && cur !== this.build) { this.retire(); return; }
    await this.loadTok(); if (!this.tok) return;
    if (this.slot && !this.clients.size && Date.now() - (this.idleT || 0) > 600000) { this.down("idle"); return; } /* backup feed sleeps when nobody uses it (keeps the Cloudflare free limit for real failovers) */
    this.state.storage.setAlarm(Date.now() + 20000); /* every 20 s, so Cloudflare keeps this object (and its cTrader link + loaded charts) in memory */
    if (this.ready && this.tok.exp - Date.now() < 5 * 86400000 && Date.now() - (this.rfT || 0) > 3600000) { /* token near expiry on a long-lived link: renew it and sign in again with the new one */
      this.rfT = Date.now(); const old = this.tok.access; await this.refresh(); if (this.tok.access !== old) this.down("re-auth"); }
    try { await this.up(); this.resub(); } catch (e) { this.state.storage.setAlarm(Date.now() + 15000); return; }
    if (!this.slot) this.warm().catch(() => {}); /* the backup feed stays connected but does not pre-load charts */
  }
  async warm() { /* popular symbols x common timeframes stay loaded, so the first visitor also gets an instant chart */
    const now = Date.now(); if (this.warming || now - this.warmT < 50000) return; this.warmT = now; this.warming = true; try { await this.warm2(); } finally { this.warming = false; }
  }
  async warm2() {
    if (!this.map) return; const jobs = [];
    for (const k of WARM_S) for (const p of WARM_P) jobs.push([k, p]);
    for (const k of Object.keys(this.map)) for (const p of [7, 9]) if (!(WARM_S.includes(k) && WARM_P.includes(p))) jobs.push([k, p]); /* every symbol: 15m and 1H ready */
    for (const [k, p] of jobs) { if (this.retired || !this.map[k]) continue;
      while (Date.now() - (this.userT || 0) < 2500) await new Promise((r) => setTimeout(r, 250)); /* a visitor is loading a chart: let them go first */
      try { await this.getSeries(k, p, 1500, true); } catch (e) {} }
    for (const [key, sr] of this.series) if (Date.now() - sr.used > 6 * 3600000 && !(WARM_S.includes(sr.k) && WARM_P.includes(sr.p)) && sr.p !== 7 && sr.p !== 9) this.series.delete(key);
  }
  /* ---------- history (cached, max ~4 requests a second to stay under cTrader's 5/s limit) ---------- */
  /* ---------- estimated volume footprint for cTrader symbols (gold, forex, indices) ----------
     Forex has no central exchange volume, so each price tick is one unit of "tick volume" and its side comes from the tick rule
     (price up = buy, down = sell, unchanged = same side as the tick before). Ticks are kept in memory per symbol (only symbols
     someone has opened the footprint on): history is pulled once from cTrader (GetTickData, newest first, ~10k a page) at low
     priority (a visitor's normal chart always goes first, one shared 210 ms gap stays under 5 requests a second), then the
     live prices that already arrive keep it current, so more viewers cost no more cTrader requests. Only small per-row
     totals are sent to the chart (a few KB). Memory: last 26 hours, symbols unused for 30 minutes are dropped. */
  async fpGet(k, tfs, n, st) {
    if (!(tfs >= 60 && tfs <= 14400 && tfs % 60 === 0)) throw new Error("bad tf"); n = Math.max(5, Math.min(150, n | 0));
    this.userT = this.userT || 0; await this.up(); const sym = this.map[k]; if (!sym) throw new Error("unknown symbol");
    if (!(st > 0)) throw new Error("bad step");
    if (!this.fps) { this.fps = new Map(); setInterval(() => { for (const [kk, f] of this.fps) if (Date.now() - f.used > 1800000 && !f.busy) this.fps.delete(kk); }, 300000); }
    let f = this.fps.get(k); const now = Date.now();
    if (!f) { f = { t: [], b: [], lo: now, hi: 0, used: now, busy: null, full: false }; this.fps.set(k, f); if (!this.subbed.has(k)) this.resub(); }
    f.used = now;
    const tfm = tfs * 1000, anc = Math.min(now, (this.last[k] && this.last[k].t) || now), need = Math.max(anc - 26 * 3600000, Math.floor(anc / tfm) * tfm - (n - 1) * tfm); /* weekend: count back from the last price, not from now */
    if (f.lo > need && !f.full && !f.busy) f.busy = this.fpFill(sym, f, need).catch((e) => { f.err = String(e.code || e.message || e); }).finally(() => { f.busy = null; });
    if (f.busy) await Promise.race([f.busy, new Promise((r) => setTimeout(r, 20000))]);
    const ck = "fp|" + k + "|" + tfs + "|" + n + "|" + st + "|" + Math.floor(now / 3000), hit = this.cache.get(ck); if (hit && now - hit.t < 4000) return hit.v;
    this.fpTrim(f, anc);
    const T = f.t, Bp = f.b, bars = new Map(); let lp = 0, dir = 1, i = 0; while (i < T.length && T[i] < need) { if (lp) dir = Bp[i] > lp ? 1 : Bp[i] < lp ? -1 : dir; lp = Bp[i]; i++; }
    for (; i < T.length; i++) { const b = Bp[i]; if (lp) dir = b > lp ? 1 : b < lp ? -1 : dir; lp = b;
      const bt = Math.floor(T[i] / tfm) * tfs, r = Math.floor(b / st + 1e-9); let m = bars.get(bt); if (!m) { m = new Map(); bars.set(bt, m); }
      let c = m.get(r); if (!c) { c = [0, 0]; m.set(r, c); } c[dir < 0 ? 0 : 1]++; }
    const out = []; for (const [bt, m] of bars) { const rows = []; for (const [r, c] of m) rows.push([r, c[0], c[1]]); out.push([bt, rows]); }
    const v = { ok: true, s: k, tf: tfs, st, from: Math.max(f.lo, need), to: f.hi || now, lp, ld: dir, est: 1, bars: out, err: f.err || undefined };
    this.cache.set(ck, { t: now, v }); if (this.cache.size > 400) this.cache.delete(this.cache.keys().next().value);
    return v;
  }
  fpTrim(f, anc) { /* keep 26 hours */ let cut = 0; const old = anc - 26 * 3600000; while (cut < f.t.length && f.t[cut] < old) cut++; if (cut > 5000) { f.t = f.t.slice(cut); f.b = f.b.slice(cut); f.lo = Math.max(f.lo, old); f.sec = null; } }
  /* ---------- seconds candles (1s-30s) from the same ticks, 29 Dec 2026 ----------
     The broker has no candles below 1 minute, so they are built here once for everybody and only new ticks are added after that.
     Volume: the broker's own 1m volume counts bid and ask changes = exactly 2 x bid ticks (checked on gold and EURUSD), so v = 2 a tick. The first answer
     carries the newest 400 candles (at most 2 hours) (one or two broker requests); the rest is pulled in small steps behind the charts and "part" tells the chart to ask again. */
  async secGet(k, p) {
    if (!(p >= 1 && p < 60 && 60 % p === 0)) throw new Error("bad period"); await this.up(); const sym = this.map[k]; if (!sym) throw new Error("unknown symbol");
    if (!this.fps) { this.fps = new Map(); setInterval(() => { for (const [kk, f] of this.fps) if (Date.now() - f.used > 1800000 && !f.busy) this.fps.delete(kk); }, 300000); }
    let f = this.fps.get(k); if (!f) { const t0 = Date.now(); f = { t: [], b: [], lo: t0, hi: 0, used: t0, busy: null, full: false }; this.fps.set(k, f); if (!this.subbed.has(k)) this.resub(); }
    for (let i = 0; i < 20 && !this.last[k]; i++) await new Promise((r) => setTimeout(r, 150)); /* the last price tells where a closed market stopped */
    const now = Date.now(); f.used = now; const anc = Math.min(now, (this.last[k] && this.last[k].t) || now), n = Math.min(3600, Math.floor(60000 / p)), full = anc - n * p * 1000, quick = Math.max(full, anc - Math.min(400 * p, 7200) * 1000);
    if (f.lo > quick && f.busy) await Promise.race([f.busy, new Promise((r) => setTimeout(r, 8000))]);
    if (f.lo > quick && !f.busy) { f.busy = this.fpFill(sym, f, quick, true).catch(() => {}).finally(() => { f.busy = null; }); await Promise.race([f.busy, new Promise((r) => setTimeout(r, 8000))]); }
    if (f.lo > full) this.secFill(sym, k, f, full);
    this.fpTrim(f, anc); if (!f.sec) f.sec = {}; const S = f.sec[p] || (f.sec[p] = { i: 0, bars: [], v: null, vt: 0 }), T = f.t, B = f.b;
    for (; S.i < T.length; S.i++) { const t = Math.floor(T[S.i] / 1000 / p) * p, b = B[S.i], o = S.bars[S.bars.length - 1];
      if (o && o[0] === t) { if (b > o[2]) o[2] = b; if (b < o[3]) o[3] = b; o[4] = b; o[5] += 2; } else S.bars.push([t, b, b, b, b, 2]); }
    if (S.bars.length > n * 2 + 500) S.bars = S.bars.slice(-n - 200);
    const from = Math.floor(full / 1000), a = S.bars.slice(-n).filter((x) => x[0] >= from); if (!a.length) throw new Error("no ticks");
    return { ok: true, s: k, p, part: f.lo > full + p * 1000 ? 1 : undefined, bars: a };
  }
  async secFill(sym, k, f, need) { /* older ticks in 15 minute steps, so no step keeps the server busy for long */
    f.want = Math.min(f.want || need, need); if (f.filling) return; f.filling = true;
    try { let bad = 0; while (f.lo > f.want && this.fps.get(k) === f && !this.retired && bad < 3) { if (f.busy) { await f.busy; continue; } const was = f.lo;
        f.busy = this.fpFill(sym, f, Math.max(f.want, f.lo - 900000)).catch(() => { bad++; }).finally(() => { f.busy = null; }); await f.busy; if (f.lo >= was) bad++; } } finally { f.filling = false; f.want = 0; }
  }
  async fpFill(sym, f, need, first) { /* older ticks, newest first, until "need" is covered (max 30 pages) */
    let to = f.t.length ? f.t[0] - 1 : Date.now(), pages = 0; const d = sym.d, add = [];
    while (to > need && pages < 30) { pages++;
      const w0 = Date.now(); while (!first && Date.now() - w0 < 1500 && (this.uBusy > 0 || Date.now() - (this.userT || 0) < 1500)) await new Promise((r) => setTimeout(r, 200)); /* a chart is loading: it goes first, but on a busy day this still gets one request every 1.5 s */
      const sl = this.slotP.then(() => { const w = 210 - (Date.now() - this.lastH); return w > 0 ? new Promise((r) => setTimeout(r, w)) : 0; }).then(() => { this.lastH = Date.now(); });
      this.slotP = sl; await sl;
      const from = Math.max(need, to - 6 * 86400000);
      const res = await this.req(2145, enc([[2, this.tok.acct], [3, sym.id], [4, 1], [5, Math.floor(from)], [6, Math.floor(to)]]), 20000);
      const td = M(res, 3); let t = 0, b = 0; const pt = [], pb = [];
      td.forEach((x, j) => { t += N(x, 1, 0); b += N(x, 2, 0); pt.push(t); pb.push(+(b / 1e5).toFixed(d)); }); /* first tick absolute, then differences */
      if (pt.length > 1 && pt[1] > pt[0]) { /* safety: if the differences come with the other sign, rebuild */ t = 0; b = 0; pt.length = 0; pb.length = 0;
        td.forEach((x, j) => { const dt = N(x, 1, 0), db = N(x, 2, 0); t = j ? t - dt : dt; b = j ? b - db : db; pt.push(t); pb.push(+(b / 1e5).toFixed(d)); }); }
      (this.dbg = this.dbg || []).push({ fp: sym.id, from: new Date(from).toISOString().slice(0, 16), to: new Date(to).toISOString().slice(0, 16), n: pt.length, more: N(res, 4, 0) }); if (this.dbg.length > 12) this.dbg.shift();
      if (!pt.length) { to = from - 1; if (from <= need) break; continue; }
      for (let j = pt.length - 1; j >= 0; j--) add.push([pt[j], pb[j]]); /* oldest first within this page */
      const oldest = pt[pt.length - 1]; to = oldest - 1; if (!N(res, 4, 0) && from <= need) { to = need; break; }
    }
    add.sort((a, b) => a[0] - b[0]); const lo = add.length ? add[0][0] : to;
    const nt = [], nb = []; for (const [t, b] of add) if (!f.t.length || t < f.t[0]) { nt.push(t); nb.push(b); }
    f.sec = null; f.t = nt.concat(f.t); f.b = nb.concat(f.b); f.lo = Math.min(f.lo, to <= need ? need : lo); if (!f.hi && f.t.length) f.hi = f.t[f.t.length - 1];
    if (pages >= 30 || to > need) f.full = true; /* budget used: keep what we have */
  }
  async hist(k, p, n, to) {
    if (!PSEC[p]) throw new Error("bad period"); n = Math.max(10, Math.min(5000, n | 0));
    if (!to) this.userT = Date.now(); await this.up(); this.touch(); const sym = this.map[k]; if (!sym) throw new Error("unknown symbol");
    if (!to) { const sr = await this.getSeries(k, p, n); return { s: sym.id, p, d: sym.d, bars: sr.bars.slice(-n) }; }
    /* older pages (scrolling back): memory, then the server's disk (Oracle only), then the broker in two lanes of their own, so opening a chart never waits behind them */
    const key = k + "|" + p + "|" + n + "|" + to, hit = this.cache.get(key); if (hit && Date.now() - hit.t < 3600000) return hit.v;
    if (this.fly.has(key)) return this.fly.get(key);
    const job = this.older(sym, p, n, to); this.fly.set(key, job);
    try { const v = await job; this.cache.set(key, { t: Date.now(), v }); if (this.cache.size > 400) this.cache.delete(this.cache.keys().next().value); return v; } finally { this.fly.delete(key); }
  }
  async older(sym, p, n, to) {
    const st = p <= 12 ? this.env.HSTORE : null, rd = async (any) => { try { const b = st && await st.read(sym.id, p, sym.d, PSEC[p], n, to, any); return b ? { s: sym.id, p, d: sym.d, bars: b } : null; } catch (e) { return null; } };
    const v0 = await rd(false); if (v0) return v0;
    const q = this.pi++ % this.pq.length, job = this.pq[q].then(() => this.pull(sym, p, n, to, "h")); this.pq[q] = job.catch(() => {});
    try { const v = await job; if (st && !v.cut) st.save(sym.id, p, sym.d, PSEC[p], v.bars, to, v.begin).catch((e) => console.warn("hstore", String(e && e.message || e))); return { s: v.s, p, d: v.d, bars: v.bars }; }
    catch (e) { const old = await rd(true); if (old) return old; throw e; }
  }
  /* cTrader sends only CLOSED bars, and "count" is not reliable for paging, so: ask for time windows (no count), walk backwards,
     then build the still-open bar from smaller bars (M1, or H1 for week/month) so the chart opens with the right open/high/low. */
  async bars(sym, p, from, to, bg) { /* bg = background job (warming / checks) or "h" (older pages): it waits while a visitor's chart is opening */
    const d = sym.d; let tries = 0;
    for (;;) {
      const w0 = Date.now(); if (bg) while (this.uBusy > 0 && (bg !== "h" || Date.now() - w0 < 6000)) await new Promise((r) => setTimeout(r, 150));
      const sl = this.slotP.then(() => { const w = 210 - (Date.now() - this.lastH); return w > 0 ? new Promise((r) => setTimeout(r, w)) : 0; }).then(() => { this.lastH = Date.now(); });
      this.slotP = sl; await sl; /* one shared 210 ms gap for everyone: stays under cTrader's 5 requests a second */
      try { const res = await this.req(PT.BARS, enc([[2, this.tok.acct], [3, Math.max(0, Math.floor(from))], [4, Math.floor(to)], [5, p], [6, sym.id]]), 20000);
        const out = M(res, 5).map((b) => { const lo = N(b, 5, 0), t = N(b, 9, 0) * 60, r = (x) => +(x / 1e5).toFixed(d);
          return [t, r(lo + N(b, 6, 0)), r(lo + N(b, 8, 0)), r(lo), r(lo + N(b, 7, 0)), N(b, 3, 0)]; }).sort((a, b) => a[0] - b[0]);
        (this.dbg = this.dbg || []).push({ p, from: new Date(from).toISOString().slice(0, 16), to: new Date(to).toISOString().slice(0, 16), n: out.length, first: out[0] && new Date(out[0][0] * 1000).toISOString().slice(0, 16), last: out.length && new Date(out[out.length - 1][0] * 1000).toISOString().slice(0, 16), more: N(res, 7, 0) }); if (this.dbg.length > 12) this.dbg.shift();
        return { bars: out, more: N(res, 7, 0) === 1 }; }
      catch (e) { (this.dbg = this.dbg || []).push({ p, err: e.code || String(e.message || e) }); if (e.code === "BLOCKED_PAYLOAD_TYPE" && ++tries < 5) { await new Promise((r) => setTimeout(r, 1500)); continue; } throw e; }
    }
  }
  /* ---------- live series in memory: loaded once, then kept current by live ticks + a light check every 2 minutes ---------- */
  async getSeries(k, p, n, bg) {
    const key = k + "|" + p, sym = this.map[k]; let sr = this.series.get(key); const now = Date.now();
    if (sr && sr.n >= n) { if (!bg) sr.used = now; if (now - sr.t > (now - sr.used < 600000 ? 120000 : 600000) && !sr.busy) { const j = this.bq.then(() => this.recon(sr, sym)); this.bq = j.catch(() => {}); if (bg || !sr.t) await j.catch(() => {}); } return sr; }
    if (sr && sr.loading) { await sr.loading; return this.series.get(key); }
    const nn = Math.max(n, 1500), qn = bg ? "bq" : "hq"; if (!bg) this.uBusy++;
    const ld = this[qn].then(() => this.pull(sym, p, nn, 0, bg)); this[qn] = ld.catch(() => {}); if (!bg) { const dn = () => { this.uBusy--; }; ld.then(dn, dn); }
    const ph = { k, p, sec: PSEC[p], n: 0, bars: sr ? sr.bars : [], t: 0, used: now, loading: ld }; if (!sr) this.series.set(key, ph); else sr.loading = ld;
    try { const v = await ld; const ns = { k, p, sec: PSEC[p], n: nn, bars: v.bars, t: Date.now(), used: bg ? 0 : now }; this.series.set(key, ns); this.resub(); return ns; }
    catch (e) { if (!sr) this.series.delete(key); else sr.loading = null; throw e; }
  }
  async recon(sr, sym) { /* re-read the last closed bars and rebuild the open bar, fixing anything the ticks missed */
    if (!sr.bars.length) return; sr.busy = true;
    try { const closed = sr.bars[Math.max(0, sr.bars.length - 25)], now = Date.now(); /* last ~25 bars: tick-built bars that missed ticks get the broker's real values */
      const r = await this.bars(sym, sr.p, closed[0] * 1000, now + 60000, true), fresh = r.bars.filter((b) => b[0] >= closed[0]);
      if (fresh.length) { const lt = fresh[fresh.length - 1][0], keep = sr.bars.filter((b) => b[0] < fresh[0][0]); const ob = await this.openBar(sym, sr.p, fresh[fresh.length - 1], now, true);
        const was = new Map(sr.bars.map((b) => [b[0], b])), fix = fresh.filter((b) => { const o = was.get(b[0]); return !o || o[1] !== b[1] || o[2] !== b[2] || o[3] !== b[3] || o[4] !== b[4]; });
        if (fix.length) this.sendFix(sr.k, sr.p, fix);
        /* M1 has no smaller bars to rebuild the open bar from: keep the tick-built open bar instead of dropping it (dropping it made the next candle start late, with a wrong open) */
        const tail = ob ? [ob] : sr.bars.filter((b) => b[0] > lt);
        sr.bars = keep.concat(fresh, tail); if (sr.bars.length > sr.n + 300) sr.bars = sr.bars.slice(-sr.n); }
      sr.t = Date.now(); } finally { sr.busy = false; }
  }
  tickSeries(k, b, tms) {
    const t = Math.floor(tms / 1000);
    for (const sr of this.series.values()) { if (sr.k !== k || !sr.bars.length || sr.loading) continue; const last = sr.bars[sr.bars.length - 1];
      if (t < last[0]) continue;
      if (sr.p === 14 || t < last[0] + sr.sec) { if (sr.p === 14 && t - last[0] > 32 * 86400) continue; last[2] = Math.max(last[2], b); last[3] = Math.min(last[3], b); last[4] = b; last[5] += 2; }
      else { sr.bars.push([last[0] + Math.floor((t - last[0]) / sr.sec) * sr.sec, b, b, b, b, 2]); if (sr.bars.length > sr.n + 300) sr.bars.splice(0, sr.bars.length - sr.n);
        if (sr.p <= 11 && Date.now() - sr.used < 900000 && !sr.fixT) sr.fixT = setTimeout(() => { sr.fixT = 0; this.fixNow(sr); }, 4000); } }
  }
  fixNow(sr) { /* a candle just closed: read it from the broker a few seconds later, so every closed candle matches the broker exactly */
    if (sr.busy || this.retired) return; const sym = this.map && this.map[sr.k]; if (!sym) return;
    this.recon(sr, sym).catch(() => {}); } /* not behind the warm-up queue: the shared 210 ms request gap still keeps cTrader's limit */
  sendFix(k, p, bars) { /* corrected closed candles go to open charts as a named SSE event ("fx"), which older chart versions simply ignore */
    const m = JSON.stringify({ s: k, p, bars }); for (const c of this.clients) if (c.subs.has(k) && c.sendEv) { try { c.sendEv("fx", m); } catch (e) {} } }
  async openBar(sym, p, last, now, bg) {
    if (p <= 1) return null; const sec = PSEC[p];
    const start = p === 14 ? (() => { const x = new Date(last[0] * 1000); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), x.getUTCHours(), x.getUTCMinutes()); })() : (last[0] + sec) * 1000;
    if (start >= now) return null;
    try { const r = await this.bars(sym, p >= 13 ? 9 : 1, start, now + 60000, bg); let sub = r.bars.filter((b) => b[0] * 1000 >= start); if (!sub.length) return null;
      let anc = Math.floor(start / 1000); if (p !== 14) { anc = last[0] + Math.floor((sub[0][0] - last[0]) / sec) * sec; sub = sub.filter((b) => b[0] >= anc); }
      return [anc, sub[0][1], Math.max(...sub.map((b) => b[2])), Math.min(...sub.map((b) => b[3])), sub[sub.length - 1][4], sub.reduce((a, b) => a + b[5], 0)]; } catch (e) { return null; }
  }
  async pull(sym, p, n, to, bg) {
    const sec = PSEC[p], now = Date.now(); let end = to || now + 60000, bars = [], pages = 0, empty = 0, begin = false, cut = false;
    let span = Math.min(Math.min(n, 1500) * sec * 1000 * 1.5 + 3 * 86400000, p <= 5 ? 5 * 86400000 : p <= 9 ? 150 * 86400000 : 7300 * 86400000);
    while (bars.length < n && pages < 14) {
      let r; try { r = await this.bars(sym, p, end - span, end, bg); } catch (e) { if (span <= sec * 4000) throw e; span = Math.floor(span / 2); pages++; continue; }
      pages++;
      if (r.more && span > sec * 20000) { span = Math.floor(span / 2); continue; } /* answer was cut: smaller window */
      if (r.more) cut = true;
      const got = r.bars.filter((b) => b[0] * 1000 < end && (!bars.length || b[0] < bars[0][0]));
      if (!got.length) { if (++empty > 3 || end - span < Date.UTC(2004, 0, 1)) { begin = true; break; } end -= span; span *= 2; continue; }
      empty = 0; bars = got.concat(bars); end = got[0][0] * 1000;
    }
    if (bars.length > n) begin = false; bars = bars.slice(-n);
    if (!to && bars.length) { const ob = await this.openBar(sym, p, bars[bars.length - 1], now, bg); if (ob) bars.push(ob); }
    return { s: sym.id, p, d: sym.d, bars, begin, cut };
  }

  /* bid + ask, only to the charts that switched "Bid and ask" on (/sse?s=..&ask=1): everybody else gets the same small messages as before */
  sendAsk(k) { if (!this.nAsk || !this.asks || !this.asks[k] || !this.last[k]) return; const m = JSON.stringify({ s: k, b: this.last[k].b, a: this.asks[k], t: this.last[k].t }); for (const c of this.clients) if (c.ask && c.subs.has(k)) { try { c.send(m); } catch (e) {} } }

  /* ---------- live prices over Server-Sent Events (plain HTTPS stream; works where WebSockets get blocked) ---------- */
  sseAccept(url, origin) {
    if (!this.tok) return json({ err: "not_connected" }, 503, origin);
    const ts = new TransformStream(), w = ts.writable.getWriter(), te2 = new TextEncoder();
    const c = { subs: new Set(String(url.searchParams.get("s") || "").split(",").filter((k) => this.map ? this.map[k] : true).slice(0, 30)) };
    c.ask = url.searchParams.get("ask") === "1"; if (c.ask) this.nAsk = (this.nAsk || 0) + 1;
    const drop = () => { if (c.ka) clearInterval(c.ka); if (c.ask && this.clients.has(c)) this.nAsk--; this.clients.delete(c); };
    c.send = (m) => { w.write(te2.encode("data: " + m + "\n\n")).catch(drop); };
    c.sendEv = (ev, m) => { w.write(te2.encode("event: " + ev + "\ndata: " + m + "\n\n")).catch(drop); };
    c.end = () => { drop(); w.close().catch(() => {}); };
    c.ka = setInterval(() => { w.write(te2.encode(": k\n\n")).catch(drop); }, 15000);
    this.clients.add(c); w.write(te2.encode("retry: 3000\n\n")).catch(drop);
    if (c.ask) c.subs.forEach((k) => { if (this.last[k] && this.asks && this.asks[k]) c.send(JSON.stringify({ s: k, b: this.last[k].b, a: this.asks[k], t: this.last[k].t })); });
    else c.subs.forEach((k) => { if (this.last[k]) c.send(JSON.stringify({ s: k, ...this.last[k] })); });
    this.up().then(() => this.resub()).catch(() => {}); this.touch();
    return new Response(ts.readable, { headers: { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", ...cors(origin) } });
  }

  /* ---------- browser WebSockets ---------- */
  wsAccept(req) {
    if (req.headers.get("upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
    if (!this.tok) return new Response("not connected", { status: 503 });
    const pair = new WebSocketPair(), ws = pair[1], c = { ws, subs: new Set() }; ws.accept(); this.clients.add(c);
    ws.addEventListener("message", (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (Array.isArray(m.sub)) { c.subs = new Set(m.sub.slice(0, 30).map(String)); c.subs.forEach((k) => { if (this.last[k]) { try { ws.send(JSON.stringify({ s: k, ...this.last[k] })); } catch (x) {} } }); this.up().then(() => this.resub()).catch(() => {}); } });
    const bye = (e) => { this.clients.delete(c); }; ws.addEventListener("close", bye); ws.addEventListener("error", bye);
    this.up().then(() => this.resub()).catch(() => {}); this.touch();
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
}
