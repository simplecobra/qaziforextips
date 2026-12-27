/* Old candles on the server's own disk (27 Dec 2026): a page of history is asked from the broker once, then served from here.
   One file = 500 candle-widths of one symbol + timeframe (aligned to the clock, so every visitor's page is built from the same files), packed as
   whole-number differences + brotli. Only candles closed more than 2 days ago are kept; a file older than 30 days is asked again
   (kept as a fallback if the broker does not answer). Total size is capped, and nothing is written when the disk is getting full. */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { promisify } from "node:util";
const br = promisify(zlib.brotliCompress), ubr = promisify(zlib.brotliDecompress);
const SPAN = 500, SAFE = 2 * 86400, FRESH = 30 * 86400000, V = 1;

export function pack(bars, d) { const m = 10 ** d, o = []; let pt = 0, pc = 0;
  for (const b of bars) { const q = (x) => Math.round(x * m), op = q(b[1]), h = q(b[2]), l = q(b[3]), c = q(b[4]);
    o.push(b[0] - pt, op - pc, h - Math.max(op, c), Math.min(op, c) - l, c - op, b[5] || 0); pt = b[0]; pc = c; }
  return JSON.stringify({ v: V, d, x: o }); }
export function unpack(s) { const j = JSON.parse(s), m = 10 ** j.d, x = j.x, r = (v) => +(v / m).toFixed(j.d), out = []; if (j.v !== V) return null; let t = 0, pc = 0;
  for (let i = 0; i < x.length; i += 6) { t += x[i]; const o = pc + x[i + 1], c = o + x[i + 4], h = Math.max(o, c) + x[i + 2], l = Math.min(o, c) - x[i + 3]; out.push([t, r(o), r(h), r(l), r(c), x[i + 5]]); pc = c; }
  return { d: j.d, bars: out }; }

export class HStore {
  constructor(dir, opt = {}) { this.dir = dir; this.cap = opt.cap || 2e9; this.minFree = opt.minFree || 3e9; this.size = 0; this.files = 0; this.hit = 0; this.miss = 0; this.stale = 0; this.on = false; this.trim = null;
    this.ready = this.scan().then(() => { this.on = true; }, (e) => console.warn("hstore off", String(e && e.message || e))); }
  async list() { const out = []; for (const f of await fs.promises.readdir(this.dir, { recursive: true, withFileTypes: true })) if (f.isFile()) { const p = path.join(f.parentPath || f.path, f.name); try { const s = await fs.promises.stat(p); out.push({ p, s: Math.ceil(s.size / 4096) * 4096, m: s.mtimeMs }); } catch (e) {} } return out; }
  async scan() { await fs.promises.mkdir(this.dir, { recursive: true }); const a = await this.list(); this.size = a.reduce((x, f) => x + f.s, 0); this.files = a.length; }
  base(id, p) { return path.join(this.dir, String(+id), String(+p)); }
  async load(id, p, d, c, any) { const f = path.join(this.base(id, p), c + ".br");
    try { const s = await fs.promises.stat(f); if (!any && Date.now() - s.mtimeMs > FRESH) return null; const u = unpack(String(await ubr(await fs.promises.readFile(f)))); return u && u.d === d ? u.bars : null; } catch (e) { return null; } }
  async start(id, p, any) { const f = path.join(this.base(id, p), "start"); try { const s = await fs.promises.stat(f); if (!any && Date.now() - s.mtimeMs > FRESH) return 0; return +(await fs.promises.readFile(f, "utf8")) || 0; } catch (e) { return 0; } }
  /* newest n candles before `to` (ms), or null when any part is missing */
  async read(id, p, d, sec, n, to, any) {
    if (!this.on) return null; const L = sec * SPAN, end = Math.floor(to / 1000), first = await this.start(id, p, any); let c = Math.ceil(end / L) - 1, bars = [], got = 0; const parts = [];
    for (let i = 0; got < n && i < 600; i++, c--) { if (first && (c + 1) * L <= first) break; let b = await this.load(id, p, d, c, any); if (!b) { if (!any) this.miss++; return null; }
      if (!i) b = b.filter((x) => x[0] < end); parts.push(b); got += b.length; }
    if (got < n && !first) return null;
    for (let i = parts.length - 1; i >= 0; i--) bars = bars.concat(parts[i]);
    if (any) this.stale++; else this.hit++; return bars.slice(-n); }
  /* bars = every candle the broker has from bars[0] up to `to`; begin = nothing exists before bars[0] */
  async save(id, p, d, sec, bars, to, begin) {
    if (!this.on || !bars.length) return; const L = sec * SPAN, t0 = bars[0][0], lim = Math.min(Math.floor(to / 1000), Math.floor(Date.now() / 1000) - SAFE), dir = this.base(id, p);
    try { const fst = await fs.promises.statfs(this.dir); if (fst.bavail * fst.bsize < this.minFree) return; } catch (e) { return; }
    await fs.promises.mkdir(dir, { recursive: true });
    if (begin) await this.put(path.join(dir, "start"), String(t0));
    let i = 0;
    for (let c = begin ? Math.floor(t0 / L) : Math.ceil(t0 / L); (c + 1) * L <= lim; c++) { const a = c * L, z = a + L; while (i < bars.length && bars[i][0] < a) i++; let j = i; while (j < bars.length && bars[j][0] < z) j++;
      const part = bars.slice(i, j); i = j; const f = path.join(dir, c + ".br"); try { if (Date.now() - (await fs.promises.stat(f)).mtimeMs < FRESH) continue; } catch (e) {}
      await this.put(f, await br(Buffer.from(pack(part, d)), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 7 } })); }
    if (this.size > this.cap && !this.trim) this.trim = this.shrink().catch(() => {}).then(() => { this.trim = null; }); }
  async put(f, data) { let old = -1; try { old = Math.ceil((await fs.promises.stat(f)).size / 4096) * 4096; } catch (e) {}
    const t = f + "." + Math.random().toString(36).slice(2, 8) + ".tmp"; await fs.promises.writeFile(t, data); await fs.promises.rename(t, f); this.size += Math.ceil(data.length / 4096) * 4096 - Math.max(0, old); if (old < 0) this.files++; }
  async shrink() { const a = (await this.list()).sort((x, y) => x.m - y.m); let s = a.reduce((x, f) => x + f.s, 0), n = a.length; for (const f of a) { if (s < this.cap * 0.85) break; try { await fs.promises.unlink(f.p); s -= f.s; n--; } catch (e) {} } this.size = s; this.files = n; }
  info() { let free = null, total = null; try { const s = fs.statfsSync(this.dir); free = s.bavail * s.bsize; total = s.blocks * s.bsize; } catch (e) {} return { on: this.on, size: this.size, files: this.files, cap: this.cap, hit: this.hit, miss: this.miss, stale: this.stale, free, total }; }
}
