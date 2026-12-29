/* Minimal stand-ins for the Cloudflare runtime pieces the relay uses, so the same relay code runs on a plain Node.js server. */
import tls from "node:tls";
import net from "node:net";
import zlib from "node:zlib";
import { Readable, Writable } from "node:stream";

export function connect(addr, opt) {
  const host = addr.hostname, port = addr.port;
  const sock = opt && opt.secureTransport === "off" ? net.connect(port, host) : tls.connect({ host, port, servername: host });
  sock.setNoDelay(true); sock.setKeepAlive(true, 30000);
  const closed = new Promise((r) => sock.once("close", r));
  return { readable: Readable.toWeb(sock), writable: Writable.toWeb(sock), closed, close() { try { sock.destroy(); } catch (e) {} } };
}

class ServerSocket extends EventTarget {
  constructor() { super(); this.real = null; this.q = []; }
  accept() {}
  send(m) { if (this.real) this.real.send(m); else this.q.push(m); }
  close(code, reason) { try { if (this.real) this.real.close(code, reason); } catch (e) {} }
  bind(ws) {
    this.real = ws; this.q.forEach((m) => ws.send(m)); this.q = [];
    ws.on("message", (d) => { const e = new Event("message"); e.data = d.toString(); this.dispatchEvent(e); });
    ws.on("close", (c, r) => { const e = new Event("close"); e.code = c; e.reason = String(r || ""); this.dispatchEvent(e); });
    ws.on("error", () => this.dispatchEvent(new Event("error")));
  }
}
export class WebSocketPair { constructor() { const s = new ServerSocket(); this[0] = { __srv: s }; this[1] = s; } }
export function wsResponse(client) { return { __ws: client.__srv, status: 101, headers: new Headers() }; }

/* ---- live price streams (Server-Sent Events), 29 Dec 2026 ----
   Every tick is compressed ONCE and the same bytes go to every chart (before: once per chart, which filled one CPU core on busy news minutes).
   Each piece is a complete deflate block of its own that ends on a byte boundary, so any mix of pieces after the gzip header is one valid stream. */
const GZ_HEAD = Buffer.from([0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 0xff]), BACKLOG = 65536, OK = { catch() {} };
const memo = { gz: new Map(), raw: new Map() };
function piece(s, gz) {
  const m = gz ? memo.gz : memo.raw; let b = m.get(s); if (b) return b;
  b = Buffer.from(s); if (gz) b = zlib.deflateRawSync(b, { finishFlush: zlib.constants.Z_SYNC_FLUSH });
  if (m.size > 200) m.clear(); m.set(s, b); return b;
}
export class SseStream { /* takes the place of the TransformStream + TextEncoder in the relay's sseAccept */
  constructor() { this.q = []; this.res = null; this.gz = false; this.dead = false; this.ending = false; }
  encode(s) { return s; }
  write(s) {
    if (this.dead) return Promise.reject(new Error("closed"));
    if (!this.res) { this.q.push(s); return OK; }
    if (this.res.writableLength < BACKLOG) this.res.write(piece(s, this.gz)); /* a phone on a very slow line misses old ticks instead of piling them up in memory */
    return OK;
  }
  close() { this.ending = true; if (this.res && !this.dead) { this.dead = true; this.res.end(); } return OK; }
  response(init) { const r = new Response(null, init); r.sse = this; return r; }
  bind(res, status, h, gz) { /* server.mjs hands over the real connection */
    h["x-accel-buffering"] = "no"; delete h["content-length"];
    if (gz) { h["content-encoding"] = "gzip"; h["vary"] = h["vary"] ? h["vary"] + ", Accept-Encoding" : "Accept-Encoding"; }
    res.on("close", () => { this.dead = true; }); res.on("error", () => { this.dead = true; });
    res.writeHead(status, h); if (gz) res.write(GZ_HEAD);
    this.res = res; this.gz = gz; const q = this.q; this.q = []; q.forEach((s) => res.write(piece(s, gz))); if (this.ending) this.close();
  }
}
