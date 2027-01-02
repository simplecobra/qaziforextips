/* QFT Academy: PAM lecture quizzes (student side). Needs academy-core.js (window.QA). Dec 2026 */
(function () {
  var sb = QA.sb, T = QA.t, esc = QA.esc, $ = function (id) { return document.getElementById(id); };
  var TEACHER_WA = "923236700010", RESULT_WA = "923332073201", ACC_DOMAIN = "@pam.qaziforextips.com", FN = "https://ndnusskcokveqemgtlml.supabase.co/functions/v1/pam-auth";
  var root = $("lqApp"), OV = null, QZ = null, cur = 0, busy = false;

  function fmtWhen(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    return d.toLocaleDateString(QA.lang() === "ur" ? "ur-PK" : "en-GB", { day: "numeric", month: "short" }) + "، " +
      d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  function mmss(s) { s = Math.max(0, s | 0); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function n1(x) { x = Number(x) || 0; return Math.round(x * 10) / 10; }
  function msgBox(el, t, ok) { el.hidden = false; el.className = "ac-msg " + (ok ? "ok" : "no"); el.textContent = t; }
  function err(e) {
    var m = (e && (e.message || e.error)) || String(e || "");
    if (/not open yet/i.test(m)) return T("This quiz is not open yet.", "یہ کوئز ابھی نہیں کھلا۔");
    if (/closed/i.test(m)) return T("This quiz is closed (48 hours are over).", "یہ کوئز بند ہو چکا ہے (48 گھنٹے پورے ہو گئے)۔");
    if (/already submitted/i.test(m)) return T("You have already submitted this quiz.", "آپ یہ کوئز پہلے ہی جمع کروا چکے ہیں۔");
    if (/already registered/i.test(m)) return T("This account number is already registered. Log in, or ask your teacher to reset your password.", "یہ اکاؤنٹ نمبر پہلے سے رجسٹرڈ ہے۔ لاگ ان کریں، یا پاس ورڈ ری سیٹ کے لیے ٹیچر سے رابطہ کریں۔");
    if (/broker account number/i.test(m)) return T("Enter your broker account number.", "اپنا بروکر اکاؤنٹ نمبر لکھیں۔");
    if (/as on your broker/i.test(m)) return T("Enter your full name exactly as on your broker account.", "اپنا پورا نام بالکل ویسا لکھیں جیسا بروکر اکاؤنٹ پر ہے۔");
    if (/valid email or leave/i.test(m)) return T("Type a valid email, or leave it empty.", "ای میل درست لکھیں، یا یہ خانہ خالی چھوڑ دیں۔");
    if (/type a valid email/i.test(m)) return T("Type a valid email, like name@gmail.com.", "درست ای میل لکھیں، مثلاً name@gmail.com۔");
    if (/does not belong to this account/i.test(m)) return T("This email is not saved with this account number. Please message your teacher.", "یہ ای میل اس اکاؤنٹ نمبر کے ساتھ محفوظ نہیں ہے۔ ٹیچر سے رابطہ کریں۔");
    if (/at least 6/i.test(m)) return T("Password should be at least 6 characters.", "پاس ورڈ کم از کم 6 حروف کا ہو۔");
    if (/paused/i.test(m)) return T("Your access is paused. Please contact your teacher.", "آپ کی رسائی روکی گئی ہے، ٹیچر سے رابطہ کریں۔");
    if (/invalid login/i.test(m)) return T("Account number or password is wrong. If you use the portal with Google, use the Google link below.", "اکاؤنٹ نمبر یا پاس ورڈ غلط ہے۔ اگر پورٹل گوگل سے استعمال کرتے ہیں تو نیچے گوگل والا لنک استعمال کریں۔");
    return QA.err({ message: m }); /* edge-function errors come as {error: "..."}; pass the text, not the object */
  }

  /* ---------- shared form pieces ---------- */
  var LIC = {
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 7 9 6 9-6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    bank: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z"/>', phone: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', check: '<path d="M20 6 9 17l-5-5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', video: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>'
  };
  function lic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + LIC[n] + "</svg>"; }
  function fld(id, icon, label, o) {
    o = o || {};
    return '<div class="lq-f"><label for="' + id + '">' + label + '</label><div class="lq-in">' + lic(icon) +
      '<input id="' + id + '" type="' + (o.type || "text") + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + (o.max ? ' maxlength="' + o.max + '"' : "") + (o.min ? ' minlength="' + o.min + '"' : "") +
      (o.mode ? ' inputmode="' + o.mode + '"' : "") + (o.ac ? ' autocomplete="' + o.ac + '"' : "") + (o.ltr ? ' dir="ltr"' : "") + (o.req ? " required" : "") + ">" +
      (o.type === "password" ? '<button type="button" class="lq-eye" aria-label="' + T("Show password", "پاس ورڈ دکھائیں") + '">' + lic("eye") + "</button>" : "") + "</div>" +
      (o.hint ? '<small class="lq-hintx">' + o.hint + "</small>" : "") + "</div>";
  }
  function wireEyes() { root.querySelectorAll(".lq-eye").forEach(function (b) { b.onclick = function () { var i = b.parentNode.querySelector("input"); i.type = i.type === "password" ? "text" : "password"; }; }); }
  function brokerFld(id) { return fld(id, "bank", T("Broker name", "بروکر کا نام (Broker Name)"), { ph: "e.g. FP Markets", max: 40, ltr: true, hint: T("e.g. FP Markets, IC Markets, XM, Exness", "مثال: FP Markets، IC Markets، XM، Exness") }); }
  function side() {
    return '<aside class="lq-side"><img src="/logo-128.webp" alt="Qazi Forex Tips" width="64" height="64"><p class="lq-kick">Price Action Mastery</p><h2>' + T("Lecture quizzes", "لیکچر کوئز") + "</h2><ul>" +
      "<li>" + lic("video") + T("A short quiz after every lecture", "ہر لیکچر کے بعد چھوٹا سا کوئز") + "</li>" +
      "<li>" + lic("check") + T("Wrong answer? We show where it is in the video", "غلط جواب؟ ہم بتاتے ہیں ویڈیو میں کہاں ہے") + "</li>" +
      "<li>" + lic("clock") + T("No time limit, open for 48 hours", "کوئی ٹائم لمٹ نہیں، 48 گھنٹے کھلا") + "</li>" +
      "<li>" + lic("key") + T("Pass the Final Exam, get your certificate", "فائنل امتحان پاس کریں، سرٹیفکیٹ حاصل کریں") + "</li></ul></aside>";
  }

  /* ---------- not logged in: account-number login / sign up ---------- */
  function authView() {
    root.innerHTML =
      '<div class="lq-login">' + side() + '<div class="lq-box">' +
      '<div class="lq-seg" role="tablist"><button type="button" role="tab" aria-selected="true" data-t="in">' + T("Log in", "لاگ ان") + '</button><button type="button" role="tab" aria-selected="false" data-t="up">' + T("New student", "نیا سٹوڈنٹ") + "</button></div>" +
      '<form id="lqIn"><h3>' + T("Welcome back", "خوش آمدید") + '</h3><p class="lq-sub">' + T("Log in with your broker account number and your portal password.", "اپنے بروکر اکاؤنٹ نمبر اور پورٹل والے پاس ورڈ سے لاگ ان کریں۔") + "</p>" +
      fld("lqAcc", "card", T("Broker account number", "بروکر اکاؤنٹ نمبر"), { ph: "e.g. 86152815", ac: "username", ltr: true, req: true, hint: T("Already use the portal with email? Type your email here.", "اگر پورٹل ای میل سے استعمال کرتے ہیں تو یہاں ای میل لکھیں۔") }) +
      fld("lqPw", "lock", T("Password", "پاس ورڈ"), { type: "password", ac: "current-password", req: true }) +
      '<button class="lq-go" type="submit">' + T("Log in", "لاگ ان") + "</button>" +
      '<p class="lq-small"><button class="link" type="button" id="lqFg">' + T("Forgot your password?", "پاس ورڈ بھول گئے؟") + "</button></p></form>" +
      '<form id="lqRs" hidden><h3>' + T("Reset your password", "پاس ورڈ ری سیٹ کریں") + '</h3><p class="lq-sub">' + T("Type your account number. We send a link to the email you saved with it.", "اپنا اکاؤنٹ نمبر لکھیں۔ جو ای میل آپ نے ساتھ محفوظ کی تھی، اس پر لنک آئے گا۔") + "</p>" +
      fld("rAcc", "card", T("Broker account number", "بروکر اکاؤنٹ نمبر"), { ph: "e.g. 86152815", max: 60, ltr: true, req: true }) +
      '<button class="lq-go" type="submit">' + T("Send reset link", "ری سیٹ لنک بھیجیں") + '</button><p class="lq-small"><button class="link" type="button" id="rBack">' + T("Back to log in", "واپس لاگ ان پر") + "</button></p></form>" +
      '<form id="lqUp" hidden><h3>' + T("Make your login", "اپنا لاگ ان بنائیں") + '</h3><p class="lq-sub">' + T("Only once. Use the batch code from your batch WhatsApp group.", "صرف ایک بار۔ بیچ کے واٹس ایپ گروپ والا بیچ کوڈ استعمال کریں۔") + "</p>" +
      '<ol class="lq-steps"><li>' + T("Get the batch code from your batch WhatsApp group (e.g. PAM67-XXXX).", "بیچ کوڈ اپنے بیچ کے واٹس ایپ گروپ سے لیں (مثلاً PAM67-XXXX)۔") + "</li><li>" +
      T("Fill the form: full name exactly as on your broker account, account number, broker, WhatsApp, batch code and a new password.", "فارم بھریں: پورا نام بالکل بروکر اکاؤنٹ والا، اکاؤنٹ نمبر، بروکر، واٹس ایپ، بیچ کوڈ اور نیا پاس ورڈ۔") + "</li><li>" +
      T("Your teacher verifies you; then your lecture quizzes open.", "ٹیچر ویریفائی کریں گے، پھر لیکچر کوئز کھل جائیں گے۔") + "</li></ol>" +
      fld("uName", "user", T("Full name exactly as on your broker account", "پورا نام، بالکل ویسا جیسا بروکر اکاؤنٹ پر ہے"), { ph: "e.g. Muhammad Ali", max: 60, req: true }) +
      '<div class="lq-2">' + fld("uAcc", "card", T("Broker account number", "بروکر اکاؤنٹ نمبر"), { ph: "e.g. 86152815", max: 20, mode: "numeric", ltr: true, req: true }) + brokerFld("uBroker") + "</div>" +
      '<div class="lq-2">' + fld("uPhone", "phone", T("WhatsApp number", "واٹس ایپ نمبر"), { ph: "03xx xxxxxxx", max: 20, mode: "tel", ltr: true }) + fld("uCode", "key", T("Batch code", "بیچ کوڈ"), { ph: "PAM66-XXXX", max: 20, ltr: true, req: true }) + "</div>" +
      fld("uMail", "mail", T("Email (optional)", "ای میل (اختیاری)"), { ph: "name@gmail.com", max: 120, mode: "email", ac: "email", ltr: true, hint: T("Only to reset your password yourself. You still log in with your account number.", "صرف اس لیے کہ پاس ورڈ بھول جائیں تو خود ری سیٹ کر سکیں۔ لاگ ان اکاؤنٹ نمبر سے ہی ہو گا۔") }) +
      fld("uPw", "lock", T("Make a password (6+ characters)", "پاس ورڈ بنائیں (کم از کم 6 حروف)"), { type: "password", min: 6, ac: "new-password", req: true }) +
      '<p class="lq-note">⚠️ ' + T("Never type your MT4/MT5 or broker password here. Make a new password only for this portal.", "یہاں اپنا MT4/MT5 یا بروکر کا پاس ورڈ کبھی نہ لکھیں۔ صرف اس پورٹل کے لیے نیا پاس ورڈ بنائیں۔") + "</p>" +
      '<button class="lq-go" type="submit">' + T("Make my login", "میرا لاگ ان بنائیں") + "</button></form>" +
      '<div id="lqMsg" class="ac-msg" hidden aria-live="polite"></div>' +
      '<p class="lq-small lq-alt">' + T('Use the Student Portal with Google? <a href="academy.html?next=/academy-lectures.html">Log in there</a>, then come back and join your batch.', 'سٹوڈنٹ پورٹل گوگل سے استعمال کرتے ہیں؟ <a href="academy.html?next=/academy-lectures.html">وہاں لاگ ان کریں</a>، پھر واپس آ کر اپنا بیچ جوائن کریں۔') + "</p></div></div>";
    wireEyes();
    var tabs = root.querySelectorAll(".lq-seg button");
    tabs.forEach(function (b) { b.onclick = function () { tabs.forEach(function (x) { x.setAttribute("aria-selected", x === b); }); $("lqIn").hidden = b.dataset.t !== "in"; $("lqUp").hidden = b.dataset.t !== "up"; $("lqRs").hidden = true; $("lqMsg").hidden = true; }; });
    try { if (new URLSearchParams(location.search).get("tab") === "new") root.querySelector('.lq-seg button[data-t="up"]').click(); } catch (e) {}
    if (QA.linkErr) msgBox($("lqMsg"), QA.linkErrText());
    $("lqFg").onclick = function () { $("lqIn").hidden = true; $("lqRs").hidden = false; $("lqMsg").hidden = true; $("rAcc").value = $("lqAcc").value.trim(); $("rAcc").focus(); };
    $("rBack").onclick = function () { $("lqRs").hidden = true; $("lqIn").hidden = false; $("lqMsg").hidden = true; };
    $("lqRs").onsubmit = function (e) {
      e.preventDefault(); var v = $("rAcc").value.replace(/\s/g, ""), bt = this.querySelector(".lq-go"); bt.disabled = true;
      var fail = function (x) { bt.disabled = false; msgBox($("lqMsg"), err(x)); }, sent = function () { setTimeout(function () { bt.disabled = false; }, 60000); msgBox($("lqMsg"), QA.pamSent(), true); };
      if (!QA.isPam(v)) return QA.sendReset(v).then(function (r) { if (r.error) return fail(r.error); sent(); }, fail); /* portal login made with a real email */
      QA.pamFn({ action: "forgot", account: v.split("@")[0] }).then(function (d) { if (d.error) return fail(d); sent(); }, fail);
    };
    $("lqIn").onsubmit = function (e) {
      e.preventDefault(); var v = $("lqAcc").value.trim(), em = v.indexOf("@") > 0 ? v : v.replace(/\s/g, "").toLowerCase() + ACC_DOMAIN, bt = this.querySelector(".lq-go"); bt.disabled = true;
      sb.auth.signInWithPassword({ email: em, password: $("lqPw").value }).then(function (r) { bt.disabled = false; if (r.error) return msgBox($("lqMsg"), err(r.error)); load(); });
    };
    $("lqUp").onsubmit = function (e) {
      e.preventDefault(); var f = this, bt = f.querySelector(".lq-go"); bt.disabled = true;
      var body = { action: "signup", name: $("uName").value.trim(), account: $("uAcc").value.trim(), broker: $("uBroker").value.trim(), phone: $("uPhone").value.trim(), code: ncode($("uCode").value), password: $("uPw").value, contact: $("uMail").value.trim() };
      fetch(FN, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.error) { bt.disabled = false; return msgBox($("lqMsg"), err(d)); }
        return sb.auth.signInWithPassword({ email: d.email, password: body.password }).then(function (r) { bt.disabled = false; if (r.error) return msgBox($("lqMsg"), err(r.error)); load(); });
      }).catch(function (x) { bt.disabled = false; msgBox($("lqMsg"), err(x)); });
    };
  }

  /* batch code as typed on any phone keyboard -> PAM66-6C12 (Urdu/Arabic digits, odd dashes, spaces, missing dash, small letters) */
  function ncode(v) { v = String(v || "").normalize ? String(v || "").normalize("NFKC") : String(v || "");
    v = v.replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); }).replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D_]/g, "-").replace(/[^0-9A-Za-z-]/g, "").toUpperCase();
    var m = v.match(/^PAM(\d{2,3})-?([0-9A-F]{4})$/); return m ? "PAM" + m[1] + "-" + m[2] : v; }

  /* ---------- back from the reset email: a new password for the account number ---------- */
  function resetAcc() { try { var a = new URLSearchParams(location.search).get("reset") || ""; return /^[0-9A-Za-z-]{4,20}$/.test(a) ? a : ""; } catch (e) { return ""; } }
  function dropQ() { try { history.replaceState(history.state, "", location.pathname); } catch (e) {} }
  function resetView(acc, ses) {
    root.innerHTML = '<div class="lq-login">' + side() + '<div class="lq-box"><form id="lqNew"><h3>' + T("Set a new password", "نیا پاس ورڈ بنائیں") + '</h3><p class="lq-sub">' + T("Account number: ", "اکاؤنٹ نمبر: ") + '<b dir="ltr">' + esc(acc) + "</b></p>" +
      fld("nPw", "lock", T("New password (6+ characters)", "نیا پاس ورڈ (کم از کم 6 حروف)"), { type: "password", min: 6, ac: "new-password", req: true }) +
      fld("nPw2", "lock", T("Type the new password again", "نیا پاس ورڈ دوبارہ لکھیں"), { type: "password", min: 6, ac: "new-password", req: true }) +
      '<button class="lq-go" type="submit">' + T("Save new password", "نیا پاس ورڈ محفوظ کریں") + '</button><p class="lq-small"><button class="link" type="button" id="nBack">' + T("Cancel", "رہنے دیں") + '</button></p></form><div id="lqMsg" class="ac-msg" hidden aria-live="polite"></div></div></div>';
    wireEyes();
    var leave = function () { QA.recovDone(); dropQ(); return sb.auth.signOut({ scope: "local" }); };
    $("nBack").onclick = function () { leave().then(load, load); };
    $("lqNew").onsubmit = function (e) {
      e.preventDefault(); var p = $("nPw").value, bt = this.querySelector(".lq-go"); if (p !== $("nPw2").value) return msgBox($("lqMsg"), T("The two new passwords do not match.", "دونوں نئے پاس ورڈ ایک جیسے نہیں ہیں۔")); bt.disabled = true;
      QA.pamFn({ action: "claim", account: acc, password: p }, ses.access_token).then(function (d) {
        if (d.error) { bt.disabled = false; return msgBox($("lqMsg"), err(d)); }
        var go = function () { return sb.auth.signInWithPassword({ email: d.email, password: p }).then(load); }; return leave().then(go, go);
      }).catch(function (x) { bt.disabled = false; msgBox($("lqMsg"), err(x)); });
    };
  }

  /* ---------- email for password reset: asked once from students who log in with an account number ---------- */
  function mailCard() {
    var ask = false; try { ask = new URLSearchParams(location.search).get("email") === "1"; } catch (e) {}
    try { if (!ask && Date.now() - (+localStorage.getItem("lq-mailx") || 0) < 1209600000) return; } catch (e) {}
    sb.auth.getSession().then(function (s) { s = s.data && s.data.session; if (!s || !QA.isPam(s.user.email)) return;
      return QA.pamFn({ action: "contact" }, s.access_token).then(function (d) { if (d.error || (d.contact && !ask) || $("lqMail")) return;
        var el = document.createElement("form"); el.id = "lqMail"; el.className = "ac-card"; el.innerHTML = '<h3 style="margin:0 0 4px">' + T("Email for password reset", "پاس ورڈ ری سیٹ کے لیے ای میل") + '</h3><p class="lq-sub">' +
          T("Save your email once. If you forget your password, you can reset it yourself. You still log in with your account number.", "ایک بار اپنی ای میل محفوظ کر دیں۔ پاس ورڈ بھول گئے تو خود ری سیٹ کر سکیں گے۔ لاگ ان اکاؤنٹ نمبر سے ہی ہو گا۔") + '</p><div class="lq-2">' +
          fld("mMail", "mail", T("Email", "ای میل"), { ph: "name@gmail.com", max: 120, mode: "email", ac: "email", ltr: true, req: true }) + fld("mPw", "lock", T("Portal password", "پورٹل والا پاس ورڈ"), { type: "password", ac: "current-password", req: true }) + "</div>" +
          '<button class="lq-go" type="submit">' + T("Save email", "ای میل محفوظ کریں") + '</button> <button class="link" type="button" id="mX">' + T("Not now", "ابھی نہیں") + '</button><div id="mMsg" class="ac-msg" hidden aria-live="polite"></div>';
        var h = root.querySelector(".lq-hero"); if (h && h.parentNode) h.parentNode.insertBefore(el, h.nextSibling); else root.insertBefore(el, root.firstChild); wireEyes(); $("mMail").value = d.contact || ""; if (ask) { dropQ(); el.scrollIntoView({ block: "center" }); }
        $("mX").onclick = function () { try { localStorage.setItem("lq-mailx", Date.now()); } catch (e) {} el.remove(); };
        el.onsubmit = function (e) { e.preventDefault(); var bt = el.querySelector(".lq-go"); bt.disabled = true;
          QA.pamFn({ action: "contact", contact: $("mMail").value.trim(), password: $("mPw").value }, s.access_token).then(function (r) { bt.disabled = false; if (r.error) return msgBox($("mMsg"), /invalid login/i.test(r.error) ? T("The password is wrong.", "پاس ورڈ غلط ہے۔") : err(r));
            el.innerHTML = '<div class="ac-msg ok">' + T("Saved: ", "محفوظ ہو گئی: ") + '<bdi dir="ltr">' + esc(r.contact) + "</bdi></div>"; }).catch(function (x) { bt.disabled = false; msgBox($("mMsg"), err(x)); }); }; }); }).catch(function () {});
  }

  /* ---------- logged in but not in a batch: join form ---------- */
  function joinView() {
    root.innerHTML = '<div class="lq-login">' + side() + '<div class="lq-box"><form id="lqJoin"><h3>' + T("Join your PAM batch", "اپنا پی اے ایم بیچ جوائن کریں") + '</h3><p class="lq-sub">' +
      T("Write your name exactly as on your broker account (not your Google name). Your teacher matches it with the broker.", "نام بالکل وہی لکھیں جو بروکر اکاؤنٹ پر ہے (گوگل والا نام نہیں)۔ ٹیچر اسے بروکر سے ملاتے ہیں۔") + "</p>" +
      fld("jName", "user", T("Full name as on your broker account", "پورا نام جیسا بروکر اکاؤنٹ پر ہے"), { ph: "e.g. Muhammad Ali", max: 60, req: true }) +
      '<div class="lq-2">' + fld("jAcc", "card", T("Broker account number", "بروکر اکاؤنٹ نمبر"), { ph: "e.g. 86152815", max: 20, ltr: true, req: true }) + brokerFld("jBroker") + "</div>" +
      '<div class="lq-2">' + fld("jPhone", "phone", T("WhatsApp number", "واٹس ایپ نمبر"), { ph: "03xx xxxxxxx", max: 20, mode: "tel", ltr: true }) + fld("jCode", "key", T("Batch code", "بیچ کوڈ"), { ph: "PAM66-XXXX", max: 20, ltr: true, req: true }) + "</div>" +
      '<button class="lq-go" type="submit">' + T("Join batch", "بیچ جوائن کریں") + '</button></form><div id="lqMsg" class="ac-msg" hidden></div>' +
      '<p class="lq-small lq-alt"><button class="link" type="button" id="lqOut">' + T("Log out", "لاگ آؤٹ") + "</button></p></div></div>";
    $("lqOut").onclick = function () { sb.auth.signOut({ scope: "local" }).then(load); };
    $("lqJoin").onsubmit = function (e) {
      e.preventDefault();
      sb.rpc("pam_link", { p_code: ncode($("jCode").value), p_account: $("jAcc").value, p_name: $("jName").value, p_broker: $("jBroker").value, p_phone: $("jPhone").value })
        .then(function (r) { if (r.error) return msgBox($("lqMsg"), err(r.error)); load(); });
    };
  }

  /* ---------- student dashboard ---------- */
  var RV = [], TICK = null;
  var SI = {
    check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    play: '<path d="m7 4 13 8-13 8z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', dot: '<circle cx="12" cy="12" r="3"/>', award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5 17 22l-5-3-5 3 1.5-8.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>', out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', yt: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    wa: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c.5 2 2 3.6 4.2 4.4l1-1.1 2 .9-.4 1.6c-3.5.3-7-3.2-6.8-6.8l1.6-.4.9 2z"/>', redo: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'
  };
  function si(n, c) { return '<svg class="lq-ic' + (c ? " " + c : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SI[n] + "</svg>"; }
  function lname(l) { return l.stage === "final" ? T("Final Exam", "فائنل امتحان") : ({ basic: T("Lecture ", "لیکچر "), advance: T("Advance ", "ایڈوانس "), strategy: T("Strategy ", "سٹریٹیجی ") }[l.stage] || "") + l.ord; }
  function ltitle(l) { return QA.lang() === "ur" && l.title_ur ? l.title_ur : l.title_en; }
  function status(l) {
    if (l.total === 0) return "noquiz";   // lecture only, no quiz
    if (l.ovr) return l.ovr;
    var passed = l.score != null && l.total && l.score * 100 >= OV.pass * l.total;
    if (l.submitted_at && l.state !== "open") return passed ? "pass" : "fail";   // e.g. Basic credited for B66
    if (l.state === "open") return l.submitted_at ? (passed ? "pass" : "fail") : l.started ? "doing" : "open";
    if (l.state === "closed") return l.started ? (passed ? "pass" : "fail") : "missed";
    return l.state === "upcoming" ? "soon" : "unset";
  }
  function left(iso) {
    var ms = new Date(iso) - new Date(); if (ms <= 0) return T("closed", "بند");
    var h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    return h >= 24 ? Math.floor(h / 24) + T("d ", " دن ") + (h % 24) + T("h", " گھنٹے") : h + T("h ", " گھنٹے ") + m + T("m", " منٹ");
  }
  function ring(pct, size, label, sub) {
    var r = 42, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<div class="lq-ring" style="width:' + size + "px;height:" + size + 'px"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="' + r + '" class="tr"/><circle cx="50" cy="50" r="' + r + '" class="fg" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/></svg><div><b>' + label + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</div></div>";
  }
  function node(l) {
    var st = status(l), rv = RV.filter(function (x) { return x.code === l.code; })[0];
    var icon = { pass: "check", fail: "x", missed: "x", open: "play", doing: "play", soon: "lock", unset: "lock", noquiz: "book" }[st];
    var lab = { pass: T("Passed", "پاس"), fail: T("Failed", "فیل"), missed: T("Missed", "مس"), open: T("Open now", "ابھی کھلا ہے"), doing: T("In progress", "جاری ہے"), soon: T("Upcoming", "آنے والا"), unset: T("Not scheduled", "تاریخ طے نہیں"), noquiz: T("No quiz", "کوئز نہیں") }[st];
    var meta = "";
    if (st === "pass" || st === "fail") meta = '<span class="lq-sc">' + n1(l.score) + "<small>/" + l.total + "</small></span>" + (rv ? '<span class="lq-ft">' + si("bolt") + Math.round(100 * rv.first_try / rv.total) + "% " + T("first try", "پہلی کوشش") + "</span>" : "");
    else if (st === "open" || st === "doing") meta = '<span class="lq-cd" data-close="' + esc(l.closes_at) + '">' + si("clock") + left(l.closes_at) + "</span>";
    else if (st === "soon") meta = '<span class="lq-when">' + si("cal") + fmtWhen(l.opens_at) + "</span>";
    else if (st === "missed") meta = '<span class="lq-when">' + T("Counts as fail", "فیل گنا جائے گا") + "</span>";
    else if (st === "noquiz") meta = '<span class="lq-when">' + T("Lecture only · no quiz for this lecture", "صرف لیکچر · اس لیکچر کا کوئز نہیں ہے") + "</span>";
    var click = st === "open" || st === "doing" || ((st === "pass" || st === "fail") && l.started);
    var bar = (st === "pass" || st === "fail") && l.total ? '<span class="lq-mbar"><i style="width:' + Math.round(100 * l.score / l.total) + '%"></i></span>' : "";
    return '<button type="button" class="lq-node ' + st + '"' + (click ? ' data-code="' + esc(l.code) + '"' : " disabled") + '><span class="lq-dot">' + si(icon) + '</span><span class="lq-nb"><span class="lq-nt"><em>' + esc(lname(l)) + '</em><span class="lq-tag ' + st + '">' + lab + "</span></span><b>" + esc(ltitle(l)) + "</b>" + bar + '<span class="lq-nm">' + meta + "</span></span></button>";
  }
  function homeView() {
    var L = OV.lectures || [], now = new Date(), name = OV.name || "";
    var groups = [["basic", T("Price Action Basic", "پرائس ایکشن بیسک")], ["advance", T("Price Action Advance", "پرائس ایکشن ایڈوانس")], ["strategy", T("Profitable Strategies", "پرافٹ ایبل سٹریٹیجیز")]];
    var quiz = L.filter(function (l) { return l.stage !== "final" && l.total !== 0; }), fin = L.filter(function (l) { return l.stage === "final"; })[0];
    var done = quiz.filter(function (l) { var s = status(l); return s === "pass" || s === "fail"; }), passed = done.filter(function (l) { return status(l) === "pass"; });
    var missed = quiz.filter(function (l) { return status(l) === "missed"; });
    var avg = done.length ? Math.round(done.reduce(function (a, l) { return a + 100 * l.score / l.total; }, 0) / done.length) : null;
    var ft = 0, ftn = 0; RV.forEach(function (x) { if (x.submitted_at && x.stage !== "final") { ft += x.first_try; ftn += x.total; } });
    var bfails = L.filter(function (l) { return l.stage === "basic" && (status(l) === "fail" || status(l) === "missed"); }).length;
    var elig = bfails >= 2 ? "no" : bfails === 1 ? "warn" : "ok";
    var prog = quiz.length ? Math.round(100 * (done.length + missed.length) / quiz.length) : 0;
    var openL = L.filter(function (l) { var s = status(l); return s === "open" || s === "doing"; }), nextL = L.filter(function (l) { return status(l) === "soon"; }).sort(function (a, b) { return new Date(a.opens_at) - new Date(b.opens_at); })[0];
    var hero =
      '<div class="lq-hero"><div class="lq-hl"><span class="lq-av">' + esc(name.split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ""; }).join("").toUpperCase()) + '</span><div><p class="lq-kick">' + T("Price Action Mastery · Batch ", "پرائس ایکشن ماسٹری · بیچ ") + OV.batch + "</p><h2>" +
      T("Assalam o Alaikum, ", "السلام علیکم، ") + esc(name) + (OV.verified ? ' <span class="lq-vf" title="' + T("Verified by teacher", "ٹیچر سے تصدیق شدہ") + '">' + si("check") + "</span>" : "") + '</h2><p class="lq-hm" dir="ltr">' + esc(OV.account) + (OV.broker ? " · " + esc(OV.broker) : "") + "</p></div></div>" +
      '<div class="lq-hr">' + ring(prog, 112, prog + "%", T("course done", "کورس مکمل")) + '<a class="lq-out" href="academy-dashboard.html#password" title="' + T("Change password", "پاس ورڈ بدلیں") + '" aria-label="' + T("Change password", "پاس ورڈ بدلیں") + '">' + lic("lock") + '</a><button class="lq-out" type="button" id="lqOut" title="' + T("Log out", "لاگ آؤٹ") + '">' + si("out") + "</button></div></div>";
    var stats = '<div class="lq-stats">' +
      '<div class="lq-st"><span class="i">' + si("book") + "</span><p>" + T("Quizzes done", "مکمل کوئز") + "</p><b>" + done.length + "<small>/" + quiz.length + "</small></b><span class=\"s\">" + passed.length + T(" passed", " پاس") + "</span></div>" +
      '<div class="lq-st"><span class="i">' + si("target") + "</span><p>" + T("Average score", "اوسط نمبر") + "</p><b>" + (avg == null ? "—" : avg + "%") + '</b><span class="s">' + T("pass mark ", "پاس مارک ") + OV.pass + "%</span></div>" +
      '<div class="lq-st"><span class="i">' + si("bolt") + "</span><p>" + T("Right on first try", "پہلی کوشش میں درست") + "</p><b>" + (ftn ? Math.round(100 * ft / ftn) + "%" : "—") + '</b><span class="s">' + (ftn ? ft + "/" + ftn + T(" questions", " سوال") : T("after your first quiz", "پہلے کوئز کے بعد")) + "</span></div>" +
      '<div class="lq-st ' + elig + '"><span class="i">' + si("shield") + "</span><p>" + T("Advance admission", "ایڈوانس میں داخلہ") + "</p><b>" + { ok: T("On track", "ٹھیک جا رہے ہیں"), warn: T("At risk", "خطرہ"), no: T("Not eligible", "اہل نہیں") }[elig] + '</b><span class="s">' + bfails + "/2 " + T("basic fails used", "بیسک فیل") + "</span></div></div>";
    var act;
    if (openL.length) {
      var o = openL[0], doing = status(o) === "doing";
      act = '<div class="lq-act on"><div><p class="lq-kick">' + (doing ? T("Continue your quiz", "اپنا کوئز جاری رکھیں") : T("Open now", "ابھی کھلا ہے")) + " · " + esc(lname(o)) + "</p><h3>" + esc(ltitle(o)) + '</h3><p class="lq-am">' + si("clock") + T("Closes in ", "بند ہونے میں ") + '<b class="lq-cd" data-close="' + esc(o.closes_at) + '">' + left(o.closes_at) + "</b> · " + o.total + T(" questions · no time limit", " سوال · کوئی ٹائم لمٹ نہیں") + "</p></div>" +
        '<div class="lq-ab"><a class="lq-ghost" href="https://youtu.be/' + esc(o.video) + '" target="_blank" rel="noopener">' + si("yt") + T("Watch lecture", "لیکچر دیکھیں") + '</a><button class="lq-go sm" type="button" data-code="' + esc(o.code) + '">' + si("play") + (doing ? T("Continue", "جاری رکھیں") : T("Start quiz", "کوئز شروع کریں")) + "</button></div></div>";
    } else if (nextL) {
      act = '<div class="lq-act"><div><p class="lq-kick">' + T("Next quiz", "اگلا کوئز") + " · " + esc(lname(nextL)) + "</p><h3>" + esc(ltitle(nextL)) + '</h3><p class="lq-am">' + si("cal") + T("Opens ", "کھلے گا ") + "<b>" + fmtWhen(nextL.opens_at) + "</b> · " + T("watch the lecture before it opens", "کھلنے سے پہلے لیکچر دیکھ لیں") + "</p></div>" +
        '<div class="lq-ab"><a class="lq-ghost" href="https://youtu.be/' + esc(nextL.video) + '" target="_blank" rel="noopener">' + si("yt") + T("Watch lecture", "لیکچر دیکھیں") + "</a></div></div>";
    } else act = '<div class="lq-act"><div><p class="lq-kick">' + T("All caught up", "سب مکمل") + "</p><h3>" + T("No quiz is open right now", "ابھی کوئی کوئز کھلا نہیں") + '</h3><p class="lq-am">' + T("Your teacher will open the next quiz on its lecture day.", "اگلا کوئز لیکچر والے دن کھلے گا۔") + "</p></div></div>";
    var path = groups.map(function (g) {
      var ls = L.filter(function (l) { return l.stage === g[0]; }); if (!ls.length) return "";
      var lsq = ls.filter(function (l) { return l.total !== 0; });
      var d = ls.filter(function (l) { var s = status(l); return s === "pass" || s === "fail" || s === "missed"; }).length;
      var any = ls.some(function (l) { var s = status(l); return s !== "unset" && s !== "noquiz"; });
      return '<details class="lq-card lq-grp"' + (any ? " open" : "") + '><summary class="lq-ch"><h3>' + g[1] + '</h3><span class="lq-cp">' + (any ? "" : '<span class="lq-mut">' + T("dates not set yet", "تاریخیں ابھی طے نہیں") + "</span>") + '<span class="lq-pb"><i style="width:' + Math.round(100 * d / (lsq.length || 1)) + '%"></i></span>' + d + "/" + lsq.length + '<span class="lq-chev">▾</span></span></summary><div class="lq-path">' + ls.map(node).join("") + "</div></details>";
    }).join("");
    var finHtml = "";
    if (fin) {
      var fs = status(fin), fpct = fin.score != null && fin.total ? Math.round(100 * fin.score / fin.total) : null;
      finHtml = '<div class="lq-fin' + (OV.cert ? " won" : "") + '"><div class="lq-fi">' + si("award") + "</div><div class=\"lq-fb\"><p class=\"lq-kick\">" + T("Final Exam & Certificate", "فائنل امتحان اور سرٹیفکیٹ") + "</p><h3>" +
        (OV.cert ? T("Congratulations, you are a PAM graduate!", "مبارک ہو، آپ پی اے ایم گریجویٹ ہیں!") : T("Earn your Price Action Mastery certificate", "اپنا پرائس ایکشن ماسٹری سرٹیفکیٹ حاصل کریں")) + "</h3><p>" +
        (OV.cert ? T("Your certificate has your name and a link anyone can use to verify it.", "آپ کے سرٹیفکیٹ پر آپ کا نام اور ویریفائی لنک ہے۔") : T("At least 100 random questions from the 7 weekly live sessions, open for 3 days. Score " + OV.pass + "% or more to get your free certificate.", "7 ویکلی لائیو سیشنز میں سے کم از کم 100 رینڈم سوال، 3 دن کے لیے کھلا۔ " + OV.pass + "% یا زیادہ نمبر لیں اور فری سرٹیفکیٹ حاصل کریں۔")) + "</p>" +
        '<p class="lq-am">' + (fs === "open" || fs === "doing" ? si("clock") + T("Open now · closes in ", "ابھی کھلا ہے · بند ہونے میں ") + '<b class="lq-cd" data-close="' + esc(fin.closes_at) + '">' + left(fin.closes_at) + "</b>" : fs === "soon" ? si("cal") + T("Opens ", "کھلے گا ") + "<b>" + fmtWhen(fin.opens_at) + "</b>" : fpct != null ? T("Your score: ", "آپ کے نمبر: ") + "<b>" + fpct + "%</b>" : fs === "missed" ? T("Missed", "مس ہو گیا") : si("lock") + T("Opens at the end of the course", "کورس کے آخر میں کھلے گا")) + "</p></div><div class=\"lq-ab\">" +
        (OV.cert ? '<a class="lq-go sm" href="academy-certificate.html?id=' + esc(OV.cert) + '">' + si("award") + T("Open my certificate", "میرا سرٹیفکیٹ کھولیں") + "</a>" : fs === "open" || fs === "doing" ? '<button class="lq-go sm" type="button" data-code="' + esc(fin.code) + '">' + si("play") + (fs === "doing" ? T("Continue exam", "امتحان جاری رکھیں") : T("Start final exam", "فائنل امتحان شروع کریں")) + "</button>" : "") + "</div></div>";
    }
    var res = RV.filter(function (x) { return x.submitted_at; }), revise = [];
    RV.forEach(function (x) { (x.revise || []).forEach(function (q) { revise.push({ l: x, q: q }); }); });
    var report = res.length ? '<div class="lq-card"><div class="lq-ch"><h3>' + T("My results", "میرے رزلٹ") + '</h3></div><div class="lq-tw"><table class="lq-tb"><thead><tr><th>' + T("Quiz", "کوئز") + "</th><th>" + T("Marks", "نمبر") + "</th><th>" + T("First try", "پہلی کوشش") + "</th><th>" + T("Extra tries", "اضافی کوششیں") + "</th><th>" + T("Submitted", "جمع کروایا") + "</th><th>" + T("Result", "رزلٹ") + "</th></tr></thead><tbody>" +
      res.map(function (x) { var p = x.total ? Math.round(100 * x.score / x.total) : 0, ok = p >= OV.pass; return "<tr><td><b>" + esc(lname(x)) + "</b><small>" + esc(ltitle(x)) + '</small></td><td class="n">' + n1(x.score) + "/" + x.total + '</td><td class="n">' + x.first_try + "/" + x.total + '</td><td class="n">' + x.retries + "</td><td>" + fmtWhen(x.submitted_at) + '</td><td><span class="lq-tag ' + (ok ? "pass" : "fail") + '">' + (ok ? T("Pass", "پاس") : T("Fail", "فیل")) + " · " + p + "%</span></td></tr>"; }).join("") + "</tbody></table></div></div>" : "";
    var rev = revise.length ? '<div class="lq-card"><div class="lq-ch"><h3>' + T("Revise these parts", "یہ حصے دوبارہ دیکھیں") + '</h3><span class="lq-mut">' + revise.length + T(" questions you missed on the first try", " سوال جو پہلی کوشش میں غلط ہوئے") + '</span></div><div class="lq-rev">' +
      revise.slice(0, 40).map(function (r) { return '<a class="lq-rv" href="https://youtu.be/' + esc(r.q.v) + "?t=" + r.q.s + '" target="_blank" rel="noopener"><span class="lq-rt" dir="ltr">' + mmss(r.q.s) + '</span><span><b>' + esc(QA.lang() === "ur" ? r.q.q_ur : r.q.q_en) + "</b><small>" + esc(lname(r.l)) + " · " + (r.q.tries ? T("tries: ", "کوششیں: ") + r.q.tries : T("not answered", "جواب نہیں دیا")) + "</small></span>" + si("yt") + "</a>"; }).join("") + "</div></div>" : "";
    var rules = '<details class="lq-card lq-rules"><summary>' + si("info") + T("How the lecture quizzes work", "لیکچر کوئز کیسے کام کرتے ہیں") + "</summary><ul>" +
      "<li>" + T("Each lecture's quiz opens on its day and stays open for 48 hours.", "ہر لیکچر کا کوئز اسی دن کھلتا ہے اور 48 گھنٹے کھلا رہتا ہے۔") + "</li>" +
      "<li>" + T("You get 20 random questions (every student gets different ones). 1 mark each.", "آپ کو 20 رینڈم سوال ملتے ہیں (ہر سٹوڈنٹ کے الگ)۔ ہر سوال 1 نمبر۔") + "</li>" +
      "<li>" + T("Wrong answer? We show the video link and the exact part where it is taught. Right on the 1st try = full mark, 2nd try = half mark, 3rd try or later = 0.", "غلط جواب؟ ہم ویڈیو کا لنک اور وہ حصہ بتاتے ہیں جہاں یہ پڑھایا گیا ہے۔ پہلی کوشش میں درست = پورا نمبر، دوسری کوشش میں آدھا نمبر، تیسری یا اس کے بعد = 0۔") + "</li>" +
      "<li>" + T("Pass = " + OV.pass + "%. A missed quiz counts as fail. Two failed basic quizzes = no admission to Advance.", "پاس = " + OV.pass + "%۔ مس ہونے والا کوئز فیل گنا جائے گا۔ بیسک کے 2 کوئز فیل = ایڈوانس میں داخلہ نہیں۔") + "</li>" +
      "<li>" + T("Advance Final (after Flag Pattern): 100 questions from all Advance lectures, 48 hours. Strategies Final (one day after the FVG lecture): 100 questions from all strategy lectures, 46 hours. Pass = " + OV.pass + "%.", "ایڈوانس فائنل (فلیگ پیٹرن کے بعد): تمام ایڈوانس لیکچرز سے 100 سوال، 48 گھنٹے۔ سٹریٹیجیز فائنل (FVG لیکچر کے ایک دن بعد): تمام سٹریٹیجی لیکچرز سے 100 سوال، 46 گھنٹے۔ پاس = " + OV.pass + "%۔") + "</li>" +
      "<li>" + T("After every quiz, tap Share result on WhatsApp: it goes to Irfan Bhutto (0333-2073201). This is required. Practical chart work goes to Dr. Qazi as before.", "ہر کوئز کے بعد رزلٹ واٹس ایپ پر شیئر کریں: یہ عرفان بھٹو بھائی (0333-2073201) کو جائے گا، یہ لازمی ہے۔ پریکٹیکل چارٹ ورک پہلے کی طرح ڈاکٹر قاضی کو بھیجیں۔") + "</li>" +
      "<li>" + T("PAM Final Exam: 100 random questions from the weekly live sessions, 3 days. Pass it to get your certificate.", "پی اے ایم فائنل امتحان: ویکلی لائیو سیشنز سے 100 رینڈم سوال، 3 دن۔ پاس کرنے پر سرٹیفکیٹ۔") + "</li></ul></details>";
    var body = stats + act + '<div class="lq-cols"><div>' + path + "</div><aside>" + finHtml + rev + "</aside></div>" + report + rules;
    var gate = "";
    if (OV.blocked || !OV.verified) {
      var wa = "https://wa.me/923236700010?text=" + encodeURIComponent("Assalam o Alaikum, maine PAM Student Portal par account bana liya hai. Naam: " + name + ", Account: " + OV.account + (OV.broker ? " (" + OV.broker + ")" : "") + ", Batch " + OV.batch + ". Meharbani kar ke verify kar dein.");
      gate = OV.blocked ?
        '<div class="lq-gate no"><div class="lq-gi">' + si("shield") + "</div><div><h3>" + T("Your access is paused", "آپ کی رسائی عارضی طور پر روکی گئی ہے") + "</h3><p>" + T("Please contact your teacher on WhatsApp. Your record is safe.", "براہ کرم واٹس ایپ پر ٹیچر سے رابطہ کریں۔ آپ کا ریکارڈ محفوظ ہے۔") + '</p><div class="lq-ab"><a class="lq-go sm" href="' + wa + '" target="_blank" rel="noopener">' + si("wa") + T("WhatsApp teacher", "ٹیچر کو واٹس ایپ کریں") + "</a></div></div></div>" :
        '<div class="lq-gate"><div class="lq-gi">' + si("clock") + "</div><div><p class=\"lq-kick\">" + T("Verification pending", "ویریفیکیشن باقی ہے") + "</p><h3>" + T("Your account will be verified soon", "ابھی آپ کا اکاؤنٹ ویریفائی ہو گا") + "</h3><p>" +
        T("Your teacher will check your name and broker account. After verification all options (quizzes, results and your certificate) will open for you here.", "ٹیچر آپ کا نام اور بروکر اکاؤنٹ چیک کر کے ویریفائی کریں گے۔ ویریفیکیشن کے بعد سارے آپشنز (کوئز، رزلٹ اور سرٹیفکیٹ) آپ کے سامنے آ جائیں گے۔") + "</p>" +
        '<ol class="lq-steps"><li class="ok">' + si("check") + T("Account created", "اکاؤنٹ بن گیا") + '</li><li class="cur">' + si("clock") + T("Teacher verification", "ٹیچر ویریفیکیشن") + "</li><li>" + si("lock") + T("Quizzes open", "کوئز کھل جائیں گے") + "</li></ol>" +
        '<div class="lq-ab"><a class="lq-go sm" href="' + wa + '" target="_blank" rel="noopener">' + si("wa") + T("Tell teacher on WhatsApp", "ٹیچر کو واٹس ایپ پر بتائیں") + '</a><button class="lq-ghost" type="button" id="lqRe">' + si("redo") + T("Check again", "دوبارہ چیک کریں") + "</button></div></div></div>";
      body = '<div class="lq-locked" inert aria-hidden="true">' + body + "</div>";
    }
    root.innerHTML = '<div class="lq-dash">' + hero + gate + body + "</div>";
    if ($("lqRe")) $("lqRe").onclick = load;
    $("lqOut").onclick = function () { if (confirm(T("Log out?", "لاگ آؤٹ کریں؟"))) sb.auth.signOut({ scope: "local" }).then(load); };
    root.querySelectorAll("[data-code]").forEach(function (b) { b.onclick = function () { openQuiz(b.dataset.code); }; });
    clearInterval(TICK); TICK = setInterval(function () { var els = root.querySelectorAll(".lq-cd[data-close]"); if (!els.length) return clearInterval(TICK); els.forEach(function (e) { var t = e.querySelector("svg"); e.innerHTML = (t ? t.outerHTML : "") + left(e.dataset.close); }); }, 30000);
  }

  /* ---------- quiz ---------- */
  function openQuiz(code) {
    root.innerHTML = '<div class="ac-card"><p class="ac-muted">' + T("Loading…", "لوڈ ہو رہا ہے…") + "</p></div>";
    sb.rpc("lq_start", { p_code: code }).then(function (r) {
      if (r.error) { root.innerHTML = '<div class="ac-card"><div class="ac-msg no">' + esc(err(r.error)) + '</div><button class="btn" type="button" id="lqBack">' + T("Back", "واپس") + "</button></div>"; $("lqBack").onclick = load; return; }
      QZ = r.data; QZ.wrong = {}; cur = 0;
      for (var i = 0; i < QZ.questions.length; i++) if (QZ.questions[i].pts == null) { cur = i; break; }
      if (QZ.submitted_at) return resultView(null);
      quizView();
    });
  }
  function counts() {
    var a = 0, sc = 0; QZ.questions.forEach(function (q) { if (q.pts != null) { a++; sc += Number(q.pts); } });
    return { a: a, sc: sc, n: QZ.questions.length };
  }
  function tryLab(n) {
    var P = QZ.pts || [1, 0.5, 0], p = Number(P[Math.min(n, P.length) - 1] || 0);
    return p >= 1 ? T("full mark", "پورا نمبر") : p > 0 ? T("half mark", "آدھا نمبر") : T("0 marks, but still learn the answer", "0 نمبر، لیکن جواب ضرور سیکھیں");
  }
  function quizView() {
    var q = QZ.questions[cur], ur = QA.lang() === "ur", c = counts(), title = ur && QZ.title_ur ? QZ.title_ur : QZ.title_en;
    var opts = ur ? q.o_ur : q.o_en, wr = QZ.wrong[q.id] || [];
    var dots = QZ.questions.map(function (x, i) { var cl = x.pts != null ? (Number(x.pts) >= 1 ? "g" : Number(x.pts) > 0 ? "h" : "z") : x.tries > 0 ? "r" : ""; return '<button type="button" class="d ' + cl + (i === cur ? " cur" : "") + '" data-i="' + i + '" aria-label="' + (i + 1) + '">' + (i + 1) + "</button>"; }).join("");
    var hint = "";
    if (q.tries > 0 && q.pts == null) hint = '<div class="lq-hint"><b>' + T("Not right. ", "درست نہیں۔ ") + "</b>" + T("The answer is in the video between ", "اس کا جواب ویڈیو میں ") + "<b dir=\"ltr\">" + mmss(q.s) + " – " + mmss(q.e) + "</b>" + T(". Watch that part and try again.", " کے درمیان ہے۔ وہ حصہ دیکھ کر دوبارہ جواب دیں۔") +
      '<a class="btn sm" href="https://youtu.be/' + esc(q.v || QZ.video) + '" target="_blank" rel="noopener">▶ ' + T("Open the video", "ویڈیو کھولیں") + "</a><small>" + T("Try ", "کوشش ") + (q.tries + 1) + ": " + tryLab(q.tries + 1) + "</small></div>";
    if (q.pts != null) hint = '<div class="lq-hint ok">' + (Number(q.pts) >= 1 ? T("Correct! +1 mark", "درست! +1 نمبر") : Number(q.pts) > 0 ? T("Correct. +½ mark (2nd try)", "درست۔ +½ نمبر (دوسری کوشش)") : T("Correct, but 0 marks (3rd try or later). Watch that part of the video once more.", "درست، لیکن 0 نمبر (تیسری یا اس کے بعد کی کوشش)۔ ویڈیو کا وہ حصہ ایک بار پھر دیکھ لیں۔")) + "</div>";
    root.innerHTML = '<div class="ac-card lq-quiz"><div class="ac-head"><div><button class="link" type="button" id="lqBack">← ' + T("All lectures", "تمام لیکچر") + "</button><h2>" + esc(title) + '</h2></div><div class="lq-score"><b>' + n1(c.sc) + "</b>/" + c.n + "<small>" + T("Answered ", "جواب دیے ") + c.a + "/" + c.n + "</small></div></div>" +
      '<div class="lq-dots">' + dots + "</div>" +
      '<p class="lq-qn">' + T("Question ", "سوال ") + (cur + 1) + "/" + c.n + "</p><h3 class=\"lq-q\">" + esc(ur ? q.q_ur : q.q_en) + "</h3>" +
      '<div class="lq-opts">' + opts.map(function (o, i) { var dis = q.pts != null || wr.indexOf(i) >= 0; return '<button type="button" class="lq-o' + (wr.indexOf(i) >= 0 ? " x" : "") + '" data-i="' + i + '"' + (dis ? " disabled" : "") + "><span>" + "ABCD"[i] + "</span>" + esc(o) + "</button>"; }).join("") + "</div>" + hint +
      '<div class="lq-nav"><button class="btn" type="button" id="lqPrev"' + (cur ? "" : " disabled") + ">" + T("Previous", "پچھلا") + '</button><button class="btn" type="button" id="lqNext"' + (cur < c.n - 1 ? "" : " disabled") + ">" + T("Next", "اگلا") + "</button></div>" +
      '<button class="btn gold full" type="button" id="lqSubmit">' + T("Submit to Teacher", "ٹیچر کو جمع کروائیں") + " (" + n1(c.sc) + "/" + c.n + ")</button>" +
      '<p class="ac-muted" style="margin-top:8px">' + T("Closes ", "بند ہو گا ") + fmtWhen(QZ.closes_at) + T(". Your answers are saved; you can come back any time before that.", "۔ آپ کے جواب محفوظ ہیں، اس سے پہلے کسی بھی وقت واپس آ سکتے ہیں۔") + "</p></div>";
    $("lqBack").onclick = load;
    root.querySelectorAll(".lq-dots .d").forEach(function (b) { b.onclick = function () { cur = +b.dataset.i; quizView(); }; });
    $("lqPrev").onclick = function () { cur--; quizView(); };
    $("lqNext").onclick = function () { cur++; quizView(); };
    root.querySelectorAll(".lq-o").forEach(function (b) { b.onclick = function () { answer(+b.dataset.i); }; });
    $("lqSubmit").onclick = submit;
  }
  function answer(i) {
    if (busy) return; busy = true; var q = QZ.questions[cur];
    sb.rpc("lq_answer", { p_code: QZ.code, p_qid: q.id, p_choice: i }).then(function (r) {
      busy = false;
      if (r.error) { alertMsg(err(r.error)); return; }
      var d = r.data; q.tries = d.tries; q.s = d.s; q.e = d.e; if (d.v) q.v = d.v;
      if (d.ok) { q.pts = d.pts; quizView(); setTimeout(function () { var nx = nextOpen(); if (nx != null && nx !== cur) { cur = nx; quizView(); } }, 900); }
      else { (QZ.wrong[q.id] = QZ.wrong[q.id] || []).push(i); quizView(); }
    });
  }
  function nextOpen() { for (var k = 1; k <= QZ.questions.length; k++) { var j = (cur + k) % QZ.questions.length; if (QZ.questions[j].pts == null) return j; } return null; }
  function alertMsg(t) { var h = root.querySelector(".lq-quiz"); if (h) { var m = document.createElement("div"); m.className = "ac-msg no"; m.textContent = t; h.prepend(m); } }
  function submit() {
    var c = counts();
    if (c.a < c.n && !confirm(T((c.n - c.a) + " questions are not answered yet and will get 0. Submit anyway?", (c.n - c.a) + " سوالوں کا جواب ابھی نہیں دیا، ان کے 0 نمبر ہوں گے۔ پھر بھی جمع کروائیں؟"))) return;
    sb.rpc("lq_submit", { p_code: QZ.code }).then(function (r) { if (r.error) return alertMsg(err(r.error)); resultView(r.data); });
  }
  function resultView(d) {
    var go = function (d) {
      var ur = QA.lang() === "ur", title = ur && d.title_ur ? d.title_ur : d.title_en, sc = n1(d.score);
      var lec = d.stage === "final" ? "FINAL EXAM" : ({ basic: "Lecture ", advance: "Advance ", strategy: "Strategy " }[d.stage] || "") + (d.stage === "final" ? "" : d.ord);
      var txt = "Assalam o Alaikum Sir,\nPAM Batch " + d.batch + " – " + lec + " quiz result\nTopic: " + d.title_en + "\nName: " + d.name + "\nAccount: " + d.account +
        "\nMarks: " + sc + "/" + d.total + " – " + (d.passed ? "PASS" : "FAIL") + "\nRight on first try: " + d.first_try + "/" + d.total + (d.cert ? "\nCertificate: https://qaziforextips.com/academy-certificate.html?id=" + d.cert : "") + "\n(QFT Student Portal)";
      root.innerHTML = '<div class="ac-card lq-res"><p class="lq-big ' + (d.passed ? "ok" : "no") + '">' + sc + "<small>/" + d.total + "</small></p><h2>" + (d.passed ? T("Passed ✓", "پاس ✓") : T("Not passed", "پاس نہیں ہوئے")) + "</h2>" +
        '<p class="ac-muted">' + esc(title) + " · " + T("right on first try: ", "پہلی کوشش میں درست: ") + d.first_try + "/" + d.total + "</p>" +
        '<div class="ac-msg ok">' + T("Your result has reached your teacher's panel. Also share it on WhatsApp as your submission:", "آپ کا رزلٹ ٹیچر کے پینل میں پہنچ گیا ہے۔ اپنی اسائنمنٹ کے طور پر واٹس ایپ پر بھی شیئر کریں:") + "</div>" +
        (d.cert ? '<a class="btn gold full" href="academy-certificate.html?id=' + esc(d.cert) + '" style="margin-bottom:8px">🎓 ' + T("Open my PAM certificate", "میرا پی اے ایم سرٹیفکیٹ کھولیں") + "</a>" : "") +
        '<a class="btn gold full lq-wa" href="https://wa.me/' + RESULT_WA + "?text=" + encodeURIComponent(txt) + '" target="_blank" rel="noopener">' + T("Share result on WhatsApp", "رزلٹ واٹس ایپ پر شیئر کریں") + "</a>" +
        '<button class="btn full" type="button" id="lqBack" style="margin-top:8px">' + T("All lectures", "تمام لیکچر") + "</button></div>";
      $("lqBack").onclick = load;
    };
    if (d) go(d); else sb.rpc("lq_submit", { p_code: QZ.code }).then(function (r) { if (r.data) go(r.data); });
  }

  function load() {
    sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) { QA.recovDone(); return authView(); }
      if (QA.recov() && resetAcc()) return resetView(resetAcc(), s.data.session);
      Promise.all([sb.rpc("lq_overview"), sb.rpc("lq_my_review")]).then(function (rr) {
        var r = rr[0]; if (r.error) { root.innerHTML = '<div class="ac-card"><div class="ac-msg no">' + esc(err(r.error)) + "</div></div>"; return; }
        OV = r.data; RV = (rr[1] && rr[1].data) || []; if (!OV.joined) return joinView(); homeView(); mailCard();
      });
    });
  }
  window.addEventListener("qa-lang", function () { if (QZ && root.querySelector(".lq-quiz")) quizView(); else load(); });
  load();
})();
