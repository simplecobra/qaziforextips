/* One GDELT 15-minute file -> the few headlines we need. Runs as its own low-priority process (see news.mjs), so unpacking never touches the price feed.
   usage: node gkg.mjs <YYYYMMDDHHMMSS | last>   prints JSON [{h,u,t,s}] */
import zlib from "node:zlib";
import { DOM, clean, tags } from "./news.mjs";
const B = "https://data.gdeltproject.org/gdeltv2/", ask = String(process.argv[2] || "last");
export function unzip1(b) { let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) throw new Error("zip"); const c = b.readUInt32LE(e + 16), n = b.readUInt32LE(c + 20), o = b.readUInt32LE(c + 42), m = b.readUInt16LE(c + 10);
  const s = o + 30 + b.readUInt16LE(o + 26) + b.readUInt16LE(o + 28), d = b.subarray(s, s + n); return m === 0 ? d : zlib.inflateRawSync(d, { maxOutputLength: 120e6 }); }
export function parse(txt) { const out = []; let i = 0; while (i < txt.length) { let j = txt.indexOf("\n", i); if (j < 0) j = txt.length; const line = txt.slice(i, j); i = j + 1;
    const f = line.split("\t"); if (f.length < 27) continue; const s = DOM[f[3].replace(/^www\./, "")]; if (!s) continue; const x = f[f.length - 1], m = x.match(/<PAGE_TITLE>([\s\S]*?)<\/PAGE_TITLE>/); if (!m) continue; const h = clean(m[1]); if (!tags(h).length) continue;
    const p = (x.match(/<PAGE_PRECISEPUBTIMESTAMP>(\d{14})</) || [])[1], ts = (v) => Date.UTC(+v.slice(0, 4), v.slice(4, 6) - 1, +v.slice(6, 8), +v.slice(8, 10), +v.slice(10, 12), +v.slice(12, 14)), seen = ts(f[1]), pub = p ? ts(p) : seen;
    if (seen - pub > 36 * 3600e3) continue; /* an old article found again */
    out.push({ h, u: f[4].replace(/^http:/, "https:"), t: Math.min(seen, pub || seen), s }); } return out; }
if (process.argv[1] && process.argv[1].endsWith("gkg.mjs")) {
  const get = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error("http " + r.status); return Buffer.from(await r.arrayBuffer()); };
  try { let id = ask; if (id === "last") { const m = String(await get(B + "lastupdate.txt")).match(/(\d{14})\.gkg\.csv\.zip/); if (!m) throw new Error("no list"); id = m[1]; } if (!/^\d{14}$/.test(id)) throw new Error("id");
    process.stdout.write(JSON.stringify(parse(unzip1(await get(B + id + ".gkg.csv.zip")).toString("utf8")))); }
  catch (e) { process.stderr.write(String((e.cause && e.cause.code) || e.message)); process.exitCode = 1; } }
