// QFT Academy "pam-auth" Edge Function (JWT check off; it checks callers itself).
// action=signup : a PAM student makes a login with broker account number + own password (no email needed).
//                 The login is <account>@pam.qaziforextips.com, confirmed at once, then linked to the batch.
// action=reset  : an admin sets a new password for a student who forgot it.
// action=forgot : a PAM student typed the account number: a reset link goes to the email saved with it (never says if there was one).
// action=claim  : came back from that link (so the email is proven): set the new password of the PAM login.
// action=contact: a logged-in PAM student reads or saves the reset email (saving needs the password).
// action=email  : an admin changes a student's login email (an account number becomes <account>@pam.qaziforextips.com).
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(URL_, SRK, { auth: { persistSession: false } });
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type, apikey, x-client-info", "access-control-allow-methods": "POST, OPTIONS" };
const out = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "content-type": "application/json" } });
const mailOk = (m: string) => m.length <= 120 && /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(m) && !/@pam\.qaziforextips\.com$/.test(m);
const SITE = "https://qaziforextips.com/";
const fresh = () => createClient(URL_, SRK, { auth: { persistSession: false, autoRefreshToken: false } }); // separate client: signing in must not touch "admin"
const caller = async (req: Request) => { const r = await admin.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")); return r.error ? null : r.data.user; };
const accOk = (a: string) => /^[0-9A-Za-z-]{4,20}$/.test(a);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  let b: Record<string, string> = {};
  try { b = await req.json(); } catch (_) { return out({ error: "Bad request" }, 400); }
  const action = String(b.action || "");
  if (action === "signup") {
    const acc = String(b.account || "").replace(/\s/g, ""), pw = String(b.password || ""), name = String(b.name || "").trim();
    if (!accOk(acc)) return out({ error: "Enter your broker account number" });
    if (pw.length < 6) return out({ error: "Password should be at least 6 characters" });
    if (name.length < 3) return out({ error: "Enter your full name as on your broker account" });
    const code = String(b.code || "").trim().toUpperCase();
    const mail = String(b.contact || "").trim().toLowerCase();
    if (mail && !mailOk(mail)) return out({ error: "Type a valid email or leave it empty" });
    const bc = await admin.from("batch_codes").select("batch").eq("code", code).eq("active", true).maybeSingle();
    if (!bc.data) return out({ error: "This batch code is not valid" });
    const taken = await admin.from("pam_students").select("user_id").eq("account", acc).maybeSingle();
    if (taken.data) return out({ error: "This account number is already registered. Log in, or ask your teacher to reset the password." });
    const email = acc.toLowerCase() + "@pam.qaziforextips.com";
    const cu = await admin.auth.admin.createUser({ email, password: pw, email_confirm: true, user_metadata: { display_name: name } });
    if (cu.error) return out({ error: /already/i.test(cu.error.message) ? "This account number is already registered. Log in, or ask your teacher to reset the password." : cu.error.message });
    const uid = cu.data.user!.id, bt = (bc.data as { batch: number }).batch;
    await admin.from("profiles").upsert({ id: uid, display_name: name.slice(0, 30), is_pam: true, batch: bt }, { onConflict: "id" });
    const ins = await admin.from("pam_students").insert({ user_id: uid, broker_name: name.slice(0, 60), broker: String(b.broker || "").slice(0, 40), account: acc,
      phone: String(b.phone || "").slice(0, 20), batch: bt, via: "account", contact_email: mail });
    if (ins.error) { await admin.auth.admin.deleteUser(uid); return out({ error: ins.error.message }); }
    return out({ ok: true, email, batch: bt });
  }
  if (action === "forgot") {
    const acc = String(b.account || "").replace(/\s/g, "");
    if (!accOk(acc)) return out({ error: "Enter your broker account number" });
    const st = (await admin.from("pam_students").select("user_id, contact_email").eq("account", acc).maybeSingle()).data as { user_id: string; contact_email: string } | null;
    if (st) {
      const own = (await admin.auth.admin.getUserById(st.user_id)).data.user?.email || "";
      if (mailOk(own)) await fresh().auth.resetPasswordForEmail(own, { redirectTo: SITE + "academy-dashboard.html#reset" });
      else if (mailOk(st.contact_email)) {
        // the mail needs a login with that address; if there is none, a temporary one is made (removed in "claim")
        await admin.auth.admin.createUser({ email: st.contact_email, email_confirm: false, app_metadata: { pam_reset: true }, user_metadata: { display_name: "PAM reset" } });
        await fresh().auth.resetPasswordForEmail(st.contact_email, { redirectTo: SITE + "academy-lectures.html?reset=" + encodeURIComponent(acc) });
      }
    }
    return out({ ok: true });
  }
  if (action === "claim") {
    const u = await caller(req), acc = String(b.account || "").replace(/\s/g, ""), pw = String(b.password || "");
    if (!u || !u.email || !u.email_confirmed_at) return out({ error: "login required" }, 401);
    if (pw.length < 6) return out({ error: "Password should be at least 6 characters" });
    const st = accOk(acc) ? (await admin.from("pam_students").select("user_id, contact_email").eq("account", acc).maybeSingle()).data as { user_id: string; contact_email: string } | null : null;
    if (!st || !mailOk(st.contact_email) || st.contact_email !== u.email.toLowerCase()) return out({ error: "This email does not belong to this account number" }, 403);
    const up = await admin.auth.admin.updateUserById(st.user_id, { password: pw });
    if (up.error) return out({ error: up.error.message });
    if (u.app_metadata?.pam_reset === true && u.id !== st.user_id && Date.now() - Date.parse(u.created_at) < 7200000) await admin.auth.admin.deleteUser(u.id);
    return out({ ok: true, email: up.data.user?.email || "" });
  }
  if (action === "contact") {
    const u = await caller(req);
    if (!u || !u.email) return out({ error: "login required" }, 401);
    const st = (await admin.from("pam_students").select("contact_email").eq("user_id", u.id).maybeSingle()).data as { contact_email: string } | null;
    if (!st) return out({ error: "You are not in a batch yet" });
    if (b.contact === undefined) return out({ ok: true, contact: st.contact_email });
    const mail = String(b.contact || "").trim().toLowerCase();
    if (!mailOk(mail)) return out({ error: "Type a valid email" });
    const chk = await fresh().auth.signInWithPassword({ email: u.email, password: String(b.password || "") });
    if (chk.error) return out({ error: chk.error.message });
    const up = await admin.from("pam_students").update({ contact_email: mail }).eq("user_id", u.id);
    return up.error ? out({ error: up.error.message }) : out({ ok: true, contact: mail });
  }
  if (action === "reset" || action === "email") {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const who = await admin.auth.getUser(jwt);
    if (who.error || !who.data.user) return out({ error: "login required" }, 401);
    const isA = await admin.from("lq_admins").select("user_id").eq("user_id", who.data.user.id).maybeSingle();
    if (!isA.data) return out({ error: "admin only" }, 403);
  }
  if (action === "email") {
    const uid = String(b.user_id || ""), v = String(b.email || "").trim().toLowerCase().replace(/\s/g, "");
    const isAcc = v.indexOf("@") < 0;
    if (isAcc && !accOk(v)) return out({ error: "Type a valid email or broker account number" });
    if (!isAcc && !/^[^@]+@[^@]+\.[a-z]{2,}$/.test(v)) return out({ error: "Type a valid email" });
    const email = isAcc ? v + "@pam.qaziforextips.com" : v;
    const up = await admin.auth.admin.updateUserById(uid, { email, email_confirm: true });
    if (up.error) return out({ error: /already|exists|registered/i.test(up.error.message) ? "This email is already used by another login." : up.error.message });
    if (isAcc) await admin.from("pam_students").update({ via: "account" }).eq("user_id", uid);
    else await admin.from("pam_students").update({ via: "link" }).eq("user_id", uid).eq("via", "account");
    return out({ ok: true, email, via: isAcc ? "account" : "link" });
  }
  if (action === "reset") {
    const pw = String(b.password || "");
    if (pw.length < 6) return out({ error: "Password should be at least 6 characters" });
    const up = await admin.auth.admin.updateUserById(String(b.user_id || ""), { password: pw });
    if (up.error) return out({ error: up.error.message });
    return out({ ok: true });
  }
  return out({ error: "Unknown action" }, 400);
});
