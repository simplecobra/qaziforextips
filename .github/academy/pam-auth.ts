// QFT Academy "pam-auth" Edge Function (JWT check off; it checks callers itself).
// action=signup : a PAM student makes a login with broker account number + own password (no email needed).
//                 The login is <account>@pam.qaziforextips.com, confirmed at once, then linked to the batch.
// action=reset  : an admin sets a new password for a student who forgot it.
// action=email  : an admin changes a student's login email (an account number becomes <account>@pam.qaziforextips.com).
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(URL_, SRK, { auth: { persistSession: false } });
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, content-type, apikey, x-client-info", "access-control-allow-methods": "POST, OPTIONS" };
const out = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "content-type": "application/json" } });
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
      phone: String(b.phone || "").slice(0, 20), batch: bt, via: "account" });
    if (ins.error) { await admin.auth.admin.deleteUser(uid); return out({ error: ins.error.message }); }
    return out({ ok: true, email, batch: bt });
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
