/* QFT Admin Panel (owner only): every website login, batch students and normal users, with full controls.
   Talks only to the qft-admin Edge Function, which checks that the caller is the owner. Needs academy-core.js (window.QA). Dec 2026 */
(function () {
  var sb = QA.sb, esc = QA.esc, $ = function (id) { return document.getElementById(id); };
  var FN = "https://ndnusskcokveqemgtlml.supabase.co/functions/v1/qft-admin";
  var root = $("adApp"), U = [], TAB = "batch", FIND = "", CHIP = "all", EMAIL = "", LOG = null;
  try { TAB = localStorage.getItem("qa-admin-tab") || "batch"; } catch (e) {}
  var IC = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    grad: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', down: '<path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M15 8l2 2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>', check: '<path d="M20 6 9 17l-5-5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', redo: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    wa: '<path d="M21 12a9 9 0 0 1-13.4 7.9L3 21l1.2-4.4A9 9 0 1 1 21 12z"/>', shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    bar: '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    star: '<path d="m12 2 3 7h7l-5.5 4.5 2 7.5-6.5-4.5L5.5 21l2-7.5L2 9h7z"/>'
  };
  function ic(n, c) { return '<svg class="ad-i' + (c ? " " + c : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || "") + "</svg>"; }
  function when(iso) { if (!iso) return "—"; var d = new Date(iso); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" }) + ", " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
  function ago(iso) { if (!iso) return "never"; var s = (Date.now() - new Date(iso)) / 1000; if (s < 3600) return Math.max(1, Math.round(s / 60)) + " min ago"; if (s < 86400) return Math.round(s / 3600) + " h ago"; if (s < 86400 * 60) return Math.round(s / 86400) + " days ago"; return when(iso).split(",")[0]; }
  function initials(n) { return String(n || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("") || "?"; }
  function hue(s) { var h = 0; s = String(s || ""); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function wa(p) { p = String(p || "").replace(/\D/g, ""); if (!p) return ""; if (p.charAt(0) === "0") p = "92" + p.slice(1); return p; }
  function prov(u) { var p = String(u.provider || ""); return /google/.test(p) && /email/.test(p) ? "Google + Email" : /google/.test(p) ? "Google" : /@pam\.qaziforextips\.com$/.test(u.email) ? "Account no." : "Email"; }
  function realEmail(e) { return e && !/@pam\.qaziforextips\.com$/.test(e); }
  function toast(t, ok) {
    var el = document.createElement("div"); el.className = "ad-toast " + (ok ? "ok" : "no"); el.setAttribute("role", "status"); el.textContent = t;
    document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add("on"); });
    setTimeout(function () { el.classList.remove("on"); setTimeout(function () { el.remove(); }, 300); }, 4500);
  }
  function shell(inner) { root.innerHTML = '<div class="adm">' + inner + "</div>"; }
  function gateCard(title, text, btn) { shell('<div class="ad-gate"><img src="/logo-128.webp" alt="Qazi Forex Tips" width="72" height="72"><p class="ad-kicker">QFT</p><h1>' + title + "</h1><p>" + text + "</p>" + (btn || "") + "</div>"); }

  function call(body) {
    return sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) throw new Error("Please sign in again.");
      return fetch(FN, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + s.data.session.access_token }, body: JSON.stringify(body) });
    }).then(function (r) { return r.json(); }).then(function (d) { if (d.error) throw new Error(d.error); return d; });
  }

  /* ---------- gate: owner only ---------- */
  function gate() {
    sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) return gateCard("Admin Panel", "Sign in on the Teacher Panel first, then open Admin Panel.", '<a class="ad-btn pri lg" href="academy-admin.html">Open Teacher Panel</a>');
      EMAIL = (s.data.session.user && s.data.session.user.email) || "";
      sb.rpc("lq_my_role").then(function (r) {
        if (r.data !== "owner") return gateCard("Owner only", "You are signed in as <b>" + esc(EMAIL) + "</b>. The Admin Panel is only for the owner.", '<a class="ad-btn lg" href="academy-admin.html">Back to Teacher Panel</a>');
        load();
      });
    });
  }
  function load() {
    if (!U.length) gateCard("Admin Panel", "Loading every account…");
    call({ action: "list" }).then(function (d) { U = d.users || []; draw(); }).catch(function (e) {
      /* the login on this device has ended (e.g. signed out elsewhere): clear it here and ask for a fresh sign-in */
      if (/login required|sign in again/i.test(e.message)) return sb.auth.signOut({ scope: "local" }).catch(function () {}).then(function () { gateCard("Please sign in again", "Your login on this device has ended. Sign in on the Teacher Panel, then open Admin Panel again.", '<a class="ad-btn pri lg" href="academy-admin.html">Sign in</a>'); });
      gateCard("Could not load", esc(e.message), '<button class="ad-btn pri lg" type="button" onclick="location.reload()">Try again</button>'); });
  }

  /* ---------- main ---------- */
  function draw() {
    var day = Date.now() - 864e5, bat = U.filter(function (u) { return u.pam; }), nor = U.filter(function (u) { return !u.pam; });
    var K = { all: U.length, bat: bat.length, nor: nor.length, today: U.filter(function (u) { return new Date(u.created) > day; }).length, act: U.filter(function (u) { return u.last && new Date(u.last) > Date.now() - 7 * 864e5; }).length, blk: U.filter(function (u) { return u.banned; }).length };
    var kc = function (i, l, v, s, c) { return '<div class="ad-kpi ' + (c || "") + '"><span class="ad-kic">' + ic(i) + '</span><div><p class="ad-kl">' + l + '</p><p class="ad-kv">' + v + '</p><p class="ad-ks">' + s + "</p></div></div>"; };
    shell('<header class="ad-top"><div class="ad-brand"><img src="/logo-128.webp" alt="" width="40" height="40"><div><p class="ad-kicker">Qazi Forex Tips</p><h1>Admin Panel</h1></div></div>' +
      '<div class="ad-tools"><a class="ad-btn" href="qft-stats.html">' + ic("bar") + 'QFT Stats</a><a class="ad-btn" href="qft-notify-admin.html">' + ic("send") + 'Notifications</a><a class="ad-btn" href="qft-ads-admin.html">' + ic("bar") + 'Ads</a><a class="ad-btn" href="academy-admin.html">' + ic("grad") + 'Teacher Panel</a><button class="ad-btn" type="button" id="qaAdd">' + ic("plus") + 'Add user</button>' +
      '<button class="ad-btn" type="button" id="qaRe" title="Refresh">' + ic("redo") + '</button><button class="ad-btn ghost" type="button" id="qaOut" title="' + esc(EMAIL) + '">' + ic("out") + "</button></div></header>" +
      '<div class="ad-kpis">' + kc("users", "All accounts", K.all, K.act + " active in 7 days") + kc("grad", "Batch students", K.bat, "PAM batches") + kc("user", "Website users", K.nor, "chart, portal, app") +
      kc("star", "New in 24 h", K.today, "sign-ups", "gold") + kc("ban", "Blocked", K.blk, "cannot log in", K.blk ? "warn" : "ok") + "</div>" +
      '<div id="qaNet" class="ad-card qa-net"><p class="ad-mut">Server data: loading…</p></div>' +
      '<nav class="ad-tabs" role="tablist">' + [["batch", "grad", "Batch students (" + K.bat + ")"], ["users", "user", "Website users (" + K.nor + ")"], ["log", "list", "Activity log"]].map(function (t) {
        return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (TAB === t[0]) + '">' + ic(t[1]) + t[2] + "</button>"; }).join("") + "</nav>" +
      '<div id="adBody"></div><div id="adDrawer" class="ad-drawer" hidden><div class="ad-scrim" data-close></div><aside class="ad-panel" role="dialog" aria-modal="true" aria-label="Account details"><button class="ad-x" type="button" data-close aria-label="Close">' + ic("x") + '</button><div id="adDrawerBody"></div></aside></div>');
    root.querySelectorAll("[data-tab]").forEach(function (b) { b.onclick = function () { TAB = b.dataset.tab; CHIP = "all"; try { localStorage.setItem("qa-admin-tab", TAB); } catch (e) {} draw(); }; });
    root.querySelectorAll("[data-close]").forEach(function (b) { b.onclick = closeDrawer; });
    $("qaRe").onclick = function () { LOG = null; load(); };
    $("qaOut").onclick = function () { sb.auth.signOut({ scope: "local" }).then(function () { location.href = "academy-admin.html"; }); };
    $("qaAdd").onclick = addUser;
    netCard();
    if (TAB === "log") logTab(); else listTab();
  }

  /* ---------- server data counter: what the Oracle feed server sent out (counts against the free 10 TB a month) ---------- */
  var NET = null;
  function gbs(b) { return b >= 1e12 ? (b / 1e12).toFixed(2) + " TB" : b >= 1e9 ? (b / 1e9).toFixed(2) + " GB" : (b / 1e6).toFixed(0) + " MB"; }
  function netCard() {
    var el = $("qaNet"); if (!el) return;
    var show = function (d) { el = $("qaNet"); if (!el) return; if (!d || !d.ok) { el.innerHTML = '<p class="ad-mut">Server data: could not reach the feed server.</p>'; return; }
      var pct = d.monthTx / d.limit * 100, est = d.since !== (d.today ? d.days[d.days.length - 1].d : "") && d.estMonthTx ? d.estMonthTx : (d.boot ? d.boot.perMonth : null), ep = est ? est / d.limit * 100 : 0, warn = ep >= 80 ? "red" : ep >= 50 ? "gold" : "green";
      var days = (d.days || []).slice(-30), mx = Math.max.apply(null, days.map(function (x) { return x.tx; }).concat([1]));
      el.innerHTML = '<div class="qa-nh"><div><p class="ad-kicker">Server data (Oracle free 10 TB / month)</p><h3>' + gbs(d.monthTx) + ' <small>used in ' + esc(d.month) + " · " + pct.toFixed(pct < 1 ? 2 : 1) + '%</small></h3>' +
        '<p class="ad-mut">Today ' + gbs((d.today && d.today.tx) || 0) + " · month-end estimate " + (est ? gbs(est) + " (" + ep.toFixed(ep < 1 ? 2 : 1) + "%)" : "—") + " · live chart users now " + d.clients + " · counting since " + esc(d.since) + '</p>' +
        (d.boot ? '<p class="ad-mut">Since the server started (' + d.boot.days.toFixed(1) + " days): " + gbs(d.boot.tx) + " sent → about <b>" + gbs(d.boot.perMonth) + "</b> a month at this rate</p>" : "") + '</div>' +
        '<span class="ad-pill ' + warn + '">' + (ep >= 80 ? "Near the limit" : ep >= 50 ? "Watch" : "Safe") + '</span></div>' +
        '<div class="qa-bar"><i style="width:' + Math.min(100, pct).toFixed(2) + '%"></i></div>' +
        (days.length ? '<div class="qa-days" aria-label="Data sent per day, last 30 days">' + days.map(function (x) { return '<span title="' + esc(x.d) + ": " + gbs(x.tx) + " sent · peak " + x.peak + ' users"><i style="height:' + Math.max(2, Math.round(x.tx / mx * 100)) + '%"></i></span>'; }).join("") + "</div>" : "") +
        '<p class="ad-mut qa-nf">Measured on the server\'s network card once a minute (everything the server sends). The free limit is 10 TB; the server warns well before it.</p>'; };
    if (NET && Date.now() - NET.t < 60000) return show(NET.d);
    fetch("https://feed.qaziforextips.com/__traffic", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) { NET = { t: Date.now(), d: d }; show(d); }).catch(function () { show(null); });
  }

  function listTab() {
    var isB = TAB === "batch", base = U.filter(function (u) { return isB ? u.pam : !u.pam; }), f = FIND.toLowerCase().trim();
    var week = Date.now() - 7 * 864e5;
    var chips = isB ? [["all", "All"], ["wait", "Not verified", function (u) { return !u.pam.verified; }], ["pblk", "Blocked in batch", function (u) { return u.pam.blocked; }], ["ban", "Login blocked", function (u) { return u.banned; }], ["acc", "Account-no. login", function (u) { return prov(u) === "Account no."; }]]
      : [["all", "All"], ["new", "New 7 days", function (u) { return new Date(u.created) > week; }], ["g", "Google", function (u) { return /google/.test(u.provider); }], ["e", "Email", function (u) { return !/google/.test(u.provider); }], ["nc", "Not confirmed", function (u) { return !u.confirmed; }], ["ph", "Has mobile", function (u) { return !!u.phone; }], ["ban", "Blocked", function (u) { return u.banned; }]];
    var chipFn = (chips.filter(function (c) { return c[0] === CHIP; })[0] || chips[0])[2];
    var rows = base.filter(function (u) {
      if (chipFn && !chipFn(u)) return false;
      if (!f) return true;
      return (u.name + " " + u.email + " " + u.phone + " " + u.city + " " + (u.pam ? u.pam.name + " " + u.pam.account + " B" + u.pam.batch : "")).toLowerCase().indexOf(f) >= 0;
    });
    var batches = isB ? Array.from(new Set(base.map(function (u) { return u.pam.batch; }))).sort(function (a, b) { return b - a; }) : [];
    var html = '<div class="ad-card"><div class="ad-bar"><label class="ad-search">' + ic("search") + '<input id="qaFind" type="search" placeholder="Search name, email, mobile' + (isB ? ", account, B66" : ", city") + '" value="' + esc(FIND) + '"></label>' +
      '<div class="ad-chips">' + chips.map(function (c) { var n = c[2] ? base.filter(c[2]).length : base.length; return '<button type="button" data-chip="' + c[0] + '" aria-pressed="' + (CHIP === c[0]) + '">' + c[1] + " <span>" + n + "</span></button>"; }).join("") + "</div>" +
      '<button class="ad-btn" type="button" id="qaCsv">' + ic("down") + "CSV</button></div>" +
      (isB && batches.length ? '<p class="ad-mut qa-bl">Batches: ' + batches.map(function (b) { return '<button type="button" class="qa-bt" data-b="' + b + '">B' + b + " · " + base.filter(function (u) { return u.pam.batch === b; }).length + "</button>"; }).join(" ") + "</p>" : "");
    if (!rows.length) html += '<div class="ad-empty"><h3>No match</h3><p>Try another search or filter.</p></div>';
    else {
      var show = rows.slice(0, 400);
      html += '<div class="ad-tw"><table class="ad-t qa-t"><thead><tr><th class="stk">Account</th>' + (isB ? "<th>Batch</th><th>Broker account</th>" : "") + "<th>Mobile</th><th>Login</th><th>Joined</th><th>Last login</th><th>Status</th></tr></thead><tbody>" +
        show.map(function (u) {
          var nm = (isB && u.pam.name) || u.name || u.email.split("@")[0];
          var st = u.banned ? '<span class="ad-pill red">' + ic("ban") + "Blocked</span>" : isB && u.pam.blocked ? '<span class="ad-pill gray">Blocked in batch</span>' : isB && !u.pam.verified ? '<span class="ad-pill blue">Not verified</span>' : !u.confirmed ? '<span class="ad-pill gray">Email not confirmed</span>' : '<span class="ad-pill green">Active</span>';
          return '<tr class="' + (u.banned ? "blk" : "") + '"><td class="stk"><button class="ad-who" type="button" data-u="' + u.id + '"><span class="ad-av" style="--h:' + hue(nm) + '">' + esc(initials(nm)) + '</span><span><b>' + esc(nm) + (u.role ? ' <span class="ad-pill gold">' + esc(u.role) + "</span>" : "") + '</b><small dir="ltr">' + esc(realEmail(u.email) ? u.email : "no email") + "</small></span></button></td>" +
            (isB ? "<td>B" + u.pam.batch + '</td><td dir="ltr">' + esc(u.pam.account) + "</td>" : "") +
            '<td dir="ltr">' + (u.phone ? '<a href="https://wa.me/' + wa(u.phone) + '" target="_blank" rel="noopener">' + esc(u.phone) + "</a>" : '<span class="ad-mut">—</span>') + "</td>" +
            "<td>" + prov(u) + '</td><td title="' + esc(when(u.created)) + '">' + ago(u.created) + '</td><td title="' + esc(when(u.last)) + '">' + ago(u.last) + "</td><td>" + st + "</td></tr>";
        }).join("") + "</tbody></table></div>" + (rows.length > show.length ? '<p class="ad-mut">Showing 400 of ' + rows.length + ". Search to narrow down.</p>" : "");
    }
    $("adBody").innerHTML = html + "</div>";
    var fi = $("qaFind"); fi.oninput = function () { FIND = this.value; var p = this.selectionStart; listTab(); var n = $("qaFind"); n.focus(); n.setSelectionRange(p, p); };
    $("adBody").querySelectorAll("[data-chip]").forEach(function (b) { b.onclick = function () { CHIP = b.dataset.chip; listTab(); }; });
    $("adBody").querySelectorAll("[data-b]").forEach(function (b) { b.onclick = function () { FIND = "B" + b.dataset.b; listTab(); }; });
    $("adBody").querySelectorAll("[data-u]").forEach(function (b) { b.onclick = function () { detail(b.dataset.u); }; });
    $("qaCsv").onclick = function () { csv(rows, isB); };
  }

  function csv(rows, isB) {
    var head = ["Name", "Email", "Mobile", "City", "Login", "Joined", "Last login", "Status"].concat(isB ? ["Batch", "Broker name", "Account", "Verified"] : []);
    var lines = [head].concat(rows.map(function (u) { return [u.name, realEmail(u.email) ? u.email : "", u.phone, u.city, prov(u), u.created, u.last || "", u.banned ? "Blocked" : "Active"].concat(isB ? [u.pam.batch, u.pam.name, u.pam.account, u.pam.verified ? "yes" : "no"] : []); }));
    var txt = "\ufeff" + lines.map(function (r) { return r.map(function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/csv" })); a.download = "qft-" + (isB ? "batch-students" : "website-users") + "-" + new Date().toISOString().slice(0, 10) + ".csv"; a.click();
  }

  /* ---------- one account ---------- */
  function openDrawer(html) { $("adDrawerBody").innerHTML = html; var d = $("adDrawer"); d.hidden = false; document.body.style.overflow = "hidden"; requestAnimationFrame(function () { d.classList.add("on"); }); }
  function closeDrawer() { var d = $("adDrawer"); if (!d) return; d.classList.remove("on"); document.body.style.overflow = ""; setTimeout(function () { d.hidden = true; }, 220); }
  function detail(uid) {
    var row = U.filter(function (u) { return u.id === uid; })[0] || {};
    openDrawer('<p class="ad-mut">Loading…</p>');
    call({ action: "get", user_id: uid }).then(function (d) {
      var u = d.user, p = d.pam, nm = (p && p.broker_name) || u.name || u.email.split("@")[0], ph = u.phone || (p && p.phone) || "";
      var ids = (d.identities || []).map(function (i) { return i.provider === "google" ? "Google (" + esc(i.email) + ")" : "Email + password"; }).join(", ") || prov(u);
      var lg = (d.log || []).map(function (l) { return "<li><b>" + esc(l.action) + "</b> · " + when(l.ts) + (l.detail && l.detail.to ? " · → " + esc(l.detail.to) : "") + "</li>"; }).join("");
      openDrawer('<div class="ad-dh"><span class="ad-av lg" style="--h:' + hue(nm) + '">' + esc(initials(nm)) + '</span><div><h2>' + esc(nm) + "</h2><p class=\"ad-mut\">" + (p ? "Batch " + p.batch + " student" : "Website user") + " · joined " + when(u.created) + "</p></div></div>" +
        (u.banned ? '<p class="ad-warn">' + ic("ban") + " Blocked till " + when(u.banned) + ". This person cannot log in.</p>" : "") +
        '<dl class="ad-dl"><div><dt>Login email</dt><dd dir="ltr">' + esc(realEmail(u.email) ? u.email : "account number " + u.email.split("@")[0]) + "</dd></div>" +
        "<div><dt>Name</dt><dd>" + esc(u.name || "—") + '</dd></div><div><dt>Mobile</dt><dd dir="ltr">' + (ph ? '<a href="https://wa.me/' + wa(ph) + '" target="_blank" rel="noopener">' + esc(ph) + "</a>" : "—") + "</dd></div>" +
        "<div><dt>City</dt><dd>" + esc(u.city || (d.profile && d.profile.city) || "—") + "</dd></div><div><dt>Signs in with</dt><dd>" + ids + "</dd></div>" +
        "<div><dt>Last login</dt><dd>" + when(u.last) + "</dd></div><div><dt>Email confirmed</dt><dd>" + (u.confirmed ? "Yes" : "No") + "</dd></div>" +
        (row.role ? "<div><dt>Role</dt><dd>" + esc(row.role) + "</dd></div>" : "") + "</dl>" +
        (p ? '<h3>Batch record</h3><dl class="ad-dl"><div><dt>Broker name</dt><dd>' + esc(p.broker_name) + '</dd></div><div><dt>Broker account</dt><dd dir="ltr">' + esc(p.account) + "</dd></div><div><dt>Broker</dt><dd>" + esc(p.broker || "—") + "</dd></div><div><dt>Verified</dt><dd>" + (p.verified ? "Yes" : "No") + (p.blocked ? " · blocked in batch" : "") + "</dd></div>" + (d.cert ? '<div><dt>Certificate</dt><dd><a href="academy-certificate.html?id=' + esc(d.cert) + '" target="_blank" rel="noopener">' + esc(d.cert) + "</a></dd></div>" : "") + '</dl><p class="ad-mut">Quiz marks, verify and certificates: <a href="academy-admin.html">Teacher Panel</a>.</p>' : "") +
        '<h3>Edit details</h3><form id="qaEd" class="qa-ed"><label>Name<input class="ad-in" name="name" maxlength="40" value="' + esc(u.name) + '"></label><label>Mobile / WhatsApp<input class="ad-in" name="phone" maxlength="20" dir="ltr" inputmode="tel" value="' + esc(ph) + '"></label><label>City<input class="ad-in" name="city" maxlength="30" value="' + esc(u.city || "") + '"></label><button class="ad-btn pri" type="submit">' + ic("check") + "Save</button></form>" +
        '<h3>Login & access</h3><div class="ad-acts wrap"><button class="ad-btn" type="button" id="qaPw">' + ic("key") + "New password</button>" +
        (realEmail(u.email) ? '<button class="ad-btn" type="button" id="qaRc">' + ic("send") + "Send reset email</button>" : "") +
        '<button class="ad-btn" type="button" id="qaEm">' + ic("mail") + "Change login</button>" +
        (ph ? '<a class="ad-btn" href="https://wa.me/' + wa(ph) + '" target="_blank" rel="noopener">' + ic("wa") + "WhatsApp</a>" : "") + "</div>" +
        (row.role ? '<p class="ad-mut">' + ic("shield") + " Teacher/owner logins cannot be blocked or deleted here.</p>" :
          '<h3>Danger zone</h3><div class="ad-acts wrap">' + (u.banned ? '<button class="ad-btn" type="button" data-ban="0">' + ic("check") + "Unblock</button>" :
            '<button class="ad-btn danger" type="button" data-ban="24">' + ic("ban") + 'Block 24 h</button><button class="ad-btn danger" type="button" data-ban="168">' + ic("ban") + 'Block 7 days</button><button class="ad-btn danger" type="button" data-ban="-1">' + ic("ban") + "Block forever</button>") +
          '<button class="ad-btn danger" type="button" id="qaDel">' + ic("trash") + "Delete account</button></div>") +
        (lg ? '<h3>Admin changes on this account</h3><ul class="qa-lg">' + lg + "</ul>" : "") +
        '<p class="ad-mut qa-id" dir="ltr">ID ' + esc(u.id) + "</p>");
      var done = function (msg) { toast(msg, true); call({ action: "list" }).then(function (r) { U = r.users || []; LOG = null; var keep = $("adDrawer") && !$("adDrawer").hidden; draw(); if (keep) detail(uid); }); };
      var fail = function (e) { toast(e.message || String(e)); };
      $("qaEd").onsubmit = function (e) { e.preventDefault(); var f = this; call({ action: "profile", user_id: uid, name: f.name.value, phone: f.phone.value, city: f.city.value }).then(function () { done("Details saved."); }).catch(fail); };
      $("qaPw").onclick = function () { var pw = prompt("New password for " + nm + " (6+ characters).\nSend it to them on WhatsApp yourself:"); if (!pw) return; call({ action: "password", user_id: uid, password: pw }).then(function () { done("Password changed. Login: " + (realEmail(u.email) ? u.email : "account " + u.email.split("@")[0]) + " + new password."); }).catch(fail); };
      if ($("qaRc")) $("qaRc").onclick = function () { if (!confirm("Send a password reset email to " + u.email + "?")) return; call({ action: "recover", user_id: uid }).then(function () { done("Reset email sent to " + u.email + "."); }).catch(fail); };
      $("qaEm").onclick = function () { var cur = realEmail(u.email) ? u.email : u.email.split("@")[0]; var v = prompt("New login for " + nm + ".\nNow: " + cur + "\n\nType a new email, OR a broker account number (then they log in with account number + password). The password stays the same.", cur); if (v == null || !v.trim() || v.trim() === cur) return; call({ action: "email", user_id: uid, email: v.trim() }).then(function (r) { done("Login changed to " + r.email.replace("@pam.qaziforextips.com", " (account number)") + "."); }).catch(fail); };
      root.querySelectorAll("[data-ban]").forEach(function (b) { b.onclick = function () { var h = +b.dataset.ban; if (h && !confirm((h < 0 ? "Block " + nm + " forever?" : "Block " + nm + " for " + (h === 24 ? "24 hours" : "7 days") + "?") + " They will not be able to log in.")) return; call({ action: "ban", user_id: uid, hours: h }).then(function () { done(h ? "Blocked." : "Unblocked."); }).catch(fail); }; });
      if ($("qaDel")) $("qaDel").onclick = function () {
        var t = prompt("DELETE " + nm + "?\nTheir login, profile, saved drawings/settings" + (p ? ", batch record, quiz marks and certificate" : "") + " will be removed. This cannot be undone.\n\nType the login email to confirm:\n" + u.email); if (t == null) return;
        call({ action: "delete", user_id: uid, confirm: t }).then(function () { closeDrawer(); done(nm + " deleted."); }).catch(fail); };
    }).catch(function (e) { openDrawer('<p class="ad-warn">' + esc(e.message) + "</p>"); });
  }

  function addUser() {
    openDrawer('<div class="ad-dh"><span class="ad-av lg" style="--h:40">' + ic("plus") + '</span><div><h2>Add user</h2><p class="ad-mut">Makes a login that works at once (no confirmation email).</p></div></div>' +
      '<form id="qaNew" class="qa-ed"><label>Email, or broker account number<input class="ad-in" name="email" required dir="ltr" autocomplete="off"></label><label>Password (6+ characters)<input class="ad-in" name="pw" type="text" minlength="6" required autocomplete="off"></label>' +
      '<label>Name<input class="ad-in" name="name" maxlength="40"></label><label>Mobile / WhatsApp<input class="ad-in" name="phone" maxlength="20" dir="ltr" inputmode="tel"></label><button class="ad-btn pri" type="submit">' + ic("plus") + "Create login</button></form>" +
      '<p class="ad-mut">To put a student in a batch, they still join with the batch code on the lectures page, or use the Teacher Panel.</p>');
    $("qaNew").onsubmit = function (e) { e.preventDefault(); var f = this; call({ action: "create", email: f.email.value, password: f.pw.value, name: f.name.value, phone: f.phone.value }).then(function (r) {
      toast("Login created: " + r.email.replace("@pam.qaziforextips.com", " (account number)"), true); closeDrawer(); load(); }).catch(function (x) { toast(x.message); }); };
  }

  /* ---------- activity log ---------- */
  function logTab() {
    $("adBody").innerHTML = '<div class="ad-card"><p class="ad-mut">Loading…</p></div>';
    (LOG ? Promise.resolve(LOG) : call({ action: "log" }).then(function (d) { LOG = d.log || []; return LOG; })).then(function (L) {
      var nameOf = function (id) { var u = U.filter(function (x) { return x.id === id; })[0]; return u ? (u.pam && u.pam.name) || u.name || u.email : "deleted account"; };
      $("adBody").innerHTML = '<div class="ad-card"><h3>Every change made in the Admin Panel</h3><p class="ad-mut">Newest first, last 300.</p>' + (L.length ? '<div class="ad-tw"><table class="ad-t qa-t"><thead><tr><th>When</th><th>Action</th><th>Account</th><th>Details</th><th>By</th></tr></thead><tbody>' +
        L.map(function (l) { var dt = l.detail || {}, s = Object.keys(dt).filter(function (k) { return dt[k] != null && dt[k] !== ""; }).map(function (k) { return k + ": " + dt[k]; }).join(" · ");
          return "<tr><td>" + when(l.ts) + "</td><td><b>" + esc(l.action) + "</b></td><td>" + (l.target ? '<button class="ad-link" type="button" data-u="' + l.target + '">' + esc(nameOf(l.target)) + "</button>" : "—") + "</td><td>" + esc(s) + "</td><td>" + esc(l.actor_email || "") + "</td></tr>"; }).join("") +
        "</tbody></table></div>" : '<div class="ad-empty"><h3>No changes yet</h3><p>Block, password, login, edit and delete actions will appear here.</p></div>') + "</div>";
      $("adBody").querySelectorAll("[data-u]").forEach(function (b) { if (U.some(function (u) { return u.id === b.dataset.u; })) b.onclick = function () { detail(b.dataset.u); }; else b.disabled = true; });
    }).catch(function (e) { $("adBody").innerHTML = '<div class="ad-card"><p class="ad-warn">' + esc(e.message) + "</p></div>"; });
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
  gate();
})();
