/* QFT Academy: PAM lecture quizzes (student side). Needs academy-core.js (window.QA). Dec 2026 */
(function () {
  var sb = QA.sb, T = QA.t, esc = QA.esc, $ = function (id) { return document.getElementById(id); };
  var TEACHER_WA = "923236700010", ACC_DOMAIN = "@pam.qaziforextips.com", FN = "https://ndnusskcokveqemgtlml.supabase.co/functions/v1/pam-auth";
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
    if (/at least 6/i.test(m)) return T("Password should be at least 6 characters.", "پاس ورڈ کم از کم 6 حروف کا ہو۔");
    if (/paused/i.test(m)) return T("Your access is paused. Please contact your teacher.", "آپ کی رسائی روکی گئی ہے، ٹیچر سے رابطہ کریں۔");
    if (/invalid login/i.test(m)) return T("Account number or password is wrong.", "اکاؤنٹ نمبر یا پاس ورڈ غلط ہے۔");
    return QA.err(e);
  }

  /* ---------- shared form pieces ---------- */
  var LIC = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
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
    return '<aside class="lq-side"><img src="/logo.png" alt="Qazi Forex Tips" width="64" height="64"><p class="lq-kick">Price Action Mastery</p><h2>' + T("Lecture quizzes", "لیکچر کوئز") + "</h2><ul>" +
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
      '<p class="lq-small">' + T("Forgot your password? Message your teacher on WhatsApp; he will set a new one for you.", "پاس ورڈ بھول گئے؟ ٹیچر کو واٹس ایپ کریں، وہ نیا پاس ورڈ سیٹ کر دیں گے۔") + "</p></form>" +
      '<form id="lqUp" hidden><h3>' + T("Make your login", "اپنا لاگ ان بنائیں") + '</h3><p class="lq-sub">' + T("Only once. Use the batch code from your batch WhatsApp group.", "صرف ایک بار۔ بیچ کے واٹس ایپ گروپ والا بیچ کوڈ استعمال کریں۔") + "</p>" +
      fld("uName", "user", T("Full name exactly as on your broker account", "پورا نام، بالکل ویسا جیسا بروکر اکاؤنٹ پر ہے"), { ph: "e.g. Muhammad Ali", max: 60, req: true }) +
      '<div class="lq-2">' + fld("uAcc", "card", T("Broker account number", "بروکر اکاؤنٹ نمبر"), { ph: "e.g. 86152815", max: 20, mode: "numeric", ltr: true, req: true }) + brokerFld("uBroker") + "</div>" +
      '<div class="lq-2">' + fld("uPhone", "phone", T("WhatsApp number", "واٹس ایپ نمبر"), { ph: "03xx xxxxxxx", max: 20, mode: "tel", ltr: true }) + fld("uCode", "key", T("Batch code", "بیچ کوڈ"), { ph: "PAM66-XXXX", max: 20, ltr: true, req: true }) + "</div>" +
      fld("uPw", "lock", T("Make a password (6+ characters)", "پاس ورڈ بنائیں (کم از کم 6 حروف)"), { type: "password", min: 6, ac: "new-password", req: true }) +
      '<p class="lq-note">⚠️ ' + T("Never type your MT4/MT5 or broker password here. Make a new password only for this portal.", "یہاں اپنا MT4/MT5 یا بروکر کا پاس ورڈ کبھی نہ لکھیں۔ صرف اس پورٹل کے لیے نیا پاس ورڈ بنائیں۔") + "</p>" +
      '<button class="lq-go" type="submit">' + T("Make my login", "میرا لاگ ان بنائیں") + "</button></form>" +
      '<div id="lqMsg" class="ac-msg" hidden aria-live="polite"></div>' +
      '<p class="lq-small lq-alt">' + T('Use the Student Portal with Google? <a href="academy.html?next=/academy-lectures.html">Log in there</a>, then come back and join your batch.', 'سٹوڈنٹ پورٹل گوگل سے استعمال کرتے ہیں؟ <a href="academy.html?next=/academy-lectures.html">وہاں لاگ ان کریں</a>، پھر واپس آ کر اپنا بیچ جوائن کریں۔') + "</p></div></div>";
    wireEyes();
    var tabs = root.querySelectorAll(".lq-seg button");
    tabs.forEach(function (b) { b.onclick = function () { tabs.forEach(function (x) { x.setAttribute("aria-selected", x === b); }); $("lqIn").hidden = b.dataset.t !== "in"; $("lqUp").hidden = b.dataset.t !== "up"; $("lqMsg").hidden = true; }; });
    $("lqIn").onsubmit = function (e) {
      e.preventDefault(); var v = $("lqAcc").value.trim(), em = v.indexOf("@") > 0 ? v : v.replace(/\s/g, "").toLowerCase() + ACC_DOMAIN, bt = this.querySelector(".lq-go"); bt.disabled = true;
      sb.auth.signInWithPassword({ email: em, password: $("lqPw").value }).then(function (r) { bt.disabled = false; if (r.error) return msgBox($("lqMsg"), err(r.error)); load(); });
    };
    $("lqUp").onsubmit = function (e) {
      e.preventDefault(); var f = this, bt = f.querySelector(".lq-go"); bt.disabled = true;
      var body = { action: "signup", name: $("uName").value.trim(), account: $("uAcc").value.trim(), broker: $("uBroker").value.trim(), phone: $("uPhone").value.trim(), code: $("uCode").value.trim(), password: $("uPw").value };
      fetch(FN, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.error) { bt.disabled = false; return msgBox($("lqMsg"), err(d)); }
        return sb.auth.signInWithPassword({ email: d.email, password: body.password }).then(function (r) { bt.disabled = false; if (r.error) return msgBox($("lqMsg"), err(r.error)); load(); });
      }).catch(function (x) { bt.disabled = false; msgBox($("lqMsg"), err(x)); });
    };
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
    $("lqOut").onclick = function () { sb.auth.signOut().then(load); };
    $("lqJoin").onsubmit = function (e) {
      e.preventDefault();
      sb.rpc("pam_link", { p_code: $("jCode").value, p_account: $("jAcc").value, p_name: $("jName").value, p_broker: $("jBroker").value, p_phone: $("jPhone").value })
        .then(function (r) { if (r.error) return msgBox($("lqMsg"), err(r.error)); load(); });
    };
  }

  /* ---------- lecture tabs ---------- */
  function tile(l) {
    var title = QA.lang() === "ur" && l.title_ur ? l.title_ur : l.title_en, no = l.stage === "final" ? T("Final Exam · " + l.total + " questions · 3 days", "فائنل امتحان · " + l.total + " سوال · 3 دن") : ({ basic: T("Lecture ", "لیکچر "), advance: T("Advance ", "ایڈوانس "), strategy: T("Strategy ", "سٹریٹیجی ") }[l.stage] || "") + l.ord;
    var sub = "", cls = "lq-tile", click = false, pass = OV.pass;
    var res = l.score != null ? n1(l.score) + "/" + l.total : "";
    var passed = l.score != null && l.score * 100 >= pass * l.total;
    if (l.state === "open") {
      click = true; cls += " open";
      sub = l.submitted_at ? '<b class="' + (passed ? "ok" : "no") + '">' + res + " · " + (passed ? T("Pass", "پاس") : T("Fail", "فیل")) + "</b>" :
        (l.started ? T("Continue · ", "جاری رکھیں · ") + res : T("Open now", "ابھی کھلا ہے")) + "<small>" + T("Closes ", "بند ہو گا ") + fmtWhen(l.closes_at) + "</small>";
    } else if (l.state === "upcoming") { cls += " off"; sub = T("Opens ", "کھلے گا ") + fmtWhen(l.opens_at); }
    else if (l.state === "closed") {
      cls += " off done"; click = !!l.started;
      sub = l.started ? '<b class="' + (passed ? "ok" : "no") + '">' + res + " · " + (passed ? T("Pass", "پاس") : T("Fail", "فیل")) + "</b>" : '<b class="no">' + T("Missed (Fail)", "مس ہو گیا (فیل)") + "</b>";
    } else { cls += " off"; sub = T("Date not set yet", "تاریخ ابھی طے نہیں"); }
    return '<button type="button" class="' + cls + '"' + (click ? ' data-code="' + esc(l.code) + '"' : " disabled") + '><span class="no">' + esc(no) + '</span><span class="tt">' + esc(title) + '</span><span class="sb">' + sub + "</span></button>";
  }
  function homeView() {
    var L = OV.lectures || [], basic = L.filter(function (l) { return l.stage === "basic"; }), adv = L.filter(function (l) { return l.stage === "advance"; }),
      strat = L.filter(function (l) { return l.stage === "strategy"; }), fin = L.filter(function (l) { return l.stage === "final"; });
    var fails = basic.filter(function (l) { return l.state === "closed" && (!l.started || l.score * 100 < OV.pass * l.total); }).length;
    root.innerHTML = '<div class="ac-card lq-me"><div class="ac-head"><div><h2>' + esc(OV.name) + '</h2><p class="ac-muted">' + T("Batch ", "بیچ ") + OV.batch + " · " + T("Account ", "اکاؤنٹ ") + esc(OV.account) + (OV.broker ? " · " + esc(OV.broker) : "") +
      (OV.verified ? ' · <span class="lq-ok">✓ ' + T("Verified", "تصدیق شدہ") + "</span>" : "") + '</p></div><button class="link" type="button" id="lqOut">' + T("Log out", "لاگ آؤٹ") + "</button></div>" +
      '<details class="lq-rules"><summary>' + T("How the lecture quiz works", "لیکچر کوئز کیسے کام کرتا ہے") + "</summary><ul>" +
      "<li>" + T("Each lecture's quiz opens on its day and stays open for 48 hours. Only the open lecture can be clicked.", "ہر لیکچر کا کوئز اسی دن کھلتا ہے اور 48 گھنٹے کھلا رہتا ہے۔ صرف کھلا ہوا لیکچر کلک ہوتا ہے۔") + "</li>" +
      "<li>" + T("You get 20 random questions (every student gets different ones). 1 mark each, total 20.", "آپ کو 20 رینڈم سوال ملتے ہیں (ہر سٹوڈنٹ کے الگ)۔ ہر سوال 1 نمبر، کل 20 نمبر۔") + "</li>" +
      "<li>" + T("Wrong answer? We show where the answer is in the video (a 2-minute window). Watch that part and try again: right on the 1st or 2nd try = full mark, 3rd try = half mark, 4th try = 0.", "غلط جواب؟ ہم بتاتے ہیں کہ جواب ویڈیو میں کہاں ہے (2 منٹ کا حصہ)۔ وہ حصہ دیکھ کر دوبارہ کوشش کریں: پہلی یا دوسری کوشش میں درست = پورا نمبر، تیسری میں = آدھا نمبر، چوتھی میں = 0۔") + "</li>" +
      "<li>" + T("Final Exam: at least 100 random questions from the course, open for 3 days; pass it to get your certificate.", "فائنل امتحان: کورس میں سے کم از کم 100 رینڈم سوال، 3 دن کے لیے کھلا؛ پاس کرنے پر سرٹیفکیٹ ملے گا۔") + "</li>" +
      "<li>" + T("Pass = 10 out of 20. A missed quiz counts as fail. Two failed basic quizzes = no admission to the Advance course.", "پاس = 20 میں سے 10۔ مس ہونے والا کوئز فیل گنا جائے گا۔ بیسک کے 2 کوئز فیل = ایڈوانس کورس میں داخلہ نہیں۔") + "</li>" +
      "<li>" + T("No time limit. When done, press Submit to Teacher, then share your result on WhatsApp.", "کوئی ٹائم لمٹ نہیں۔ مکمل کر کے سبمٹ ٹو ٹیچر دبائیں، پھر اپنا رزلٹ واٹس ایپ پر شیئر کریں۔") + "</li></ul></details>" +
      (fails ? '<p class="lq-warn">' + T("Failed / missed basic quizzes: ", "بیسک کے فیل / مس کوئز: ") + fails + " / " + 2 + (fails >= 2 ? " — " + T("not eligible for Advance", "ایڈوانس کے لیے اہل نہیں") : "") + "</p>" : "") + "</div>" +
      '<div class="ac-card"><h2>' + T("Price Action Basic", "پرائس ایکشن بیسک") + '</h2><div class="lq-grid">' + basic.map(tile).join("") + "</div></div>" +
      '<div class="ac-card"><h2>' + T("Price Action Advance", "پرائس ایکشن ایڈوانس") + '</h2><div class="lq-grid">' + adv.map(tile).join("") + "</div></div>" +
      (strat.length ? '<div class="ac-card"><h2>' + T("Profitable Strategies", "پرافٹ ایبل سٹریٹیجیز") + '</h2><div class="lq-grid">' + strat.map(tile).join("") + "</div></div>" : "") +
      (fin.length ? '<div class="ac-card lq-final"><h2>🎓 ' + T("Final Exam & Certificate", "فائنل امتحان اور سرٹیفکیٹ") + '</h2><p class="ac-muted">' + T("At least 100 random questions from the course, open for 3 days. Pass with 50% or more to get your free PAM certificate with your name and a verify link.", "کورس میں سے کم از کم 100 رینڈم سوال، 3 دن کے لیے کھلا۔ 50% یا زیادہ نمبر لیں اور اپنے نام کا فری پی اے ایم سرٹیفکیٹ حاصل کریں، ویریفائی لنک کے ساتھ۔") + "</p>" +
        (OV.cert ? '<a class="btn gold" href="academy-certificate.html?id=' + esc(OV.cert) + '">🎓 ' + T("Open my certificate", "میرا سرٹیفکیٹ کھولیں") + "</a>" : "") + '<div class="lq-grid">' + fin.map(tile).join("") + "</div></div>" : "");
    $("lqOut").onclick = function () { sb.auth.signOut().then(load); };
    root.querySelectorAll(".lq-tile[data-code]").forEach(function (b) { b.onclick = function () { openQuiz(b.dataset.code); }; });
    if (OV.blocked) root.insertAdjacentHTML("afterbegin", '<div class="ac-msg no">' + T("Your access is paused. Please contact your teacher.", "آپ کی رسائی روکی گئی ہے، ٹیچر سے رابطہ کریں۔") + "</div>");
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
  function quizView() {
    var q = QZ.questions[cur], ur = QA.lang() === "ur", c = counts(), title = ur && QZ.title_ur ? QZ.title_ur : QZ.title_en;
    var opts = ur ? q.o_ur : q.o_en, wr = QZ.wrong[q.id] || [];
    var dots = QZ.questions.map(function (x, i) { var cl = x.pts != null ? (Number(x.pts) >= 1 ? "g" : Number(x.pts) > 0 ? "h" : "z") : x.tries > 0 ? "r" : ""; return '<button type="button" class="d ' + cl + (i === cur ? " cur" : "") + '" data-i="' + i + '" aria-label="' + (i + 1) + '">' + (i + 1) + "</button>"; }).join("");
    var hint = "";
    if (q.tries > 0 && q.pts == null) hint = '<div class="lq-hint"><b>' + T("Not right. ", "درست نہیں۔ ") + "</b>" + T("The answer is in the video between ", "اس کا جواب ویڈیو میں ") + "<b dir=\"ltr\">" + mmss(q.s) + " – " + mmss(q.e) + "</b>" + T(". Watch that part and try again.", " کے درمیان ہے۔ وہ حصہ دیکھ کر دوبارہ جواب دیں۔") +
      '<a class="btn sm" href="https://youtu.be/' + esc(q.v || QZ.video) + '" target="_blank" rel="noopener">▶ ' + T("Open the video", "ویڈیو کھولیں") + "</a><small>" + T("Try ", "کوشش ") + (q.tries + 1) + ": " + (q.tries + 1 <= 2 ? T("full mark", "پورا نمبر") : q.tries + 1 === 3 ? T("half mark", "آدھا نمبر") : T("0 marks", "0 نمبر")) + "</small></div>";
    if (q.pts != null) hint = '<div class="lq-hint ok">' + (Number(q.pts) >= 1 ? T("Correct! +1 mark", "درست! +1 نمبر") : Number(q.pts) > 0 ? T("Correct. +½ mark (3rd try)", "درست۔ +½ نمبر (تیسری کوشش)") : T("Correct, but 0 marks (4th try)", "درست، لیکن 0 نمبر (چوتھی کوشش)")) + "</div>";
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
        '<a class="btn gold full lq-wa" href="https://wa.me/' + TEACHER_WA + "?text=" + encodeURIComponent(txt) + '" target="_blank" rel="noopener">' + T("Share result on WhatsApp", "رزلٹ واٹس ایپ پر شیئر کریں") + "</a>" +
        '<button class="btn full" type="button" id="lqBack" style="margin-top:8px">' + T("All lectures", "تمام لیکچر") + "</button></div>";
      $("lqBack").onclick = load;
    };
    if (d) go(d); else sb.rpc("lq_submit", { p_code: QZ.code }).then(function (r) { if (r.data) go(r.data); });
  }

  function load() {
    sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) return authView();
      sb.rpc("lq_overview").then(function (r) {
        if (r.error) { root.innerHTML = '<div class="ac-card"><div class="ac-msg no">' + esc(err(r.error)) + "</div></div>"; return; }
        OV = r.data; if (!OV.joined) return joinView(); homeView();
      });
    });
  }
  window.addEventListener("qa-lang", function () { if (QZ && root.querySelector(".lq-quiz")) quizView(); else load(); });
  load();
})();
