// QFT "qft-admin" Edge Function: the owner's Admin Panel (qft-admin.html). JWT check off; it checks the caller itself.
// Every request must carry the owner's login token (lq_admins.role = 'owner'). The service role key stays on the server.
// Actions: list, get, ban, password, recover, email, profile, create, delete, log. Every change is written to qft_admin_log.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(URL_, SRK, { auth: { persistSession: false } });
const cors = { "access-control-allow-origin": "https://qaziforextips.com", "access-control-allow-headers": "authorization, content-type, apikey, x-client-info", "access-control-allow-methods": "POST, OPTIONS", "vary": "origin" };
const out = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "content-type": "application/json" } });
const PAM = "@pam.qaziforextips.com";
const accOk = (a: string) => /^[0-9A-Za-z-]{4,20}$/.test(a);
const mailOk = (e: string) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(e);
// deno-lint-ignore no-explicit-any
type U = any;

function slim(u: U) {
  const m = u.user_metadata || {}, a = u.app_metadata || {};
  return { id: u.id, email: u.email || "", name: m.display_name || m.full_name || m.name || "", phone: m.phone || u.phone || "", city: m.city || "",
    provider: (a.providers && a.providers.join(",")) || a.provider || "email", created: u.created_at, last: u.last_sign_in_at || null,
    confirmed: !!(u.email_confirmed_at || u.confirmed_at), banned: u.banned_until && new Date(u.banned_until) > new Date() ? u.banned_until : null,
    avatar: m.avatar_url || m.picture || "" };
}

