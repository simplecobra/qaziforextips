/* QFT Academy: teacher's admin panel for PAM lecture quizzes. Needs academy-core.js (window.QA). Dec 2026 */
(function () {
  var sb = QA.sb, esc = QA.esc, $ = function (id) { return document.getElementById(id); };
  var FN = "https://ndnusskcokveqemgtlml.supabase.co/functions/v1/pam-auth";
  var root = $("adApp"), D = null, BATCH = null, FILTER = "", SEL = null;
  try { BATCH = +localStorage.getItem("lq-admin-batch") || null; } catch (e) {}

  function n1(x) { x = Number(x) || 0; return Math.round(x * 10) / 10; }
  function mmss(s) { s = s | 0; return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function when(iso) { if (!iso) return "—"; var d = new Date(iso); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
  function local(iso) { if (!iso) return ""; var d = new Date(iso), p = function (n) { return String(n).padStart(2, "0"); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T" + p(d.getHours()) + ":" + p(d.getMinutes()); }
  function note(t, ok) { var m = $("adMsg"); m.hidden = false; m.className = "ac-msg " + (ok ? "ok" : "no"); m.textContent = t; clearTimeout(note.t); note.t = setTimeout(function () { m.hidden = true; }, 5000); }
  function lecName(l) { return l.stage === "final" ? "FINAL" : ({ basic: "L", advance: "A", strategy: "S" }[l.stage] || "") + l.ord; }

  function gate() {
    sb.auth.getSession().then(function (s) {
      if (!s.data || !s.data.session) { root.innerHTML = '<div class="ac-card"><h2>Teacher panel</h2><p>Please <a href="academy.html?next=/academy-admin.html">log in</a> with your teacher account.</p></div>'; return; }
      sb.rpc("lq_is_admin").then(function (r) {
        if (r.data !== true) { root.innerHTML = '<div class="ac-card"><h2>Teacher panel</h2><div class="ac-msg no">This account is not a teacher account.</div></div>'; return; }
        load();
      });
    });
  }
  function load() {
    sb.rpc("lq_admin_students", { p_batch: BATCH || 0 }).then(function (r) {
      if (r.error) return note(QA.err(r.error));
      D = r.data;
      if (!BATCH) { var bs = (D.batches || []).filter(Boolean).sort(function (a, b) { return b - a; }); if (bs.length) { BATCH = bs[0]; return load(); } }
      render();
    });
  }
  function cell(c, l) {
    if (!c) return "<td></td>";
    var t = { pass: n1(c.score) + "", fail: n1(c.score) + "", working: n1(c.score) + "…", missed: "✗", pending: "·", none: "" }[c.st];
    return '<td class="c ' + c.st + '" title="' + esc(lecName(l) + " " + l.title_en + ": " + c.st) + '">' + t + "</td>";
  }
  function render() {
    var L = D.lectures || [], S = (D.students || []).filter(function (s) { var f = FILTER.toLowerCase(); return !f || (s.name + " " + s.account + " " + (s.phone || "") + " " + (s.email || "")).toLowerCase().indexOf(f) >= 0; });
    var openL = L.filter(function (l) { return l.opens_at && new Date(l.opens_at) <= new Date() && new Date(l.closes_at) > new Date(); });
    var notDone = openL.length ? (D.students || []).filter(function (s) { var c = s.cells && s.cells[openL[0].code]; return c && (c.st === "pending" || c.st === "working"); }) : [];
    var bs = (D.batches || []).filter(Boolean).sort(function (a, b) { return b - a; });
    root.innerHTML =
      '<div class="ac-card"><div class="ac-head"><h2>Teacher panel · PAM lecture quizzes</h2><div class="ad-row">' +
      '<label>Batch <select id="adBatch">' + bs.map(function (b) { return "<option" + (b === BATCH ? " selected" : "") + ">" + b + "</option>"; }).join("") + "</select></label>" +
      '<button class="btn sm" type="button" id="adNewBatch">+ New batch code</button></div></div>' +
      '<p class="ac-muted">Batch code: <b dir="ltr">' + esc((D.codes || []).join(", ") || "—") + "</b> · Students: <b>" + (D.students || []).length + "</b> · Pass mark: " + D.pass + "% · " + D.max_fails + " failed/missed basic quizzes = not eligible for Advance.</p>" +
      (openL.length ? '<p class="ad-open">Open now: <b>' + esc(lecName(openL[0]) + " " + openL[0].title_en) + "</b> (closes " + when(openL[0].closes_at) + ") · not submitted yet: <b>" + notDone.length + "</b>" +
        (notDone.length ? ' <button class="link" type="button" id="adNotDone">show list</button>' : "") + "</p>" : "") +
      '<div id="adMsg" class="ac-msg" hidden></div></div>' +
      '<div class="ac-card"><div class="ac-head"><h2>Students</h2><div class="ad-row"><input id="adFind" placeholder="Search name / account / phone" value="' + esc(FILTER) + '"><button class="btn sm" type="button" id="adCsv">Download CSV</button></div></div>' +
      '<div class="ad-scroll"><table class="ad-t"><thead><tr><th>Name (as on broker)</th><th>Account</th>' + L.map(function (l) { return '<th title="' + esc(l.title_en) + '">' + lecName(l) + "</th>"; }).join("") + "<th>Basic fails</th><th>Advance</th><th>Certificate</th></tr></thead><tbody>" +
      S.map(function (s) {
        return '<tr data-u="' + s.user_id + '"' + (s.blocked ? ' class="blk"' : "") + '><td><button class="link" type="button" data-u="' + s.user_id + '">' + esc(s.name) + "</button>" + (s.verified ? ' <span class="lq-ok" title="verified">✓</span>' : ' <small class="ad-pend">verify</small>') + "</td><td dir=\"ltr\">" + esc(s.account) + "</td>" +
          L.map(function (l) { return cell(s.cells && s.cells[l.code], l); }).join("") + '<td class="' + (s.basic_fails ? "no" : "") + '">' + s.basic_fails + "</td><td>" + (s.eligible ? '<span class="lq-ok">Eligible</span>' : '<b class="no">Not eligible</b>') + "</td><td>" + (s.cert ? '<a href="academy-certificate.html?id=' + esc(s.cert) + '" target="_blank" rel="noopener">' + esc(s.cert) + "</a>" : "") + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="ac-muted">Green = pass, red = fail, ✗ = missed (counts as fail), … = still answering, · = open but not started.</p></div>' +
      '<div class="ac-card" id="adDetail" hidden></div>' +
      '<div class="ac-card"><h2>Quiz schedule for batch ' + BATCH + '</h2><p class="ac-muted">Set when each lecture quiz opens (your local time). It stays open for the hours shown (48 by default). Leave empty = not scheduled.</p>' +
      '<div class="ad-row" style="margin:8px 0 12px"><b>Quick fill:</b> one lecture a day from <input type="date" id="qfDate"> at <input type="time" id="qfTime" value="17:30"> for <select id="qfStage"><option value="basic">Basic</option><option value="advance">Advance</option><option value="strategy">Strategies</option></select> <label><input type="checkbox" id="qfSun"> skip Sundays</label> <button class="btn sm" type="button" id="qfGo">Fill dates</button></div><div class="ad-scroll"><table class="ad-t ad-sch"><thead><tr><th>#</th><th>Lecture</th><th>Questions</th><th>Opens</th><th>Hours</th><th></th><th>Report</th></tr></thead><tbody>' +
      L.map(function (l) {
        return '<tr data-code="' + esc(l.code) + '"><td>' + lecName(l) + "</td><td>" + esc(l.title_en) + ' <a href="https://youtu.be/' + esc(l.video) + '" target="_blank" rel="noopener">▶</a></td><td>' + (l.stage === "final" ? l.gives + " of " + l.nq : l.nq) + '</td><td><input type="datetime-local" value="' + local(l.opens_at) + '"></td><td><input type="number" min="1" max="720" value="' + (l.opens_at ? Math.round((new Date(l.closes_at) - new Date(l.opens_at)) / 36e5) : (l.stage === "final" ? 72 : 48)) + '" style="width:70px"></td>' +
          '<td><button class="btn sm" type="button" data-act="save">Save</button> <button class="link" type="button" data-act="clear">clear</button></td><td><button class="link" type="button" data-act="stats">hard questions</button></td></tr>';
      }).join("") + "</tbody></table></div></div>";

    $("adBatch").onchange = function () { BATCH = +this.value; try { localStorage.setItem("lq-admin-batch", BATCH); } catch (e) {} SEL = null; load(); };
    $("adNewBatch").onclick = function () {
      var b = prompt("New batch number (e.g. 67):"); if (!b || !/^\d+$/.test(b)) return;
      sb.rpc("lq_admin_new_batch", { p_batch: +b }).then(function (r) { if (r.error) return note(QA.err(r.error)); note("Batch " + b + " code: " + r.data.code, true); BATCH = +b; load(); });
    };
    var fi = $("adFind"); fi.oninput = function () { FILTER = this.value; var p = this.selectionStart; render(); var n = $("adFind"); n.focus(); n.setSelectionRange(p, p); };
    $("adCsv").onclick = function () { csv(L); };
    if ($("adNotDone")) $("adNotDone").onclick = function () {
      detail('<h2>Not submitted yet: ' + esc(openL[0].title_en) + "</h2><ul>" + notDone.map(function (s) {
        var ph = (s.phone || "").replace(/\D/g, "").replace(/^0/, "92");
        return "<li>" + esc(s.name) + " · " + esc(s.account) + (ph ? ' · <a href="https://wa.me/' + ph + "?text=" + encodeURIComponent("Assalam o Alaikum " + s.name + ", aaj ke lecture ka quiz abhi baqi hai. Student Portal par jaa kar 48 ghante ke andar mukammal karein: https://qaziforextips.com/academy-lectures.html") + '" target="_blank" rel="noopener">WhatsApp reminder</a>' : "") + "</li>";
      }).join("") + "</ul>");
    };
    root.querySelectorAll(".ad-t button.link[data-u]").forEach(function (b) { b.onclick = function () { student(b.dataset.u); }; });
    root.querySelectorAll(".ad-sch tr[data-code]").forEach(function (tr) {
      var code = tr.dataset.code, ins = tr.querySelectorAll("input");
      tr.querySelector('[data-act="save"]').onclick = function () {
        if (!ins[0].value) return note("Pick a date and time first.");
        sb.rpc("lq_admin_schedule", { p_batch: BATCH, p_code: code, p_opens: new Date(ins[0].value).toISOString(), p_hours: +ins[1].value || 48 }).then(function (r) { if (r.error) return note(QA.err(r.error)); note("Saved.", true); load(); });
      };
      tr.querySelector('[data-act="clear"]').onclick = function () { sb.rpc("lq_admin_schedule", { p_batch: BATCH, p_code: code, p_opens: null }).then(function (r) { if (r.error) return note(QA.err(r.error)); load(); }); };
      tr.querySelector('[data-act="stats"]').onclick = function () { stats(code); };
    });
    $("qfGo").onclick = function () {
      var d = $("qfDate").value, tm = $("qfTime").value || "17:30", stg = $("qfStage").value; if (!d) return note("Pick the first date.");
      var list = L.filter(function (l) { return l.stage === stg; }), day = new Date(d + "T" + tm), jobs = [];
      list.forEach(function (l) { if ($("qfSun").checked) while (day.getDay() === 0) day.setDate(day.getDate() + 1); jobs.push({ p_batch: BATCH, p_code: l.code, p_opens: day.toISOString(), p_hours: 48 }); day = new Date(day.getTime()); day.setDate(day.getDate() + 1); });
      if (!confirm("Set " + jobs.length + " " + stg + " lecture dates for batch " + BATCH + "?")) return;
      Promise.all(jobs.map(function (j) { return sb.rpc("lq_admin_schedule", j); })).then(function () { note("Dates filled.", true); load(); });
    };
    if (SEL) student(SEL);
  }
  function detail(html) { var d = $("adDetail"); d.hidden = false; d.innerHTML = '<button class="link ad-x" type="button" id="adX">close ✕</button>' + html; $("adX").onclick = function () { d.hidden = true; SEL = null; }; d.scrollIntoView({ behavior: "smooth", block: "start" }); }
  function student(uid) {
    SEL = uid;
    sb.rpc("lq_admin_student", { p_user: uid }).then(function (r) {
      if (r.error) return note(QA.err(r.error));
      var s = r.data.student || {}, A = r.data.attempts || [], row = (D.students || []).filter(function (x) { return x.user_id === uid; })[0] || {};
      var skipped = (D.lectures || []).filter(function (l) { var c = row.cells && row.cells[l.code]; return c && c.st === "missed"; });
      detail("<h2>" + esc(s.broker_name) + '</h2><p class="ac-muted">Account <b dir="ltr">' + esc(s.account) + "</b> · " + esc(s.broker || "") + " · WhatsApp " + esc(s.phone || "—") + " · login: " + esc(s.email || "") + " · joined " + when(s.created_at) + "</p>" +
        (row.google_name && row.google_name !== s.broker_name ? '<p class="ac-muted">Portal / Google name: ' + esc(row.google_name) + "</p>" : "") +
        '<p>Basic fails: <b>' + (row.basic_fails || 0) + "</b> · " + (row.eligible ? '<span class="lq-ok">Eligible for Advance</span>' : '<b class="no">Not eligible for Advance</b>') +
        (skipped.length ? " · Missed: " + skipped.map(function (l) { return esc(lecName(l) + " " + l.title_en); }).join(", ") : "") + "</p>" +
        '<div class="ad-row"><button class="btn sm" type="button" id="aV">' + (s.verified ? "Unverify" : "✓ Verify (name matches broker)") + '</button><button class="btn sm" type="button" id="aB">' + (s.blocked ? "Unblock" : "Block") + '</button><button class="btn sm" type="button" id="aE">Edit name / account</button>' +
        (s.via === "account" ? '<button class="btn sm" type="button" id="aP">Set new password</button>' : "") + "</div>" +
        A.map(function (a) {
          return '<details class="ad-att"><summary><b>' + esc(a.title_en) + "</b> · " + n1(a.score) + "/" + a.total + " · " + (a.submitted_at ? "submitted " + when(a.submitted_at) : "not submitted") +
            ' <button class="link" type="button" data-reset="' + esc(a.code) + '">let them retake</button></summary><ol>' +
            a.qs.map(function (q) { return '<li class="' + (q.pts == null ? (q.tries ? "no" : "") : Number(q.pts) >= 1 ? "ok" : "half") + '">' + esc(q.q_en) + ' <small>tries ' + q.tries + ", marks " + (q.pts == null ? "–" : q.pts) + ", video " + mmss(q.s) + "–" + mmss(q.e) + "</small></li>"; }).join("") + "</ol></details>";
        }).join("") || '<p class="ac-muted">No quiz started yet.</p>');
      var set = function (o) { o.p_user = uid; sb.rpc("lq_admin_student_set", o).then(function (r) { if (r.error) return note(QA.err(r.error)); note("Saved.", true); load(); }); };
      $("aV").onclick = function () { set({ p_verified: !s.verified }); };
      $("aB").onclick = function () { set({ p_blocked: !s.blocked }); };
      $("aE").onclick = function () { var n = prompt("Name exactly as on broker account:", s.broker_name); if (n == null) return; var a = prompt("Broker account number:", s.account); if (a == null) return; set({ p_name: n, p_account: a }); };
      if ($("aP")) $("aP").onclick = function () {
        var pw = prompt("New password for " + s.broker_name + " (6+ characters). Send it to the student on WhatsApp:"); if (!pw) return;
        sb.auth.getSession().then(function (ss) {
          fetch(FN, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + ss.data.session.access_token }, body: JSON.stringify({ action: "reset", user_id: uid, password: pw }) })
            .then(function (r) { return r.json(); }).then(function (d) { if (d.error) return note(d.error); note("Password changed. Login: account " + s.account + " + the new password.", true); });
        });
      };
      $("adDetail").querySelectorAll("[data-reset]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); if (!confirm("Delete this attempt so the student can take this quiz again (only while it is open)?")) return; sb.rpc("lq_admin_reset_attempt", { p_user: uid, p_code: b.dataset.reset }).then(function (r) { if (r.error) return note(QA.err(r.error)); note("Done.", true); load(); }); }; });
    });
  }
  function stats(code) {
    sb.rpc("lq_admin_qstats", { p_batch: BATCH, p_code: code }).then(function (r) {
      if (r.error) return note(QA.err(r.error));
      var l = (D.lectures || []).filter(function (x) { return x.code === code; })[0] || {};
      detail("<h2>Hardest questions · " + esc(l.title_en || code) + '</h2><p class="ac-muted">% of students who got it wrong at least once. Explain the top ones again in class.</p><ol>' +
        (r.data || []).slice(0, 25).map(function (q) { return "<li><b>" + q.wrong_rate + "%</b> (" + q.wrong + "/" + q.seen + ") " + esc(q.q_en) + ' <small>video ' + mmss(q.s) + "–" + mmss(q.e) + "</small></li>"; }).join("") + "</ol>" + ((r.data || []).length ? "" : '<p class="ac-muted">No answers yet.</p>'));
    });
  }
  function csv(L) {
    var rows = [["Name", "Account", "Broker", "WhatsApp", "Verified"].concat(L.map(function (l) { return lecName(l) + " " + l.title_en; })).concat(["Basic fails", "Eligible for Advance"])];
    (D.students || []).forEach(function (s) { rows.push([s.name, s.account, s.broker, s.phone, s.verified ? "yes" : "no"].concat(L.map(function (l) { var c = s.cells && s.cells[l.code]; return !c ? "" : c.st === "missed" ? "missed" : c.score == null ? "" : n1(c.score); })).concat([s.basic_fails, s.eligible ? "yes" : "no"])); });
    var t = rows.map(function (r) { return r.map(function (x) { x = String(x == null ? "" : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(","); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + t], { type: "text/csv" })); a.download = "PAM-batch-" + BATCH + "-results.csv"; a.click();
  }
  gate();
})();
