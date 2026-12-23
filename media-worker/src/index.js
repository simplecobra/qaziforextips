/* QFT community pictures: GET /<uid>/<ms>.webp (public, edge cached), PUT /<uid>/<ms>.webp (own folder only), DELETE /<uid>/<ms>.webp (own, or a community moderator).
   The caller sends their Supabase login token; Supabase itself says who they are. */
const ORIGINS = ["https://qaziforextips.com", "https://www.qaziforextips.com"];
const MAX = 400000, PER_DAY = 25;
const PATH = /^\/([0-9a-f-]{36})\/([0-9]{13})\.webp$/;

function reply(req, status, obj) {
  const o = req.headers.get("Origin") || "", h = { "Content-Type": "application/json", "Vary": "Origin", "Cache-Control": "no-store" };
  if (ORIGINS.includes(o)) { h["Access-Control-Allow-Origin"] = o; h["Access-Control-Allow-Methods"] = "PUT, DELETE, OPTIONS"; h["Access-Control-Allow-Headers"] = "Authorization, Content-Type"; h["Access-Control-Max-Age"] = "86400"; }
  return new Response(status === 204 ? null : JSON.stringify(obj || {}), { status, headers: h });
}
async function sb(env, path, auth, body) {
  const r = await fetch(env.SB_URL + path, { method: body ? "POST" : "GET", headers: { apikey: env.SB_KEY, Authorization: auth, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return r.ok ? r.json() : null;
}
export default {
  async fetch(req, env, ctx) {
    try {
      if (req.method === "OPTIONS") return reply(req, 204);
      const m = new URL(req.url).pathname.match(PATH);
      if (!m) return reply(req, 404, { error: "not found" });
      if (req.method === "GET" || req.method === "HEAD") { /* browsers keep a picture for a year, the edge for a day */
        const ck = new Request(new URL(req.url).origin + m[0]), hit = await caches.default.match(ck);
        if (hit) return req.method === "HEAD" ? new Response(null, hit) : hit;
        const o = await env.PICS.get(m[0].slice(1));
        if (!o) return reply(req, 404, { error: "not found" });
        const h = { "Content-Type": "image/webp", "ETag": o.httpEtag, "X-Content-Type-Options": "nosniff", "Content-Length": String(o.size) };
        const res = new Response(o.body, { headers: { ...h, "Cache-Control": "public, max-age=31536000, s-maxage=86400, immutable" } });
        if (req.method === "HEAD") return new Response(null, res);
        ctx.waitUntil(caches.default.put(ck, res.clone())); return res;
      }
      if (req.method !== "PUT" && req.method !== "DELETE") return reply(req, 404, { error: "not found" });
      const auth = req.headers.get("Authorization") || "";
      if (!/^Bearer .{20,}/.test(auth)) return reply(req, 401, { error: "login required" });
      const u = await sb(env, "/auth/v1/user", auth);
      if (!u || !u.id) return reply(req, 401, { error: "login required" });
      const key = m[1] + "/" + m[2] + ".webp";

      if (req.method === "DELETE") {
        if (u.id !== m[1]) { const role = await sb(env, "/rest/v1/rpc/cm_role", auth, {}); if (!role) return reply(req, 403, { error: "not allowed" }); }
        await env.PICS.delete(key); ctx.waitUntil(caches.default.delete(new Request(new URL(req.url).origin + m[0])));
        return reply(req, 200, { ok: true });
      }

      if (u.id !== m[1]) return reply(req, 403, { error: "not allowed" });
      const now = Date.now();
      if (Math.abs(now - +m[2]) > 86400000) return reply(req, 400, { error: "bad name" });
      if (+(req.headers.get("Content-Length") || 0) > MAX) return reply(req, 413, { error: "too big" });
      const day = await env.PICS.list({ prefix: u.id + "/", startAfter: u.id + "/" + (now - 86400000), limit: PER_DAY });
      if (day.objects.length >= PER_DAY) return reply(req, 429, { error: "daily limit" });
      const buf = await req.arrayBuffer(), b = new Uint8Array(buf);
      if (b.length > MAX) return reply(req, 413, { error: "too big" });
      const tag = (i) => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]);
      if (b.length < 16 || tag(0) !== "RIFF" || tag(8) !== "WEBP") return reply(req, 415, { error: "webp only" });
      const put = await env.PICS.put(key, buf, { onlyIf: { etagDoesNotMatch: "*" }, httpMetadata: { contentType: "image/webp", cacheControl: "public, max-age=31536000, immutable" } });
      if (!put) return reply(req, 409, { error: "exists" });
      return reply(req, 200, { ok: true, path: key });
    } catch (e) { return reply(req, 500, { error: "server" }); }
  }
};
