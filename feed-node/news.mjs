/* Market news for the chart's News panel (29 Dec 2026): headline + time + source + link only, kept in memory, one small JSON for everybody (/news).
   Sources: Federal Reserve (public domain, cite the Board), ECB (free reuse, cite the ECB), SEC crypto releases (public information), GDELT news index (open data, cite + link).
   investingLive is OFF until they give written consent (their terms ask for it): switch in news-config.json. Never store or send article text or pictures. */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const UA = "QaziForexTips/1.0 (+https://qaziforextips.com; qazi@qaziforextips.com)";
const H = 3600e3, KEEP = 72 * H, KEEP_OFF = 21 * 24 * H, MAX = 150;
const TAGS = [
  ["GOLD", /\b(gold|xau\w*|bullion|precious metals?|silver|xag\w*)\b/i],
  ["OIL", /\b(oil|crude|brent|wti|opec\+?|petroleum|strait of hormuz)\b/i],
  ["CRYPTO", /\b(bitcoin|btc|ethereum|ether|eth|crypto\w*|stablecoins?|solana|xrp|blockchain|digital assets?|tokeni[sz]\w+)\b/i],
  ["USD", /\b(fed|federal reserve|fomc|powell|warsh|us dollar|u\.s\. dollar|dollar index|dxy|greenback|treasury yields?|treasuries|usd|nonfarm|non-farm|payrolls?|tariffs?|(us|u\.s\.) (inflation|cpi|gdp|jobs|economy|consumer|tariffs?|retail sales|unemployment))\b/i],
  ["EUR", /\b(ecb|european central bank|euro|eur|eurozone|euro area|lagarde|bund)\b/i],
  ["GBP", /\b(boe|bank of england|pound|sterling|gbp|uk (inflation|cpi|gdp|economy|budget))\b/i],
  ["JPY", /\b(boj|bank of japan|yen|jpy|ueda|japan'?s? (inflation|cpi|gdp|economy))\b/i],
  ["CNY", /\b(pboc|yuan|renminbi|cny|china'?s? (inflation|cpi|gdp|economy|exports|trade|stimulus))\b/i],
  ["AUD", /\b(rba|reserve bank of australia|aussie|aud|australian dollar)\b/i],
  ["CAD", /\b(boc|bank of canada|loonie|cad|canadian dollar)\b/i],
  ["CHF", /\b(snb|swiss national bank|swiss franc|chf)\b/i],
  ["NZD", /\b(rbnz|reserve bank of new zealand|kiwi dollar|nzd|new zealand dollar)\b/i],
  ["STOCKS", /\b(s&p ?500|nasdaq|dow( jones)?|wall street|stock markets?|equities|ftse|dax|nikkei)\b/i]
];
const PROMO = /\b(prop firm|sponsored|promo(tion)?|discount|coupon|giveaway|webinar|partner(s|ship)? with|best brokers?|broker review|sign up|price prediction|horoscope|gold medals?|gold cup|olympic\w*|golden globe)\b/i;
/* local shop rates, Indian market and company items: not what moves a forex, gold or crypto chart */
const LOCAL = /\b(gold rates?|gold,? silver (prices?|rates?) today|2[24]k|999 silver|paise|rupees?|sensex|nifty|fpis?|indian (equit\w+|stocks?|shares)|govt bonds|vedanta|tanishq|jewell?ers|cfo|chief financial officer|year in review|stories of 20\d\d|crude-looking|market tax)\b|\bRs ?\d/i;
/* GDELT covers every kind of site: only these, all plain news publishers */
export const DOM = { "cnbc.com": "CNBC", "marketwatch.com": "MarketWatch", "finance.yahoo.com": "Yahoo Finance", "theguardian.com": "The Guardian", "bbc.com": "BBC", "bbc.co.uk": "BBC", "aljazeera.com": "Al Jazeera", "apnews.com": "AP News", "foxbusiness.com": "Fox Business", "cnn.com": "CNN", "dw.com": "DW", "france24.com": "France 24", "npr.org": "NPR", "fortune.com": "Fortune", "businessinsider.com": "Business Insider", "dawn.com": "Dawn", "tribune.com.pk": "Express Tribune", "brecorder.com": "Business Recorder", "economictimes.indiatimes.com": "Economic Times", "livemint.com": "Mint", "business-standard.com": "Business Standard", "thehindubusinessline.com": "BusinessLine", "japantimes.co.jp": "Japan Times", "scmp.com": "SCMP", "straitstimes.com": "Straits Times", "channelnewsasia.com": "CNA", "arabnews.com": "Arab News", "gulfnews.com": "Gulf News", "thenationalnews.com": "The National", "independent.co.uk": "The Independent", "abc.net.au": "ABC Australia" };

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…" };
const dec = (s) => String(s).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => { if (e[0] === "#") { const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : " "; } return ENT[e.toLowerCase()] ?? m; });
export const clean = (s) => dec(dec(String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1"))).replace(/<[^>]*>/g, " ").replace(/\s+([,.;:!?%’'])/g, "$1").replace(/\s+/g, " ").trim().slice(0, 220);
/* "Headline - Site name" / "Site name | Headline" -> "Headline" */
export function bare(h, site) { const z = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, ""), n = z(site); let a = h.split(/\s+[|–—-]\s+/); if (a.length < 2) return h;
  const own = (x) => { const y = z(x).replace(/^the/, ""), m = n.replace(/^the/, ""); return y && y.length < 32 && (y.includes(m) || m.includes(y)); };
  if (own(a[a.length - 1])) h = h.slice(0, h.lastIndexOf(a.pop())).replace(/\s+[|–—-]\s*$/, ""); if (a.length > 1 && own(a[0])) h = h.slice(a[0].length).replace(/^\s*[|–—-]\s+/, ""); return h.trim(); }
export function tags(t) { return TAGS.filter((x) => x[1].test(t)).map((x) => x[0]); }
export function rss(xml) {
  const out = []; for (const m of String(xml).matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)) {
    const f = (n) => { const x = m[1].match(new RegExp("<" + n + "[^>]*>([\\s\\S]*?)</" + n + ">", "i")); return x ? x[1] : ""; };
    out.push({ h: clean(f("title")), u: clean(f("link")).replace("ecb.europa.eu//", "ecb.europa.eu/"), t: Date.parse(clean(f("pubDate"))) }); }
  return out; }
const GKG = fileURLToPath(new URL("./gkg.mjs", import.meta.url));
function gkg(id) { return new Promise((ok, no) => { const c = execFile(process.execPath, ["--max-old-space-size=256", GKG, id], { timeout: 90e3, maxBuffer: 4e6 }, (e, out, er) => { if (e) return no(new Error(er || e.message)); try { ok(JSON.parse(out)); } catch (x) { no(x); } }); try { os.setPriority(c.pid, 15); } catch (e) {} }); }
const SRC = [
  { id: "fed", s: "Federal Reserve", off: 1, g: ["USD", "GOLD"], every: 5, url: "https://www.federalreserve.gov/feeds/press_monetary.xml", p: rss },
  { id: "feds", s: "Fed speech", off: 1, g: ["USD"], every: 15, url: "https://www.federalreserve.gov/feeds/speeches.xml", p: rss },
  { id: "ecb", s: "ECB", off: 1, g: ["EUR"], every: 5, url: "https://www.ecb.europa.eu/rss/press.html", p: rss },
  { id: "sec", s: "SEC", off: 1, g: ["CRYPTO"], only: "CRYPTO", every: 20, url: "https://www.sec.gov/news/pressreleases.rss", p: rss },
  { id: "gd", sw: "gdelt", every: 15, run: () => gkg("last") },
  { id: "il", sw: "investinglive", s: "investingLive", every: 2, url: "https://investinglive.com/feed", p: rss }
];

export class News {
  constructor(dir, cfg) { this.f = path.join(dir, "news.json"); this.cfg = cfg || {}; this.m = new Map(); this.st = {}; this.body = null;
    try { for (const x of JSON.parse(fs.readFileSync(this.f, "utf8"))) if (this.on(x.k) && !/ remarks\W*$/i.test(x.h) && (x.o || !LOCAL.test(x.h))) this.m.set(x.u, x.o ? x : { ...x, h: bare(x.h, x.s) }); } catch (e) {} this.pack(); }
  on(id) { const s = SRC.find((x) => x.id === id); return !!s && (!s.sw || this.cfg[s.sw] === true); }
  start() { SRC.filter((s) => this.on(s.id)).forEach((s, i) => { const go = () => this.pull(s).catch(() => {}); setTimeout(() => { go(); setInterval(go, s.every * 60e3); }, 4000 + i * 8000); }); setTimeout(() => this.back().catch(() => {}), 60000); }
  /* after a start with few headlines: the last 24 hours of GDELT, one file every 6 s */
  async back() { if (!this.on("gd") || [...this.m.values()].filter((x) => x.k === "gd").length > 25) return; const s = SRC.find((x) => x.id === "gd"), t0 = Math.floor(Date.now() / 900e3) * 900e3; let n = 0;
    for (let i = 2; i < 98; i++) { try { n += this.add(s, await gkg(new Date(t0 - i * 900e3).toISOString().replace(/[-:T]|\.\d+Z/g, ""))); if (i % 8 === 0) { this.pack(); this.save(); } } catch (e) { this.st.back = { i, err: String(e.message).slice(0, 80) }; } await new Promise((r) => setTimeout(r, 6000)); }
    this.pack(); this.save(); this.st.back = { ...(this.st.back || {}), done: n }; }
  add(s, list) { let n = 0; const now = Date.now();
    for (const x0 of list) { const x = s.off ? x0 : { ...x0, h: bare(x0.h || "", x0.s || s.s || "") }; if (!x.h || x.h.length < 12 || !/^https:\/\//.test(x.u) || !(x.t > 0) || x.t > now + 10 * 60e3 || x.t < now - (s.off ? KEEP_OFF : KEEP) || this.m.has(x.u)) continue;
      if (s.off ? /\b(opening|introductory|welcoming|welcome|closing|brief) remarks\W*$/i.test(x.h) : PROMO.test(x.h) || LOCAL.test(x.h)) continue; let g = tags(x.h); if (s.only && !g.includes(s.only)) continue; for (const k of s.g || []) if (!g.includes(k)) g.push(k); if (!g.length) continue;
      const key = x.h.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 70); if ([...this.m.values()].some((o) => o.q === key)) continue;
      this.m.set(x.u, { k: s.id, s: x.s || s.s, h: x.h, u: x.u, t: x.t, g, q: key, ...(s.off ? { o: 1 } : {}) }); n++; }
    return n; }
  async pull(s) { const st = this.st[s.id] || (this.st[s.id] = {}); st.at = Date.now();
    try { if (s.run) { const l = await s.run(); st.got = l.length; st.err = ""; if (this.add(s, l)) { this.pack(); this.save(); } return; }
      const r = await fetch(s.url, { headers: { "user-agent": UA, accept: "application/rss+xml, application/xml, application/json, */*" }, signal: AbortSignal.timeout(40000) }); st.code = r.status; if (!r.ok) throw new Error("http " + r.status);
      const list = s.p(await r.text()); st.got = list.length; st.err = ""; const n = this.add(s, list); if (n || !this.body) { this.pack(); this.save(); } }
    catch (e) { st.err = String((e && e.cause && e.cause.code) || (e && e.message) || e).slice(0, 120); } }
  list() { const now = Date.now(); for (const [u, x] of this.m) if (x.t < now - (x.o ? KEEP_OFF : KEEP)) this.m.delete(u);
    const a = [...this.m.values()].sort((p, q) => q.t - p.t); for (const x of a.slice(MAX)) this.m.delete(x.u); return a.slice(0, MAX); }
  save() { try { const t = this.f + ".tmp"; fs.writeFileSync(t, JSON.stringify([...this.m.values()])); fs.renameSync(t, this.f); } catch (e) {} }
  pack() { const j = JSON.stringify({ at: Date.now(), items: this.list().map((x) => ({ t: Math.round(x.t / 1000), s: x.s, h: x.h, u: x.u, g: x.g, ...(x.o ? { o: 1 } : {}) })) }); this.body = Buffer.from(j); this.gz = zlib.gzipSync(this.body, { level: 9 }); }
  status() { return { cfg: this.cfg, n: this.m.size, src: this.st }; }
}