async function allUsers() {
  const res: U[] = []; for (let page = 1; page < 50; page++) {
    const r = await admin.auth.admin.listUsers({ page, perPage: 1000 }); if (r.error) throw r.error;
    res.push(...r.data.users); if (r.data.users.length < 1000) break; }
  return res;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  let b: Record<string, U> = {};
  try { b = await req.json(); } catch (_) { return out({ error: "Bad request" }, 400); }
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const who = await admin.auth.getUser(jwt);
  if (who.error || !who.data.user) return out({ error: "login required" }, 401);
  const me = who.data.user;
  const own = await admin.from("lq_admins").select("user_id").eq("user_id", me.id).eq("role", "owner").maybeSingle();
  if (!own.data) return out({ error: "owner only" }, 403);
  const act = String(b.action || ""), uid = String(b.user_id || "");
  const log = async (detail: Record<string, unknown>, target = uid) => { await admin.from("qft_admin_log").insert({ actor: me.id, actor_email: me.email, action: act, target: target || null, detail }); };
  const protectedUser = async (id: string) => id === me.id || !!(await admin.from("lq_admins").select("user_id").eq("user_id", id).maybeSingle()).data;

  try {
    if (act === "list") {
      const [us, pr, ps] = await Promise.all([allUsers(), admin.from("profiles").select("id, display_name, city, is_pam"), admin.from("pam_students").select("user_id, broker_name, account, phone, batch, verified, blocked, via")]);
      const P = new Map((pr.data || []).map((x: U) => [x.id, x])), S = new Map((ps.data || []).map((x: U) => [x.user_id, x]));
      const adm = await admin.from("lq_admins").select("user_id, role"); const A = new Map((adm.data || []).map((x: U) => [x.user_id, x.role]));
      const rows = us.map((u: U) => { const s = slim(u), p: U = P.get(u.id), st: U = S.get(u.id);
        return { ...s, name: s.name || (p && p.display_name) || "", city: s.city || (p && p.city) || "", phone: s.phone || (st && st.phone) || "",
          pam: st ? { name: st.broker_name, account: st.account, batch: st.batch, verified: st.verified, blocked: st.blocked, via: st.via } : null, role: A.get(u.id) || null }; });
      rows.sort((x: U, y: U) => (y.created || "").localeCompare(x.created || ""));
      return out({ ok: true, users: rows });
    }
    if (act === "get") {
      const u = await admin.auth.admin.getUserById(uid); if (u.error) return out({ error: u.error.message });
      const [p, st, cert, lg] = await Promise.all([admin.from("profiles").select("*").eq("id", uid).maybeSingle(), admin.from("pam_students").select("*").eq("user_id", uid).maybeSingle(),
        admin.from("pam_certs").select("id").eq("user_id", uid).maybeSingle(), admin.from("qft_admin_log").select("ts, action, actor_email, detail").eq("target", uid).order("ts", { ascending: false }).limit(20)]);
      const raw = u.data.user;
      return out({ ok: true, user: slim(raw), identities: (raw.identities || []).map((i: U) => ({ provider: i.provider, email: (i.identity_data || {}).email || "", created: i.created_at, last: i.last_sign_in_at })),
        profile: p.data || null, pam: st.data || null, cert: cert.data ? cert.data.id : null, log: lg.data || [] });
    }
    if (act === "log") {
      const r = await admin.from("qft_admin_log").select("ts, action, actor_email, target, detail").order("ts", { ascending: false }).limit(300);
      return out({ ok: true, log: r.data || [] });
    }
    if (act === "create") {
      const email0 = String(b.email || "").trim().toLowerCase(), pw = String(b.password || ""), name = String(b.name || "").trim().slice(0, 40), phone = String(b.phone || "").trim().slice(0, 20);
      const email = email0.indexOf("@") < 0 ? (accOk(email0) ? email0 + PAM : "") : email0;
      if (!mailOk(email)) return out({ error: "Type a valid email or account number" });
      if (pw.length < 6) return out({ error: "Password should be at least 6 characters" });
      const cu = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { display_name: name, phone } });
      if (cu.error) return out({ error: /already/i.test(cu.error.message) ? "This email already has a login." : cu.error.message });
      if (name) await admin.from("profiles").upsert({ id: cu.data.user!.id, display_name: name.slice(0, 30) }, { onConflict: "id" });
      await log({ email, name }, cu.data.user!.id);
      return out({ ok: true, id: cu.data.user!.id, email });
    }
    if (!uid) return out({ error: "No user" }, 400);
    const cur = await admin.auth.admin.getUserById(uid); if (cur.error || !cur.data.user) return out({ error: "User not found" }, 404);
    const cu0 = cur.data.user;
    if (act === "ban") {
      if (await protectedUser(uid)) return out({ error: "Teacher/owner logins cannot be blocked here." });
      const h = Number(b.hours); const dur = !h ? "none" : h < 0 ? "876000h" : Math.min(h, 876000) + "h";
      const r = await admin.auth.admin.updateUserById(uid, { ban_duration: dur }); if (r.error) return out({ error: r.error.message });
      await log({ hours: h, email: cu0.email }); return out({ ok: true, banned: !!h });
    }
    if (act === "password") {
      const pw = String(b.password || ""); if (pw.length < 6) return out({ error: "Password should be at least 6 characters" });
      const r = await admin.auth.admin.updateUserById(uid, { password: pw }); if (r.error) return out({ error: r.error.message });
      await log({ email: cu0.email }); return out({ ok: true });
    }
    if (act === "recover") {
      if (!cu0.email || cu0.email.endsWith(PAM)) return out({ error: "This login has no real email. Use New password instead." });
      const r = await admin.auth.resetPasswordForEmail(cu0.email, { redirectTo: "https://qaziforextips.com/academy-dashboard.html#reset" });
      if (r.error) return out({ error: r.error.message }); await log({ email: cu0.email }); return out({ ok: true });
    }
    if (act === "email") {
      const v = String(b.email || "").trim().toLowerCase().replace(/\s/g, ""), isAcc = v.indexOf("@") < 0;
      if (isAcc ? !accOk(v) : !mailOk(v)) return out({ error: "Type a valid email or broker account number" });
      const email = isAcc ? v + PAM : v;
      const r = await admin.auth.admin.updateUserById(uid, { email, email_confirm: true });
      if (r.error) return out({ error: /already|exists|registered/i.test(r.error.message) ? "This email is already used by another login." : r.error.message });
      if (isAcc) await admin.from("pam_students").update({ via: "account" }).eq("user_id", uid);
      else await admin.from("pam_students").update({ via: "link" }).eq("user_id", uid).eq("via", "account");
      await log({ from: cu0.email, to: email }); return out({ ok: true, email });
    }
    if (act === "profile") {
      const name = b.name == null ? null : String(b.name).trim().slice(0, 40), phone = b.phone == null ? null : String(b.phone).trim().slice(0, 20), city = b.city == null ? null : String(b.city).trim().slice(0, 30);
      const md = { ...(cu0.user_metadata || {}) }; if (name !== null) md.display_name = name; if (phone !== null) md.phone = phone; if (city !== null) md.city = city;
      const r = await admin.auth.admin.updateUserById(uid, { user_metadata: md }); if (r.error) return out({ error: r.error.message });
      const pu: Record<string, string> = {}; if (name) pu.display_name = name.slice(0, 30); if (city !== null) pu.city = city;
      if (Object.keys(pu).length) await admin.from("profiles").update(pu).eq("id", uid);
      if (phone !== null) await admin.from("pam_students").update({ phone }).eq("user_id", uid);
      await log({ name, phone, city }); return out({ ok: true });
    }
    if (act === "delete") {
      if (await protectedUser(uid)) return out({ error: "Teacher/owner logins cannot be deleted here." });
      if (String(b.confirm || "").trim().toLowerCase() !== String(cu0.email || "").toLowerCase()) return out({ error: "Confirmation did not match the email. Nothing deleted." });
      await log({ email: cu0.email, name: (cu0.user_metadata || {}).display_name || "" });
      const r = await admin.auth.admin.deleteUser(uid); if (r.error) return out({ error: r.error.message });
      return out({ ok: true });
    }
    return out({ error: "Unknown action" }, 400);
  } catch (e) { return out({ error: String((e as Error).message || e) }, 500); }
});
