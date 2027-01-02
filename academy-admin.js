/* QFT Academy: teacher's admin panel for PAM lecture quizzes (v3 design). Needs academy-core.js (window.QA). Dec 2026 */
(function () {
  var sb = QA.sb, esc = QA.esc, $ = function (id) { return document.getElementById(id); };
  var FN = "https://ndnusskcokveqemgtlml.supabase.co/functions/v1/pam-auth";
  var root = $("adApp"), D = null, BATCH = null, FILTER = "", CHIP = "all", TAB = "students", SEL = null, RPT = null, EMAIL = "", ROLE = null;
  try { BATCH = +localStorage.getItem("lq-admin-batch") || null; TAB = localStorage.getItem("lq-admin-tab") || "students"; } catch (e) {}
  var STAGES = [["basic", "Price Action Basic", "L"], ["advance", "Price Action Advance", "A"], ["strategy", "Profitable Strategies", "S"], ["final", "Final Exam", "F"]];
  var IC = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>', award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5 17 22l-5-3-5 3 1.5-8.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', bar: '<path d="M12 20V10M18 20V4M6 20v-4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    play: '<path d="m6 4 14 8-14 8z"/>', wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/>', out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3"/>', edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>', redo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'
  };
  function ic(n, c) { return '<svg class="ad-i' + (c ? " " + c : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + "</svg>"; }
  function n1(x) { x = Number(x) || 0; return Math.round(x * 10) / 10; }
  function mmss(s) { s = s | 0; return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function when(iso) { if (!iso) return "—"; var d = new Date(iso); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
  function local(iso) { if (!iso) return ""; var d = new Date(iso), p = function (n) { return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes()); }
  function lecName(l) { return l.stage === "final" ? "FINAL" : ({ basic: "L", advance: "A", strategy: "S" }[l.stage] || "") + l.ord; }
  function initials(n) { return String(n || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase(); }
  function hue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function toast(t, ok) {
    var el = document.createElement("div"); el.className = "ad-toast " + (ok ? "ok" : "no"); el.setAttribute("role", "status"); el.textContent = t;
    document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add("on"); });
    setTimeout(function () { el.classList.remove("on"); setTimeout(function () { el.remove(); }, 300); }, 4200);
  }
  function busy(on) { root.classList.toggle("ad-busy", !!on); }

  /* ---------- gate ---------- */
  function shell(inner) { root.innerHTML = '<div class="adm">' + inner + "</div>"; }
  function gateCard(title, text, btn) {
    shell('<div class="ad-gate"><img src="/logo-128.webp" alt="Qazi Forex Tips" width="72" height="72"><p class="ad-kicker">QFT Academy</p><h1>' + title + "</h1><p>" + text + "</p>" + (btn || "") + "</div>");
  }
  /* sign in right here, no detour through the student portal */
  function loginGate() {
    gateCard("Teacher Panel", "Sign in with your teacher email to see students, marks, schedules and reports.",
      '<button class="ad-btn lg ad-g" type="button" id="adG"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6H1.4a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>Continue with Google</button>' +
      '<p class="ad-or"><span>or with email</span></p>' +
      '<form id="adLogin" class="ad-lf"><label>Email<input class="ad-in" id="adEm" type="email" autocomplete="username" required></label>' +
      '<label>Password<input class="ad-in" id="adPw" type="password" autocomplete="current-password" required></label>' +
      '<button class="ad-btn pri lg" type="submit" id="adSub">Sign in</button><p class="ad-err" id="adErr" role="alert" hidden></p>' +
      '<p class="ad-help">Use the same email the owner added as a teacher. Forgot the password? <a href="academy.html#forgot">Reset it here</a>.</p></form>');
    $("adG").onclick = function () {
      try { localStorage.setItem("qa-next", JSON.stringify({ u: "/academy-admin.html", t: Date.now() })); } catch (e) {}
      sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: "https://qaziforextips.com/academy-dashboard.html" } }).then(function (r) { if (r.error) showErr(QA.err ? QA.err(r.error) : r.error.message); });
    };
    function showErr(t) { var e = $("adErr"); e.hidden = false; e.textContent = t; }
    $("adLogin").onsubmit = function (e) {
      e.preventDefault(); var b = $("adSub"); b.disabled = true; $("adErr").hidden = true;
      sb.auth.signInWithPassword({ email: $("adEm").value.trim(), password: $("adPw").value }).then(function (r) {
        b.disabled = false; if (r.error) return showErr(QA.err ? QA.err(r.error) : r.error.message); gate();
      });
    };
  }
  function gate() {
    sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) return loginGate();
      EMAIL = (s.data.session.user && s.data.session.user.email) || "";
      sb.rpc("lq_my_role").then(function (r) {
        ROLE = r.data || null;
        if (ROLE !== "owner" && ROLE !== "staff") return gateCard("Not a teacher account", "You are signed in as <b>" + esc(EMAIL) + "</b>. This is not a teacher account. If you are a student, please sign in or sign up on the Student Portal.<br><span lang=\"ur\" dir=\"rtl\" class=\"ad-ur\">یہ ٹیچر اکاؤنٹ نہیں ہے۔ اگر آپ سٹوڈنٹ ہیں تو سٹوڈنٹ پورٹل پر سائن اِن یا سائن اَپ کریں۔</span>", '<a class="ad-btn pri lg ad-wide" href="academy.html">Go to Student Portal · سٹوڈنٹ پورٹل</a><button class="ad-btn ad-wide" type="button" id="adOut0">' + ic("out") + "Sign out and use a teacher account</button>"), ($("adOut0").onclick = function () { sb.auth.signOut({ scope: "local" }).then(gate); });
        load();
      });
    });
  }
  function load() {
    busy(true);
    sb.rpc("lq_admin_students", { p_batch: BATCH || 0 }).then(function (r) {
      busy(false);
      if (r.error) return toast(QA.err(r.error));
      D = r.data;
      if (!BATCH) { var bs = (D.batches || []).filter(Boolean).sort(function (a, b) { return b - a; });
        /* open on the batch that is running now (batch 66 = December 2026, one batch per month), not the newest code */
        var pk = new Date(Date.now() + 5 * 3600000), run = 66 + (pk.getUTCFullYear() - 2026) * 12 + (pk.getUTCMonth() - 11);
        if (bs.length) { BATCH = bs.indexOf(run) >= 0 ? run : bs.filter(function (x) { return x <= run; })[0] || bs[bs.length - 1]; return load(); } }
      render();
    });
  }

  /* ---------- numbers for the top cards ---------- */
  function kpis() {
    var S = D.students || [], tot = 0, n = 0, pass = 0, sub = 0;
    S.forEach(function (s) { Object.keys(s.cells || {}).forEach(function (k) { var c = s.cells[k]; if ((c.st === "pass" || c.st === "fail") && c.total) { tot += 100 * c.score / c.total; n++; sub++; if (c.st === "pass") pass++; } }); });
    return { students: S.length, verified: S.filter(function (s) { return s.verified; }).length, avg: n ? Math.round(tot / n) : null,
      passRate: sub ? Math.round(100 * pass / sub) : null, eligible: S.filter(function (s) { return s.eligible; }).length, certs: S.filter(function (s) { return s.cert; }).length };
  }
  function kcard(icn, label, val, sub, tone) { return '<div class="ad-kpi ' + (tone || "") + '"><span class="ad-kic">' + ic(icn) + '</span><div><p class="ad-kl">' + label + '</p><p class="ad-kv">' + val + "</p>" + (sub ? '<p class="ad-ks">' + sub + "</p>" : "") + "</div></div>"; }

  /* ---------- main ---------- */
  function render() {
    var L = D.lectures || [], K = kpis(), bs = (D.batches || []).filter(Boolean).sort(function (a, b) { return b - a; }), now = new Date();
    var openL = L.filter(function (l) { return l.opens_at && new Date(l.opens_at) <= now && new Date(l.closes_at) > now; });
    var banner = "";
    if (openL.length) {
      var o = openL[0], all = D.students || [], done = all.filter(function (s) { var c = s.cells && s.cells[o.code]; return c && (c.st === "pass" || c.st === "fail"); }).length;
      var pct = all.length ? Math.round(100 * done / all.length) : 0, hrs = Math.max(0, Math.round((new Date(o.closes_at) - now) / 36e5));
      banner = '<div class="ad-open"><div class="ad-open-l"><span class="ad-live"></span><div><p class="ad-kicker">Open now · ' + lecName(o) + '</p><h3>' + esc(o.title_en) + '</h3><p class="ad-mut">' + ic("clock") + " closes " + when(o.closes_at) + " · " + hrs + " h left</p></div></div>" +
        '<div class="ad-open-r"><div class="ad-prog"><span style="width:' + pct + '%"></span></div><p><b>' + done + "</b> of " + all.length + " submitted</p>" + (all.length - done > 0 ? '<button class="ad-btn sm" type="button" id="adRemind">' + ic("wa") + "Remind " + (all.length - done) + "</button>" : "") + "</div></div>";
    }
    shell(
      '<header class="ad-top"><div class="ad-brand"><img src="/logo-128.webp" alt="" width="40" height="40"><div><p class="ad-kicker">QFT Academy</p><h1>Teacher Panel</h1>' + (ROLE === "staff" ? '<span class="ad-pill gray" title="Pass/fail, retake and certificates are only for Dr. Qazi">Assistant teacher</span>' : "") + '</div></div>' +
      '<div class="ad-tools"><label class="ad-sel"><span>Batch</span><select id="adBatch">' + (bs.length ? bs.map(function (b) { return "<option" + (b === BATCH ? " selected" : "") + ">" + b + "</option>"; }).join("") : "<option>—</option>") + "</select></label>" +
      '<span class="ad-code" title="Batch code for the WhatsApp group">' + ic("key") + '<b dir="ltr">' + esc((D.codes || []).join(", ") || "no code") + "</b></span>" +
      (ROLE === "owner" ? '<a class="ad-btn" href="qft-admin.html">' + ic("shield") + "Admin Panel</a>" : "") + '<button class="ad-btn" type="button" id="adNewBatch">' + ic("plus") + "New batch</button>" +
      '<button class="ad-btn ghost" type="button" id="adOut" title="' + esc(EMAIL) + '">' + ic("out") + "</button></div></header>" +
      '<div class="ad-kpis">' +
        kcard("users", "Students", K.students, K.verified + " verified") +
        kcard("chart", "Average score", K.avg == null ? "—" : K.avg + "%", "submitted quizzes") +
        kcard("target", "Pass rate", K.passRate == null ? "—" : K.passRate + "%", "pass mark " + D.pass + "%", K.passRate != null && K.passRate < 60 ? "warn" : "") +
        kcard("shield", "Eligible for Advance", K.eligible + "/" + K.students, "≥ " + D.max_fails + " basic fails = not eligible", K.students && K.eligible < K.students ? "warn" : "ok") +
        kcard("award", "Certificates", K.certs, "final exam passed", "gold") +
      "</div>" + banner +
      '<nav class="ad-tabs" role="tablist">' + [["students", "users", "Students"], ["schedule", "cal", "Schedule"], ["reports", "bar", "Reports"]].concat(ROLE === "owner" ? [["teachers", "shield", "Teachers"]] : []).map(function (t) {
        return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (TAB === t[0]) + '">' + ic(t[1]) + t[2] + "</button>"; }).join("") + "</nav>" +
      '<div id="adBody"></div><div id="adDrawer" class="ad-drawer" hidden><div class="ad-scrim" data-close></div><aside class="ad-panel" role="dialog" aria-modal="true" aria-label="Details"><button class="ad-x" type="button" data-close aria-label="Close">' + ic("x") + '</button><div id="adDrawerBody"></div></aside></div>');

    $("adBatch").onchange = function () { BATCH = +this.value; try { localStorage.setItem("lq-admin-batch", BATCH); } catch (e) {} SEL = null; load(); };
    $("adNewBatch").onclick = function () {
      var b = prompt("New batch number (e.g. 67):"); if (!b || !/^\d+$/.test(b)) return;
      sb.rpc("lq_admin_new_batch", { p_batch: +b }).then(function (r) { if (r.error) return toast(QA.err(r.error)); toast("Batch " + b + " code: " + r.data.code, true); BATCH = +b; try { localStorage.setItem("lq-admin-batch", BATCH); } catch (e) {} load(); });
    };
    $("adOut").onclick = function () { if (confirm("Sign out of the teacher panel?")) sb.auth.signOut({ scope: "local" }).then(gate); };
    root.querySelectorAll(".ad-tabs button").forEach(function (b) { b.onclick = function () { TAB = b.dataset.tab; try { localStorage.setItem("lq-admin-tab", TAB); } catch (e) {} root.querySelectorAll(".ad-tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); body(); }; });
    root.querySelectorAll("[data-close]").forEach(function (b) { b.onclick = closeDrawer; });
    if ($("adRemind")) $("adRemind").onclick = function () { remind(openL[0]); };
    body();
    if (SEL) student(SEL);
  }
  function body() { if (TAB === "teachers" && ROLE !== "owner") TAB = "students";
    ({ students: studentsTab, schedule: scheduleTab, reports: reportsTab, teachers: teachersTab }[TAB] || studentsTab)(); }

  /* ---------- students tab ---------- */
  function cellHtml(c, l) {
    if (!c || c.st === "none") return '<td class="ad-c none"><span></span></td>';
    var t = { pass: n1(c.score), fail: n1(c.score), working: n1(c.score), missed: "✕", pending: "•" }[c.st];
    var tip = lecName(l) + " · " + l.title_en + " — " + ({ pass: "passed " + n1(c.score) + "/" + c.total, fail: "failed " + n1(c.score) + "/" + c.total, working: "answering (" + n1(c.score) + " so far)", missed: "missed (counts as fail)", pending: "open, not started" }[c.st]);
    if (c.ovr) { t = c.ovr === "pass" ? "P" : "F"; tip = lecName(l) + " · " + l.title_en + " — marked " + c.ovr + " by teacher"; }
    if (c.until && new Date(c.until) > new Date()) tip += " · extra time till " + when(c.until);
    return '<td class="ad-c ' + c.st + (c.ovr ? " ovr" : "") + (c.until && new Date(c.until) > new Date() ? " ext" : "") + '"><span title="' + esc(tip) + '">' + t + "</span></td>";
  }
  function studentsTab() {
    var L = (D.lectures || []).filter(function (l) { return l.nq !== 0; }), f = FILTER.toLowerCase();
    var S = (D.students || []).filter(function (s) {
      if (f && (s.name + " " + s.account + " " + (s.phone || "") + " " + (s.email || "")).toLowerCase().indexOf(f) < 0) return false;
      return CHIP === "all" || (CHIP === "unverified" && !s.verified) || (CHIP === "risk" && !s.eligible) || (CHIP === "blocked" && s.blocked) || (CHIP === "cert" && s.cert);
    });
    var cnt = function (fn) { return (D.students || []).filter(fn).length; };
    var chips = [["all", "All", (D.students || []).length], ["unverified", "Not verified", cnt(function (s) { return !s.verified; })], ["risk", "Not eligible", cnt(function (s) { return !s.eligible; })], ["blocked", "Blocked", cnt(function (s) { return s.blocked; })], ["cert", "Certified", cnt(function (s) { return s.cert; })]];
    var groups = STAGES.map(function (g) { return { g: g, ls: L.filter(function (l) { return l.stage === g[0]; }) }; }).filter(function (x) { return x.ls.length; });
    var html = '<div class="ad-card"><div class="ad-bar"><label class="ad-search">' + ic("search") + '<input id="adFind" type="search" placeholder="Search name, account, phone or email" value="' + esc(FILTER) + '"></label>' +
      '<div class="ad-chips">' + chips.map(function (c) { return '<button type="button" data-chip="' + c[0] + '" aria-pressed="' + (CHIP === c[0]) + '">' + c[1] + " <span>" + c[2] + "</span></button>"; }).join("") + "</div>" +
      '<button class="ad-btn" type="button" id="adCsv">' + ic("down") + "CSV</button></div>";
    var waiting = (D.students || []).filter(function (s) { return !s.verified && !s.blocked; });
    if (waiting.length) html += '<div class="ad-wait"><h4>' + ic("clock") + waiting.length + " student" + (waiting.length > 1 ? "s" : "") + ' waiting for verification</h4><p class="ad-mut">They can log in but cannot open any quiz until you verify them. Check the name and account number against the broker, then verify.</p>' +
      waiting.map(function (s) { return '<div class="ad-rr"><span class="ad-av" style="--h:' + hue(s.name) + '">' + esc(initials(s.name)) + '</span><span><b>' + esc(s.name) + '</b><small dir="ltr">' + esc(s.account) + (s.broker ? " · " + esc(s.broker) : "") + (s.phone ? " · " + esc(s.phone) : "") + " · joined " + when(s.joined) + '</small></span><button class="ad-btn sm pri" type="button" data-vfy="' + s.user_id + '">' + ic("check") + 'Verify</button><button class="ad-btn sm" type="button" data-u2="' + s.user_id + '">Open</button></div>'; }).join("") + "</div>";
    if (!(D.students || []).length) html += '<div class="ad-empty">' + ic("users", "big") + "<h3>No students in batch " + (BATCH || "—") + " yet</h3><p>Share the batch code <b dir=\"ltr\">" + esc((D.codes || [])[0] || "—") + '</b> and the link <b>qaziforextips.com/academy-lectures.html</b> in the batch WhatsApp group. Students appear here as soon as they sign up.</p></div>';
    else if (!S.length) html += '<div class="ad-empty"><h3>No match</h3><p>Try another search or filter.</p></div>';
    else html += '<div class="ad-tw"><table class="ad-t"><thead><tr class="ad-gr"><th class="stk" rowspan="2">Student</th>' + groups.map(function (x) { return '<th colspan="' + x.ls.length + '" class="ad-gh ' + x.g[0] + '">' + x.g[1] + "</th>"; }).join("") + '<th rowspan="2">Status</th></tr><tr>' +
      groups.map(function (x) { return x.ls.map(function (l) { return '<th class="ad-lh" title="' + esc(l.title_en) + '">' + lecName(l) + "</th>"; }).join(""); }).join("") + "</tr></thead><tbody>" +
      S.map(function (s) {
        var st = s.blocked ? '<span class="ad-pill gray">Blocked</span>' : !s.verified ? '<span class="ad-pill blue">' + ic("clock") + "Waiting</span>" : s.cert ? '<a class="ad-pill gold" href="academy-certificate.html?id=' + esc(s.cert) + '" target="_blank" rel="noopener">' + ic("award") + "Certified</a>" : s.eligible ? '<span class="ad-pill green">On track</span>' : '<span class="ad-pill red">Not eligible</span>';
        return '<tr class="' + (s.blocked ? "blk" : "") + '"><td class="stk"><button class="ad-who" type="button" data-u="' + s.user_id + '"><span class="ad-av" style="--h:' + hue(s.name) + '">' + esc(initials(s.name)) + '</span><span><b>' + esc(s.name) + (s.verified ? ' <span class="ad-vf" title="Verified">' + ic("check") + "</span>" : "") + '</b><small dir="ltr">' + esc(s.account) + (s.broker ? " · " + esc(s.broker) : "") + "</small></span></button></td>" +
          groups.map(function (x) { return x.ls.map(function (l) { return cellHtml(s.cells && s.cells[l.code], l); }).join(""); }).join("") + "<td>" + st + (s.basic_fails ? '<small class="ad-fails">' + s.basic_fails + " basic fail" + (s.basic_fails > 1 ? "s" : "") + "</small>" : "") + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<div class="ad-legend"><span><b>P / F</b> = marked by you</span><span><b>⏱</b> = extra time</span><span><i class="pass"></i>Pass</span><span><i class="fail"></i>Fail</span><span><i class="missed"></i>Missed = fail</span><span><i class="working"></i>Answering</span><span><i class="pending"></i>Open, not started</span><span><i class="none"></i>Not open yet</span></div>';
    $("adBody").innerHTML = html + "</div>";
    var fi = $("adFind"); if (fi) fi.oninput = function () { FILTER = this.value; var p = this.selectionStart; studentsTab(); var n = $("adFind"); n.focus(); n.setSelectionRange(p, p); };
    $("adBody").querySelectorAll("[data-chip]").forEach(function (b) { b.onclick = function () { CHIP = b.dataset.chip; studentsTab(); }; });
    $("adCsv").onclick = function () { csv(L); };
    $("adBody").querySelectorAll(".ad-who").forEach(function (b) { b.onclick = function () { student(b.dataset.u); }; });
    $("adBody").querySelectorAll("[data-u2]").forEach(function (b) { b.onclick = function () { student(b.dataset.u2); }; });
    $("adBody").querySelectorAll("[data-vfy]").forEach(function (b) { b.onclick = function () { b.disabled = true; sb.rpc("lq_admin_student_set", { p_user: b.dataset.vfy, p_verified: true }).then(function (r) { if (r.error) { b.disabled = false; return toast(QA.err(r.error)); } toast("Verified. All quizzes are now open for this student.", true); load(); }); }; });
  }

  /* ---------- schedule tab ---------- */
  function scheduleTab() {
    var L = D.lectures || [], now = new Date();
    var html = '';
    STAGES.forEach(function (g) {
      var ls = L.filter(function (l) { return l.stage === g[0]; }); if (!ls.length) return;
      var qf = g[0] === "final" ? "" : '<div class="ad-qf ad-qf-in" data-stg="' + g[0] + '"><div><b>' + ic("cal") + "Quick fill · " + g[1] + '</b><p class="ad-mut">One lecture a day, in order. Each quiz stays open 48 hours' + (g[0] === "strategy" ? " (FVG: lecture only; one empty day, then the Strategies Final open 46 hours)" : g[0] === "advance" ? " (Advance Final the day after Flag Pattern)" : "") + '.</p></div>' +
        '<div class="ad-qf-f"><label>First day<input type="date" class="qfDate"></label><label>Time<input type="time" class="qfTime" value="17:30"></label>' +
        '<label class="ad-chk"><input type="checkbox" class="qfSun"> Skip Sundays</label><button class="ad-btn pri" type="button" data-qf="' + g[0] + '">Fill ' + g[1].replace("Price Action ", "") + ' dates</button></div></div>';
      html += '<div class="ad-card"><h3 class="ad-sh ' + g[0] + '">' + g[1] + ' <span class="ad-mut">' + ls.length + " quiz" + (ls.length > 1 ? "zes" : "") + "</span></h3>" + qf + "<div class=\"ad-sched\">" + ls.map(function (l) {
        if (l.nq === 0) return '<div class="ad-row-n"><span class="ad-num">' + lecName(l) + '</span><div class="ad-lt"><b>' + esc(l.title_en) + '</b><small>Lecture only · not on YouTube</small></div><span class="ad-pill gray">No quiz</span></div>';
        var state = !l.opens_at ? "unset" : now < new Date(l.opens_at) ? "soon" : now < new Date(l.closes_at) ? "open" : "done";
        var lab = { unset: "Not set", soon: "Upcoming", open: "Open now", done: "Closed" }[state];
        var hrs = l.opens_at ? Math.round((new Date(l.closes_at) - new Date(l.opens_at)) / 36e5) : (l.stage === "final" ? 72 : l.code === "SF" ? 46 : 48);
        return '<div class="ad-row-s ' + state + '" data-code="' + esc(l.code) + '"><span class="ad-num">' + lecName(l) + '</span><div class="ad-lt"><b>' + esc(l.title_en) + '</b><small>' + (l.stage === "final" ? l.gives + " random of " + l.nq + " questions" : l.nq + " questions · 20 per student") +
          ' · <a href="https://youtu.be/' + esc(l.video) + '" target="_blank" rel="noopener">' + ic("play") + "video</a></small></div>" +
          '<span class="ad-pill ' + { unset: "gray", soon: "blue", open: "green", done: "dark" }[state] + '">' + lab + "</span>" +
          '<input type="datetime-local" value="' + local(l.opens_at) + '" aria-label="Opens"><label class="ad-h"><input type="number" min="1" max="720" value="' + hrs + '" aria-label="Hours open">h</label>' +
          '<div class="ad-acts"><button class="ad-btn sm pri" type="button" data-act="save">Save</button>' + (l.opens_at ? '<button class="ad-btn sm ghost" type="button" data-act="clear" title="Remove date">' + ic("x") + "</button>" : "") + "</div></div>";
      }).join("") + "</div></div>";
    });
    $("adBody").innerHTML = html;
    $("adBody").querySelectorAll(".ad-row-s").forEach(function (row) {
      var code = row.dataset.code, ins = row.querySelectorAll("input");
      row.querySelector('[data-act="save"]').onclick = function () {
        if (!ins[0].value) return toast("Pick a date and time first.");
        sb.rpc("lq_admin_schedule", { p_batch: BATCH, p_code: code, p_opens: new Date(ins[0].value).toISOString(), p_hours: +ins[1].value || 48 }).then(function (r) { if (r.error) return toast(QA.err(r.error)); toast("Saved.", true); load(); });
      };
      var c = row.querySelector('[data-act="clear"]'); if (c) c.onclick = function () { sb.rpc("lq_admin_schedule", { p_batch: BATCH, p_code: code, p_opens: null }).then(function (r) { if (r.error) return toast(QA.err(r.error)); toast("Date removed.", true); load(); }); };
    });
    $("adBody").querySelectorAll("[data-qf]").forEach(function (btn) { btn.onclick = function () {
      var box = btn.closest(".ad-qf-in"), stg = btn.dataset.qf, d = box.querySelector(".qfDate").value, tm = box.querySelector(".qfTime").value || "17:30", sun = box.querySelector(".qfSun").checked;
      if (!d) return toast("Pick the first day.");
      // every lecture takes one day (a lecture-only day too, without a quiz). Strategies Final: one empty day first, open 46 h, next lecture after it closes.
      var list = L.filter(function (l) { return l.stage === stg; }), day = new Date(d + "T" + tm), jobs = [];
      function next(n) { day = new Date(day.getTime()); day.setDate(day.getDate() + n); }
      function skipSun() { if (sun) while (day.getDay() === 0) next(1); }
      list.forEach(function (l) {
        if (l.code === "SF") next(1);
        skipSun();
        if (l.nq !== 0) jobs.push({ p_batch: BATCH, p_code: l.code, p_opens: day.toISOString(), p_hours: l.code === "SF" ? 46 : 48 });
        next(l.code === "SF" ? 2 : 1);
      });
      var name = { basic: "Basic", advance: "Advance", strategy: "Strategies" }[stg] || stg;
      if (!confirm("Set " + jobs.length + " " + name + " quiz dates for batch " + BATCH + "?")) return;
      Promise.all(jobs.map(function (j) { return sb.rpc("lq_admin_schedule", j); })).then(function () { toast(name + " dates filled.", true); load(); });
    }; });
  }

  /* ---------- reports tab ---------- */
  function reportsTab() {
    var L = (D.lectures || []).filter(function (l) { return l.opens_at; });
    var started = L.filter(function (l) { return new Date(l.opens_at) <= new Date(); }); if (!RPT || !L.some(function (l) { return l.code === RPT; })) RPT = started.length ? started[started.length - 1].code : (L.length ? L[0].code : null);
    var S = D.students || [];
    var html = '<div class="ad-card"><div class="ad-bar"><h3>' + ic("bar") + 'Lecture report</h3><label class="ad-sel"><span>Lecture</span><select id="rpSel">' +
      (L.length ? L.map(function (l) { return '<option value="' + esc(l.code) + '"' + (l.code === RPT ? " selected" : "") + ">" + lecName(l) + " · " + esc(l.title_en) + "</option>"; }).join("") : "<option>No scheduled quiz yet</option>") + "</select></label></div>";
    if (!RPT) { $("adBody").innerHTML = html + '<div class="ad-empty">' + ic("bar", "big") + "<h3>No reports yet</h3><p>Reports appear once a quiz is scheduled and students start answering.</p></div></div>"; return; }
    var st = { pass: 0, fail: 0, missed: 0, working: 0, pending: 0 }, sum = 0, n = 0;
    S.forEach(function (s) { var c = s.cells && s.cells[RPT]; if (c && st[c.st] != null) st[c.st]++; if (c && (c.st === "pass" || c.st === "fail")) { sum += 100 * c.score / c.total; n++; } });
    var tot = S.length || 1;
    html += '<div class="ad-split">' + [["pass", "Passed"], ["fail", "Failed"], ["missed", "Missed"], ["working", "Answering"], ["pending", "Not started"]].map(function (k) { return '<div class="ad-sp ' + k[0] + '"><b>' + st[k[0]] + "</b><span>" + k[1] + "</span></div>"; }).join("") +
      '<div class="ad-sp avg"><b>' + (n ? Math.round(sum / n) + "%" : "—") + "</b><span>Average</span></div></div>" +
      '<div class="ad-stack">' + ["pass", "fail", "missed", "working", "pending"].map(function (k) { return st[k] ? '<span class="' + k + '" style="width:' + (100 * st[k] / tot) + '%"></span>' : ""; }).join("") + "</div>" +
      '<h4>Questions students got wrong most</h4><p class="ad-mut">Explain the top ones again in the next class.</p><div id="rpQ" class="ad-qs"><p class="ad-mut">Loading…</p></div></div>';
    $("adBody").innerHTML = html;
    $("rpSel").onchange = function () { RPT = this.value; reportsTab(); };
    sb.rpc("lq_admin_qstats", { p_batch: BATCH, p_code: RPT }).then(function (r) {
      var q = (r.data || []).slice(0, 25), el = $("rpQ"); if (!el) return;
      el.innerHTML = q.length ? q.map(function (x, i) { return '<div class="ad-q"><span class="ad-qn">' + (i + 1) + '</span><div><p>' + esc(x.q_en) + '</p><div class="ad-qbar"><span style="width:' + x.wrong_rate + '%"></span></div><small>' + x.wrong_rate + "% wrong (" + x.wrong + " of " + x.seen + ") · video " + mmss(x.s) + "–" + mmss(x.e) + "</small></div></div>"; }).join("") : '<p class="ad-mut">No answers yet.</p>';
    });
  }

  /* ---------- teachers (owner only) ---------- */
  function teachersTab() {
    $("adBody").innerHTML = '<div class="ad-card"><h3 class="ad-sh">Assistant teachers</h3><p class="ad-mut">They can see every student and report, verify and remove students, edit details, reset passwords, set quiz dates and give extra time. Only you can mark pass/fail by hand, let a student retake a quiz, and issue or take back certificates.</p>' +
      '<div class="ad-rr"><input class="ad-in" id="tN" placeholder="Name (e.g. Irfan Bhutto)" style="flex:1;min-width:140px"><input class="ad-in" id="tE" type="email" dir="ltr" placeholder="Gmail / email they sign in with" style="flex:2;min-width:200px"><button class="ad-btn pri" type="button" id="tAdd">' + ic("plus") + 'Add teacher</button></div><div id="tList"><p class="ad-mut">Loading…</p></div></div>';
    var list = function () {
      sb.rpc("lq_admin_staff").then(function (r) {
        if (r.error) return toast(QA.err(r.error));
        var L = r.data || [];
        $("tList").innerHTML = L.length ? L.map(function (t) { return '<div class="ad-rr"><span class="ad-av" style="--h:' + hue(t.email) + '">' + esc(initials(t.name || t.email)) + '</span><span><b>' + esc(t.name || "—") + '</b><small dir="ltr">' + esc(t.email) + " · " + (t.joined ? "signed in, has access" : "not signed in yet") + '</small></span><button class="ad-btn sm danger" type="button" data-del="' + esc(t.email) + '">' + ic("x") + "Remove</button></div>"; }).join("") : '<p class="ad-mut">No assistant teacher yet.</p>';
        $("tList").querySelectorAll("[data-del]").forEach(function (b) { b.onclick = function () { if (!confirm("Remove teacher access for " + b.dataset.del + "?")) return; sb.rpc("lq_admin_staff_set", { p_email: b.dataset.del, p_add: false }).then(function (r) { if (r.error) return toast(QA.err(r.error)); toast("Teacher access removed.", true); list(); }); }; });
      });
    };
    $("tAdd").onclick = function () {
      var e = $("tE").value.trim(); if (!e) return toast("Enter the teacher's email.");
      sb.rpc("lq_admin_staff_set", { p_email: e, p_name: $("tN").value.trim(), p_add: true }).then(function (r) { if (r.error) return toast(QA.err(r.error)); toast("Added. They sign in at qaziforextips.com/academy-admin.html with " + e + ".", true); $("tE").value = ""; $("tN").value = ""; list(); });
    };
    list();
  }

  /* ---------- drawer: one student ---------- */
  function openDrawer(html) { $("adDrawerBody").innerHTML = html; var d = $("adDrawer"); d.hidden = false; document.body.style.overflow = "hidden"; requestAnimationFrame(function () { d.classList.add("on"); }); }
  function closeDrawer() { var d = $("adDrawer"); if (!d) return; d.classList.remove("on"); document.body.style.overflow = ""; SEL = null; setTimeout(function () { d.hidden = true; }, 220); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
  function student(uid) {
    SEL = uid;
    sb.rpc("lq_admin_student", { p_user: uid }).then(function (r) {
      if (r.error) return toast(QA.err(r.error));
      var s = r.data.student || {}, A = r.data.attempts || [], row = (D.students || []).filter(function (x) { return x.user_id === uid; })[0] || {};
      var skipped = (D.lectures || []).filter(function (l) { var c = row.cells && row.cells[l.code]; return c && c.st === "missed"; });
      var ph = (s.phone || "").replace(/\D/g, "").replace(/^0/, "92");
      openDrawer('<div class="ad-dh"><span class="ad-av lg" style="--h:' + hue(s.broker_name || "") + '">' + esc(initials(s.broker_name)) + '</span><div><h2>' + esc(s.broker_name) + (s.verified ? ' <span class="ad-vf">' + ic("check") + "</span>" : "") + "</h2><p class=\"ad-mut\">Batch " + s.batch + " · joined " + when(s.created_at) + "</p></div></div>" +
        '<dl class="ad-dl"><div><dt>Account</dt><dd dir="ltr">' + esc(s.account) + "</dd></div><div><dt>Broker</dt><dd>" + esc(s.broker || "—") + "</dd></div><div><dt>WhatsApp</dt><dd dir=\"ltr\">" + (ph ? '<a href="https://wa.me/' + ph + '" target="_blank" rel="noopener">' + esc(s.phone) + "</a>" : "—") + "</dd></div><div><dt>Login</dt><dd>" + esc(s.via === "account" ? "Account number + password" : s.email || "—") + "</dd></div>" +
        (row.google_name && row.google_name !== s.broker_name ? "<div><dt>Portal name</dt><dd>" + esc(row.google_name) + "</dd></div>" : "") + "</dl>" +
        '<div class="ad-status">' + (row.eligible ? '<span class="ad-pill green">Eligible for Advance</span>' : '<span class="ad-pill red">Not eligible for Advance</span>') + '<span class="ad-pill gray">' + (row.basic_fails || 0) + " basic fail" + ((row.basic_fails || 0) === 1 ? "" : "s") + "</span>" +
        (row.cert ? '<a class="ad-pill gold" href="academy-certificate.html?id=' + esc(row.cert) + '" target="_blank" rel="noopener">' + ic("award") + esc(row.cert) + "</a>" : "") + "</div>" +
        (skipped.length ? '<p class="ad-warn">Missed: ' + skipped.map(function (l) { return esc(lecName(l) + " " + l.title_en); }).join(", ") + "</p>" : "") +
        (s.verified ? "" : '<p class="ad-warn">' + ic("clock") + " Not verified yet: this student can log in but cannot open any quiz.</p>") +
        '<div class="ad-acts wrap"><button class="ad-btn ' + (s.verified ? "" : "pri") + '" type="button" id="aV">' + ic("check") + (s.verified ? "Unverify" : "Verify student") + '</button><button class="ad-btn" type="button" id="aE">' + ic("edit") + 'Edit details</button>' +
        '<button class="ad-btn" type="button" id="aP">' + ic("key") + "New password</button>" + '<button class="ad-btn" type="button" id="aL">' + ic("mail") + "Change login</button>" +
        (ROLE === "owner" ? '<button class="ad-btn" type="button" id="aC">' + ic("award") + (row.cert ? "Take back certificate" : "Issue certificate") + "</button>" : "") +
        '<button class="ad-btn ' + (s.blocked ? "" : "danger") + '" type="button" id="aB">' + ic("ban") + (s.blocked ? "Unblock" : "Block") + '</button><button class="ad-btn danger" type="button" id="aR">' + ic("x") + "Remove student</button></div>" +
        "<h3>Quiz control</h3><p class=\"ad-mut\">" + (ROLE === "owner" ? "Mark any quiz pass or fail by hand, give extra time, or let the student take it again." : "Give a student extra time on a quiz. Pass/fail by hand, retake and certificates are only for Dr. Qazi.") + "</p><div class=\"ad-ctl\">" +
        (D.lectures || []).filter(function (l) { return l.nq !== 0; }).map(function (l) {
          var c = (row.cells && row.cells[l.code]) || { st: "none" }, att = A.filter(function (a) { return a.code === l.code; })[0];
          var lab = { pass: "Pass", fail: "Fail", missed: "Missed", working: "Answering", pending: "Open", none: "Not open" }[c.st] + (c.score != null && !c.ovr ? " · " + n1(c.score) + "/" + c.total : "") + (c.ovr ? " (by you)" : "");
          var ext = c.until && new Date(c.until) > new Date();
          return '<div class="ad-cr"><span class="ad-num">' + lecName(l) + '</span><span class="ad-ct"><b>' + esc(l.title_en) + '</b><small><span class="ad-c ' + c.st + '"><span>' + lab + "</span></span>" + (ext ? " · ⏱ till " + when(c.until) : "") + "</small></span>" +
            '<span class="ad-acts">' + (ROLE === "owner" ? '<button class="ad-btn sm" type="button" data-ovr="pass" data-l="' + esc(l.code) + '" title="Mark pass">P</button><button class="ad-btn sm" type="button" data-ovr="fail" data-l="' + esc(l.code) + '" title="Mark fail">F</button>' : "") +
            (c.ovr && ROLE === "owner" ? '<button class="ad-btn sm ghost" type="button" data-ovr="" data-l="' + esc(l.code) + '" title="Remove your mark">' + ic("x") + "</button>" : "") +
            '<button class="ad-btn sm" type="button" data-ext="' + esc(l.code) + '" title="Give extra time">' + ic("clock") + "</button>" +
            (att && ROLE === "owner" ? '<button class="ad-btn sm ghost" type="button" data-reset="' + esc(l.code) + '" title="Delete attempt, take again">' + ic("redo") + "</button>" : "") + "</span></div>";
        }).join("") + "</div>" +
        "<h3>Question details</h3>" + (A.map(function (a) {
          var pct = a.total ? Math.round(100 * a.score / a.total) : 0, ok = pct >= D.pass;
          return '<details class="ad-att"><summary><span class="ad-ring ' + (a.submitted_at ? (ok ? "ok" : "no") : "wip") + '" style="--p:' + pct + '"><b>' + pct + '</b></span><span class="ad-at"><b>' + esc(a.title_en) + "</b><small>" + n1(a.score) + "/" + a.total + " · " + (a.submitted_at ? "submitted " + when(a.submitted_at) : "not submitted") + '</small></span>' + (ROLE === "owner" ? '<button class="ad-btn sm ghost" type="button" data-reset="' + esc(a.code) + '" title="Let them take it again">' + ic("redo") + "</button>" : "") + "</summary><ol>" +
            a.qs.map(function (q) { var cl = q.pts == null ? (q.tries ? "no" : "") : Number(q.pts) >= 1 ? "ok" : "half"; return '<li class="' + cl + '"><span>' + esc(q.q_en) + '</span><small>' + (q.tries ? q.tries + " tr" + (q.tries > 1 ? "ies" : "y") : "not answered") + " · " + (q.pts == null ? "0" : q.pts) + " mark · video " + mmss(q.s) + "</small></li>"; }).join("") + "</ol></details>";
        }).join("") || '<p class="ad-mut">No quiz started yet.</p>'));
      var set = function (o) { o.p_user = uid; sb.rpc("lq_admin_student_set", o).then(function (r) { if (r.error) return toast(QA.err(r.error)); toast("Saved.", true); load(); }); };
      $("aV").onclick = function () { set({ p_verified: !s.verified }); };
      $("aB").onclick = function () { if (!s.blocked && !confirm("Block " + s.broker_name + "? They will not be able to open quizzes.")) return; set({ p_blocked: !s.blocked }); };
      $("aE").onclick = function () {
        var n = prompt("Name exactly as on the broker account:", s.broker_name); if (n == null) return;
        var a = prompt("Broker account number:", s.account); if (a == null) return;
        var br = prompt("Broker name:", s.broker || ""); if (br == null) return;
        var ph = prompt("WhatsApp number:", s.phone || ""); if (ph == null) return;
        var bt = prompt("Batch number:", s.batch); if (bt == null) return;
        set({ p_name: n, p_account: a, p_broker: br, p_phone: ph, p_batch: +bt || null });
      };
      var call = function (fn, args, msg) { args.p_user = uid; sb.rpc(fn, args).then(function (r) { if (r.error) return toast(QA.err(r.error)); toast(msg(r.data || {}), true); load(); setTimeout(function () { student(uid); }, 400); }); };
      if ($("aC")) $("aC").onclick = function () {
        if (row.cert) { if (!confirm("Take back certificate " + row.cert + "? Its verify link will stop working.")) return; return call("lq_admin_cert", { p_issue: false }, function () { return "Certificate taken back."; }); }
        if (!confirm("Issue the Price Action Mastery certificate to " + s.broker_name + " now?")) return;
        call("lq_admin_cert", { p_issue: true }, function (d) { return "Certificate issued: " + d.cert; });
      };
      $("aR").onclick = function () {
        var t = prompt("Remove " + s.broker_name + " from the course? All quiz records and the certificate will be deleted. This cannot be undone.\n\nType the account number " + s.account + " to confirm:"); if (t == null) return;
        if (t.trim() !== String(s.account)) return toast("Account number did not match. Nothing removed.");
        sb.rpc("lq_admin_remove_student", { p_user: uid }).then(function (r) { if (r.error) return toast(QA.err(r.error)); closeDrawer(); toast(s.broker_name + " removed" + (r.data && r.data.login_deleted ? " (login deleted too)." : "."), true); load(); });
      };
      $("adDrawerBody").querySelectorAll("[data-ovr]").forEach(function (b) { b.onclick = function () { var v = b.dataset.ovr || null; call("lq_admin_override", { p_code: b.dataset.l, p_result: v }, function () { return v ? "Marked " + v + "." : "Your mark removed."; }); }; });
      $("adDrawerBody").querySelectorAll("[data-ext]").forEach(function (b) { b.onclick = function () { var h = prompt("Extra time for this student, in hours from now (0 = remove extra time):", "24"); if (h == null) return; call("lq_admin_extend", { p_code: b.dataset.ext, p_hours: +h || 0 }, function (d) { return d.until ? "Open for this student till " + when(d.until) + "." : "Extra time removed."; }); }; });
      if ($("aL")) $("aL").onclick = function () {
        var cur = s.via === "account" ? s.account : (s.email || "");
        var v = prompt("New login for " + s.broker_name + ".\nNow: " + (s.via === "account" ? "account number " + s.account : cur) + "\n\nType a new email, OR the broker account number (then the student logs in with account number + password):", cur); if (v == null || !v.trim() || v.trim() === cur) return;
        sb.auth.getSession().then(function (ss) {
          fetch(FN, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + ss.data.session.access_token }, body: JSON.stringify({ action: "email", user_id: uid, email: v.trim() }) })
            .then(function (r) { return r.json(); }).then(function (d) { if (d.error) return toast(d.error); toast("Login changed to " + (d.via === "account" ? "account number " + v.trim() : d.email) + ". The password stays the same; use New password if needed.", true); closeDrawer(); load(); }).catch(function (x) { toast(String(x)); });
        });
      };
      if ($("aP")) $("aP").onclick = function () {
        var pw = prompt("New password for " + s.broker_name + " (6+ characters). Send it to the student on WhatsApp:"); if (!pw) return;
        sb.auth.getSession().then(function (ss) {
          fetch(FN, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + ss.data.session.access_token }, body: JSON.stringify({ action: "reset", user_id: uid, password: pw }) })
            .then(function (r) { return r.json(); }).then(function (d) { if (d.error) return toast(d.error); toast("Password changed. Login: " + (s.via === "account" ? "account " + s.account : s.email || "email") + " + the new password.", true); });
        });
      };
      $("adDrawerBody").querySelectorAll("[data-reset]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (!confirm("Delete this attempt so the student can take this quiz again (only while it is open)?")) return; sb.rpc("lq_admin_reset_attempt", { p_user: uid, p_code: b.dataset.reset }).then(function (r) { if (r.error) return toast(QA.err(r.error)); toast("Done. They can start again.", true); load(); }); }; });
    });
  }
  function remind(o) {
    var list = (D.students || []).filter(function (s) { var c = s.cells && s.cells[o.code]; return c && (c.st === "pending" || c.st === "working"); });
    openDrawer("<h2>Not submitted yet</h2><p class=\"ad-mut\">" + esc(lecName(o) + " · " + o.title_en) + " · closes " + when(o.closes_at) + "</p><div class=\"ad-rem\">" + list.map(function (s) {
      var ph = (s.phone || "").replace(/\D/g, "").replace(/^0/, "92");
      return '<div class="ad-rr"><span class="ad-av" style="--h:' + hue(s.name) + '">' + esc(initials(s.name)) + "</span><span><b>" + esc(s.name) + '</b><small dir="ltr">' + esc(s.account) + "</small></span>" +
        (ph ? '<a class="ad-btn sm wa" href="https://wa.me/' + ph + "?text=" + encodeURIComponent("Assalam o Alaikum " + s.name + ", aaj ke lecture ka quiz abhi baqi hai. Student Portal par jaa kar band hone se pehle mukammal karein: https://qaziforextips.com/academy-lectures.html") + '" target="_blank" rel="noopener">' + ic("wa") + "Remind</a>" : '<span class="ad-mut">no number</span>') + "</div>";
    }).join("") + "</div>");
  }
  function csv(L) {
    var rows = [["Name", "Account", "Broker", "WhatsApp", "Verified"].concat(L.map(function (l) { return lecName(l) + " " + l.title_en; })).concat(["Basic fails", "Eligible for Advance", "Certificate"])];
    (D.students || []).forEach(function (s) { rows.push([s.name, s.account, s.broker, s.phone, s.verified ? "yes" : "no"].concat(L.map(function (l) { var c = s.cells && s.cells[l.code]; return !c ? "" : c.st === "missed" ? "missed" : c.score == null ? "" : n1(c.score); })).concat([s.basic_fails, s.eligible ? "yes" : "no", s.cert || ""])); });
    var t = rows.map(function (r) { return r.map(function (x) { x = String(x == null ? "" : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(","); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + t], { type: "text/csv" })); a.download = "PAM-batch-" + BATCH + "-results.csv"; a.click();
  }
  gate();
})();
