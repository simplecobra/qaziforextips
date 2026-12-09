// QFT Academy "pam-auth" Edge Function (JWT check off; it checks callers itself).
// action=signup : a PAM student makes a login with broker account number + own password (no email needed).
//                 The login is <account>@pam.qaziforextips.com, confirmed at once, then linked to the batch.
// action=reset  : an admin sets a new password for a student who forgot it.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const URL_ = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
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
    // link as the new user (so pam_link runs with auth.uid() = new user)
    const user = createClient(URL_, ANON, { auth: { persistSession: false } });
    const si = await user.auth.signInWithPassword({ email, password: pw });
    if (si.error) return out({ error: si.error.message });
    const ln = await user.rpc("pam_link", { p_code: code, p_account: acc, p_name: name, p_broker: String(b.broker || ""), p_phone: String(b.phone || "") });
    if (ln.error) { await admin.auth.admin.deleteUser(cu.data.user!.id); return out({ error: ln.error.message }); }
    await admin.from("pam_students").update({ via: "account" }).eq("user_id", cu.data.user!.id);
    return out({ ok: true, email, batch: (ln.data as Record<string, number>).batch });
  }
  if (action === "reset") {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const caller = createClient(URL_, ANON, { global: { headers: { Authorization: "Bearer " + jwt } }, auth: { persistSession: false } });
    const isA = await caller.rpc("lq_is_admin");
    if (isA.error || isA.data !== true) return out({ error: "admin only" }, 403);
    const pw = String(b.password || "");
    if (pw.length < 6) return out({ error: "Password should be at least 6 characters" });
    const up = await admin.auth.admin.updateUserById(String(b.user_id || ""), { password: pw });
    if (up.error) return out({ error: up.error.message });
    return out({ ok: true });
  }
  return out({ error: "Unknown action" }, 400);
});
