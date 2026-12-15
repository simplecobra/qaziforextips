/* Minimal stand-ins for the Cloudflare runtime pieces the relay uses, so the same relay code runs on a plain Node.js server. */
import tls from "node:tls";
import net from "node:net";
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
