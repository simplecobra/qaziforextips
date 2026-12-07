/* Qazi Forex Tips — Forex economic calendar (Urdu + English), 7 Dec 2026.
   Data: <script id="calData"> written every hour by .github/scripts/build-calendar.py */
(function () {
  "use strict";
  var UR = document.documentElement.lang === "ur";
  var $ = function (id) { return document.getElementById(id); };
  var D = {};
  try { D = JSON.parse((($("calData") || {}).textContent || "{}").replace(/<!--\/?CAL:json-->/g, "")); } catch (e) { D = {}; }
  var EV = (D.events || []).map(function (r) {
    return { t: r[0] * 1000, c: r[1], i: r[2], n: r[3], a: r[4], f: r[5], p: r[6], k: r[7], d: r[8] };
  });
  var INFO = D.info || {};
  var T = UR ? {
    imp: { H: "ہائی", M: "میڈیم", L: "لو", X: "چھٹی", N: "—" },
    allDay: "سارا دن", none: "ان فلٹرز کے ساتھ کوئی نیوز نہیں۔ اوپر سے فلٹر بدلیں۔",
    now: "ابھی", done: "ہو گئی", next: "اگلی ہائی امپیکٹ نیوز", noNext: "اس ہفتے کی تمام ہائی امپیکٹ نیوز آ چکی ہیں۔",
    d: "دن", h: "گھنٹے", m: "منٹ", s: "سیکنڈ", what: "یہ کیا ہے؟", eff: "کرنسی پر اثر", gold: "گولڈ پر اثر",
    rule: "قاضی صاحب کا اصول: ہائی امپیکٹ نیوز سے 15 منٹ پہلے اور 15 منٹ بعد نئی ٹریڈ نہ لیں، اور کھلی ٹریڈ میں سٹاپ لاس ضرور رکھیں۔ نیوز پر سپریڈ بہت بڑھ جاتا ہے۔",
    gcal: "گوگل کیلنڈر میں یاد دہانی لگائیں", better: "کرنسی کے لیے اچھا", worse: "کرنسی کے لیے برا",
    today: "آج", hi: "ہائی امپیکٹ", med: "میڈیم", total: "کل نیوز", usdHi: "ڈالر (USD) ہائی",
    days: ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"],
    mon: ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"]
  } : {
    imp: { H: "High", M: "Medium", L: "Low", X: "Holiday", N: "—" },
    allDay: "All day", none: "No events match these filters. Change the filters above.",
    now: "Now", done: "Released", next: "Next high-impact news", noNext: "All of this week's high-impact news is out.",
    d: "d", h: "h", m: "m", s: "s", what: "What is it?", eff: "Effect on the currency", gold: "Effect on gold",
    rule: "Dr. Qazi's rule: no new trade 15 minutes before and 15 minutes after high-impact news, and always keep a stop loss on open trades. Spreads widen a lot at the release.",
    gcal: "Add a reminder to Google Calendar", better: "good for the currency", worse: "bad for the currency",
    today: "Today", hi: "High impact", med: "Medium", total: "All events", usdHi: "USD high",
    days: null, mon: null
  };
  var L3 = UR ? ["ایکچوئل", "فورکاسٹ", "پریویس"] : ["Actual", "Forecast", "Previous"];
  var TZS = [
    ["Asia/Karachi", UR ? "پاکستان (PKT)" : "Pakistan (PKT)"],
    ["Asia/Kolkata", UR ? "انڈیا (IST)" : "India (IST)"],
    ["Asia/Dubai", UR ? "دبئی (GST)" : "Dubai (GST)"],
    ["Asia/Riyadh", UR ? "سعودی عرب" : "Saudi Arabia"],
    ["Europe/London", UR ? "لندن" : "London"],
    ["America/New_York", UR ? "نیویارک" : "New York"],
    ["UTC", "GMT / UTC"],
    ["local", UR ? "میرے موبائل / کمپیوٹر کا ٹائم" : "My device time"]
  ];
  var S = { tz: "Asia/Karachi", imp: { H: 1, M: 1, L: 0, X: 1, N: 0 }, cur: {}, range: "today", gold: 0 };
  var had = false;
  try { var raw = localStorage.getItem("qft-cal"); if (raw) { had = true; var sv = JSON.parse(raw); if (sv.tz) S.tz = sv.tz; if (sv.imp) S.imp = sv.imp; if (sv.cur) S.cur = sv.cur; if (sv.gold) S.gold = sv.gold; } } catch (e) {}
  if (!had) {
    try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z === "Asia/Calcutta" || z === "Asia/Kolkata") S.tz = "Asia/Kolkata"; else if (z === "Asia/Dubai") S.tz = "Asia/Dubai"; else if (z === "Asia/Riyadh") S.tz = "Asia/Riyadh"; } catch (e) {}
  }
  function save() { try { localStorage.setItem("qft-cal", JSON.stringify({ tz: S.tz, imp: S.imp, cur: S.cur, gold: S.gold })); } catch (e) {} }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---- time helpers in the chosen zone ---- */
  function zopt() { return S.tz === "local" ? {} : { timeZone: S.tz }; }
  function parts(ms) {
    var o = zopt(); o.year = "numeric"; o.month = "2-digit"; o.day = "2-digit"; o.hour = "2-digit"; o.minute = "2-digit"; o.hourCycle = "h23"; o.weekday = "short";
    var p = {}; new Intl.DateTimeFormat("en-US", o).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    return { key: p.year + "-" + p.month + "-" + p.day, y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute };
  }
  function dayKeyShift(key, n) { var d = new Date(key + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dayTitle(key) {
    var d = new Date(key + "T12:00:00Z");
    if (UR) return T.days[d.getUTCDay()] + "، " + d.getUTCDate() + " " + T.mon[d.getUTCMonth()] + " " + d.getUTCFullYear();
    return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  }
  function hhmm(p) { var h = p.h % 12 || 12, ap = p.h < 12 ? "AM" : "PM"; return h + ":" + (p.mi < 10 ? "0" : "") + p.mi + " " + ap; }
  function weekStart(key) { var d = new Date(key + "T12:00:00Z"), w = (d.getUTCDay() + 6) % 7; return dayKeyShift(key, -w); }

  /* ---- numbers: is the actual good or bad for the currency? ---- */
  function num(v) { if (!v) return null; var m = String(v).replace(/,/g, "").match(/-?\d+(\.\d+)?/); if (!m) return null; var x = parseFloat(m[0]); if (/K$/i.test(v)) x *= 1e3; if (/M$/i.test(v)) x *= 1e6; if (/B$/i.test(v)) x *= 1e9; return x; }
  function verdict(e) {
    var inf = INFO[e.k + "|" + e.c]; if (!e.a || !inf || !inf.b) return 0;
    var a = num(e.a), f = num(e.f !== "" ? e.f : e.p); if (a == null || f == null || a === f) return 0;
    return (a > f ? 1 : -1) * inf.b;
  }

  /* ---- filtering ---- */
  function curOn(c) { var any = false, k; for (k in S.cur) if (S.cur[k]) { any = true; break; } return !any || !!S.cur[c]; }
  function pass(e) {
    if (S.gold) return e.c === "USD" && (e.i === "H" || e.i === "M");
    return !!S.imp[e.i] && curOn(e.c);
  }
  function inRange(key, today) {
    switch (S.range) {
      case "yesterday": return key === dayKeyShift(today, -1);
      case "today": return key === today;
      case "tomorrow": return key === dayKeyShift(today, 1);
      case "week": var ws = weekStart(today); return key >= ws && key <= dayKeyShift(ws, 6);
      case "next": var ns = dayKeyShift(weekStart(today), 7); return key >= ns && key <= dayKeyShift(ns, 6);
      default: return true;
    }
  }

  function gcalLink(e) {
    var f = function (ms) { return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"); };
    var inf = INFO[e.k + "|" + e.c];
    var title = e.c + " " + e.n + " (" + T.imp[e.i] + ")";
    var det = (inf ? inf.w + "\n\n" : "") + "https://qaziforextips.com/" + (UR ? "forex-calendar.html" : "forex-calendar-en.html");
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) + "&dates=" + f(e.t - 15 * 60000) + "/" + f(e.t + 15 * 60000) + "&details=" + encodeURIComponent(det);
  }

  /* ---- table ---- */
  var body = $("calBody"), openId = null;
  function render() {
    if (!body) return;
    var now = Date.now(), today = parts(now).key, out = [], last = null, n = 0;
    EV.forEach(function (e, idx) {
      if (!pass(e)) return;
      var p = parts(e.t);
      if (!inRange(p.key, today)) return;
      if (p.key !== last) { last = p.key; out.push('<tr class="cal-day' + (p.key === today ? " is-today" : "") + '"><th colspan="7" scope="rowgroup">' + esc(dayTitle(p.key)) + (p.key === today ? ' <em>' + T.today + '</em>' : "") + "</th></tr>"); }
      n++;
      var inf = INFO[e.k + "|" + e.c], st = "", diff = e.t - now;
      if (!e.d && Math.abs(diff) < 10 * 60000) st = " is-now"; else if (diff < 0) st = " is-past";
      var v = verdict(e), acls = v > 0 ? "a-good" : v < 0 ? "a-bad" : "";
      var nm = esc(e.n) + (UR && inf ? '<span class="cal-ur">' + esc(inf.n) + "</span>" : "") + (e.c === "USD" && (e.i === "H" || e.i === "M") && e.k !== "oil" ? ' <span class="g-tag" title="XAUUSD">' + (UR ? "گولڈ" : "Gold") + "</span>" : "");
      out.push('<tr class="cal-r imp-' + e.i + st + '" data-x="' + idx + '" tabindex="0" aria-expanded="' + (openId === idx) + '">' +
        '<td class="cal-t">' + (e.d ? T.allDay : hhmm(p)) + (st === " is-now" ? ' <b class="live">' + T.now + "</b>" : "") + "</td>" +
        '<td><b class="cur cur-' + esc(e.c) + '">' + esc(e.c) + "</b></td>" +
        '<td><span class="imp imp-' + e.i + '" title="' + esc(T.imp[e.i]) + '">' + esc(T.imp[e.i]) + "</span></td>" +
        '<td class="cal-n">' + nm + "</td>" +
        '<td class="cal-v ' + acls + '" data-l="' + L3[0] + '">' + esc(e.a) + (v ? '<span class="sr">' + (v > 0 ? T.better : T.worse) + "</span>" : "") + "</td>" +
        "<td class=\"cal-v\" data-l=\"" + L3[1] + "\">" + esc(e.f) + "</td><td class=\"cal-v\" data-l=\"" + L3[2] + "\">" + esc(e.p) + "</td></tr>");
      if (openId === idx) out.push(detail(e, inf));
    });
    if (!n) out.push('<tr><td colspan="7" class="cal-empty">' + T.none + "</td></tr>");
    body.innerHTML = out.join("");
    summary(today);
  }
  function detail(e, inf) {
    var h = '<tr class="cal-det"><td colspan="7"><div class="det">';
    if (inf) {
      h += "<p><b>" + T.what + "</b> " + esc(inf.w) + "</p>";
      if (inf.e) h += "<p><b>" + T.eff + ":</b> " + esc(inf.e) + "</p>";
      if (inf.g) h += '<p class="det-g"><b>' + T.gold + ":</b> " + esc(inf.g) + "</p>";
    }
    if (e.i === "H") h += '<p class="det-rule">' + esc(T.rule) + "</p>";
    if (e.t > Date.now()) h += '<p><a class="btn sm" href="' + esc(gcalLink(e)) + '" target="_blank" rel="noopener">' + T.gcal + "</a></p>";
    return h + "</div></td></tr>";
  }
  if (body) {
    var tog = function (tr) { if (!tr || !tr.dataset.x) return; var x = +tr.dataset.x; openId = openId === x ? null : x; render(); };
    body.addEventListener("click", function (ev) { if (ev.target.closest("a")) return; tog(ev.target.closest("tr.cal-r")); });
    body.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tog(ev.target.closest("tr.cal-r")); } });
  }

  /* ---- summary chips + countdown ---- */
  function summary(today) {
    var el = $("calSum"); if (!el) return;
    var t = EV.filter(function (e) { return parts(e.t).key === today; });
    var c = function (f) { return t.filter(f).length; };
    el.innerHTML = '<span><i>' + T.today + " · " + T.total + "</i><b>" + t.length + "</b></span>" +
      '<span class="s-h"><i>' + T.hi + "</i><b>" + c(function (e) { return e.i === "H"; }) + "</b></span>" +
      '<span class="s-m"><i>' + T.med + "</i><b>" + c(function (e) { return e.i === "M"; }) + "</b></span>" +
      '<span class="s-u"><i>' + T.usdHi + "</i><b>" + c(function (e) { return e.i === "H" && e.c === "USD"; }) + "</b></span>";
  }
  function tick() {
    var el = $("calNext"); if (!el) return;
    var now = Date.now(), nx = null;
    for (var i = 0; i < EV.length; i++) { var e = EV[i]; if (e.i === "H" && !e.d && e.t > now - 60000 && (S.gold ? e.c === "USD" : curOn(e.c))) { nx = e; break; } }
    if (!nx) { el.innerHTML = '<p class="nx-none">' + T.noNext + "</p>"; return; }
    var s = Math.max(0, Math.floor((nx.t - now) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sc = s % 60;
    var inf = INFO[nx.k + "|" + nx.c], p = parts(nx.t), z = (TZS.filter(function (x) { return x[0] === S.tz; })[0] || ["", ""])[1];
    var box = function (v, l) { return "<span><b>" + (v < 10 ? "0" : "") + v + "</b><i>" + l + "</i></span>"; };
    el.innerHTML = '<div class="nx-l">' + T.next + '</div><div class="nx-ev"><b class="cur cur-' + esc(nx.c) + '">' + esc(nx.c) + "</b> " + esc(nx.n) + (UR && inf ? '<span class="cal-ur">' + esc(inf.n) + "</span>" : "") + '</div><div class="nx-when">' + esc(dayTitle(p.key)) + " · " + hhmm(p) + " · " + esc(z) + '</div><div class="nx-cd" aria-live="off">' + (d ? box(d, T.d) : "") + box(h, T.h) + box(m, T.m) + box(sc, T.s) + "</div>";
  }

  /* ---- controls ---- */
  function bind() {
    var tz = $("calTz");
    if (tz) {
      tz.innerHTML = TZS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === S.tz ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("");
      tz.addEventListener("change", function () { S.tz = tz.value; save(); render(); tick(); });
    }
    document.querySelectorAll("[data-range]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.range === S.range);
      b.addEventListener("click", function () { S.range = b.dataset.range; document.querySelectorAll("[data-range]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); render(); });
    });
    document.querySelectorAll("[data-imp]").forEach(function (b) {
      b.setAttribute("aria-pressed", !!S.imp[b.dataset.imp]);
      b.addEventListener("click", function () { var k = b.dataset.imp; S.imp[k] = S.imp[k] ? 0 : 1; b.setAttribute("aria-pressed", !!S.imp[k]); save(); render(); });
    });
    document.querySelectorAll("[data-cur]").forEach(function (b) {
      b.setAttribute("aria-pressed", !!S.cur[b.dataset.cur]);
      b.addEventListener("click", function () {
        var k = b.dataset.cur;
        if (k === "ALL") { S.cur = {}; } else { S.cur[k] = S.cur[k] ? 0 : 1; }
        document.querySelectorAll("[data-cur]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.cur === "ALL" ? !Object.keys(S.cur).some(function (q) { return S.cur[q]; }) : !!S.cur[x.dataset.cur]); });
        save(); render(); tick();
      });
    });
    var allB = document.querySelector('[data-cur="ALL"]'); if (allB) allB.setAttribute("aria-pressed", !Object.keys(S.cur).some(function (q) { return S.cur[q]; }));
    var g = $("calGold");
    if (g) {
      g.setAttribute("aria-pressed", !!S.gold); document.body.classList.toggle("gold-mode", !!S.gold);
      g.addEventListener("click", function () { S.gold = S.gold ? 0 : 1; g.setAttribute("aria-pressed", !!S.gold); document.body.classList.toggle("gold-mode", !!S.gold); save(); render(); tick(); });
    }
    /* live results (actual numbers) from TradingView, loaded only when asked */
    var lb = $("tvLoad");
    if (lb) lb.addEventListener("click", function () {
      var box = $("tvCal"); if (!box || box.dataset.on) return; box.dataset.on = 1; lb.hidden = true;
      var light = document.documentElement.getAttribute("data-theme") === "light";
      box.innerHTML = '<div class="tradingview-widget-container__widget"></div>';
      var sc = document.createElement("script");
      sc.src = "https://s3.tradingview.com/external-embedding/embed-widget-events.js"; sc.async = true;
      sc.text = JSON.stringify({ colorTheme: light ? "light" : "dark", isTransparent: true, width: "100%", height: 640, locale: UR ? "in" : "en", importanceFilter: "0,1", countryFilter: "us,eu,gb,jp,au,ca,ch,nz,cn" });
      box.appendChild(sc);
    });
  }

  /* the page is rebuilt every hour; if the copy in the browser is older than 6 hours, try the feed directly */
  function refreshIfStale() {
    if (D.updated && Date.now() / 1000 - D.updated < 6 * 3600) return;
    fetch("https://nfs.faireconomy.media/ff_calendar_thisweek.json").then(function (r) { return r.json(); }).then(function (j) {
      if (!Array.isArray(j) || !j.length) return;
      var have = {}; EV.forEach(function (e) { have[e.c + "|" + e.n + "|" + e.t] = 1; });
      var map = { high: "H", medium: "M", low: "L", holiday: "X" };
      j.forEach(function (r) { var t = Date.parse(r.date); if (!t) return; var c = (r.country || "").toUpperCase(); if (have[c + "|" + r.title + "|" + t]) return;
        EV.push({ t: t, c: c, i: map[(r.impact || "").toLowerCase()] || "L", n: r.title, a: r.actual || "", f: r.forecast || "", p: r.previous || "", k: "", d: (r.impact || "").toLowerCase() === "holiday" ? 1 : 0 }); });
      EV.sort(function (a, b) { return a.t - b.t; }); render(); tick();
    }).catch(function () {});
  }

  bind(); render(); tick(); setInterval(tick, 1000); setInterval(render, 60000); refreshIfStale();
})();
