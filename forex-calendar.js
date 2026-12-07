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
        '<td class="cal-t">' + (e.d ? '<span class="cal-ad">' + T.allDay + "</span>" : hhmm(p)) + (st === " is-now" ? ' <b class="live">' + T.now + "</b>" : "") + "</td>" +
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
  /* ---- lessons (loaded once, on the first open) ---- */
  var LES = null, lesLoading = false;
  function loadLessons() {
    if (LES || lesLoading) return; lesLoading = true;
    fetch("data/calendar-lessons-" + (UR ? "ur" : "en") + ".json").then(function (r) { return r.json(); }).then(function (j) { LES = j; render(); }).catch(function () { LES = {}; });
  }
  var X = UR ? {
    ex: "آسان مثال", read: "نمبر کیسے پڑھیں؟", sc: "اگر نیوز ایسی آئی تو؟", plan: "پروفیشنل ٹریڈر کا پلان", mist: "عام غلطیاں", more: "مزید سیکھیں",
    hi: "ایکچوئل، فورکاسٹ سے زیادہ", lo: "ایکچوئل، فورکاسٹ سے کم", eq: "ایکچوئل، فورکاسٹ کے برابر", eqr: "موومنٹ کم، رینج کا امکان",
    hawk: "سخت بیان (Hawkish): ریٹ اونچے رہیں گے", dove: "نرم بیان (Dovish): ریٹ کٹ آئیں گے",
    up: "مضبوط ↑", down: "کمزور ↓", gUp: "گولڈ اوپر ↑", gDown: "گولڈ نیچے ↓",
    planL: ["نیوز سے پہلے: نئی ٹریڈ نہ لیں، کھلی ٹریڈ کا لاٹ کم کریں اور سٹاپ لاس چیک کریں۔ چارٹ پر دن کی ہائی اور لو (لیکویڈیٹی) مارک کریں۔", "نیوز کے وقت: پہلی 1 سے 5 منٹ کی کینڈلز صرف دیکھیں، سپریڈ بہت بڑھ جاتا ہے۔", "نیوز کے بعد: دیکھیں کون سی طرف کی لیکویڈیٹی سویپ ہوئی، پھر M5 یا M15 پر BOS / CHoCH کا انتظار کر کے ہی انٹری لیں۔"],
    mistL: ["نیوز کی پہلی کینڈل کے پیچھے بھاگ کر انٹری لینا", "نیوز پر بڑا لاٹ یا سٹاپ لاس کے بغیر ٹریڈ", "صرف ایک نمبر دیکھنا اور ساتھ آنے والے نمبر (ترمیم، تنخواہ، کور) نظر انداز کرنا"],
    res: "نیوز کا نتیجہ", resGood: "کے لیے اچھا", resBad: "کے لیے برا", resEq: "توقع کے مطابق، اثر کم",
    pq: "آپ کا اندازہ کیا ہے؟", pRange: "رینج", pYour: "آپ کا اندازہ", pShare: "اپنا اندازہ شیئر کریں", pRight: "نیوز کے نمبر کے حساب سے آپ کا اندازہ درست نکلا ✅", pWrong: "نیوز کے نمبر کے حساب سے اندازہ الٹ نکلا ❌ اگلی بار سہی!",
    share: "شیئر کریں (واٹس ایپ / فیس بک)"
  } : {
    ex: "Simple example", read: "How to read the number", sc: "What if the news comes out like this?", plan: "A professional trader's plan", mist: "Common mistakes", more: "Learn more",
    hi: "Actual above forecast", lo: "Actual below forecast", eq: "Actual equals forecast", eqr: "small move, likely range",
    hawk: "Hawkish: rates stay high", dove: "Dovish: rate cuts ahead",
    up: "stronger ↑", down: "weaker ↓", gUp: "Gold up ↑", gDown: "Gold down ↓",
    planL: ["Before: no new trade, cut the lot size on open trades and check the stop loss. Mark the day's high and low (liquidity).", "At the release: just watch the first 1 to 5 minutes; spreads widen a lot.", "After: see which side's liquidity was swept, then wait for a BOS / CHoCH on M5 or M15 before entering."],
    mistL: ["Chasing the first news candle", "Big lot or no stop loss on news", "Reading one number and ignoring the ones released with it (revisions, wages, core)"],
    res: "Result", resGood: "good for", resBad: "bad for", resEq: "in line with expectations, small effect",
    pq: "What is your call?", pRange: "Range", pYour: "Your call", pShare: "Share your call", pRight: "By the numbers, your call was right ✅", pWrong: "By the numbers, the call went the other way ❌ Next time!",
    share: "Share (WhatsApp / Facebook)"
  };
  function eid(e) { return e.c + "-" + Math.round(e.t / 1000); }
  function preds() { try { return JSON.parse(localStorage.getItem("qft-pred") || "{}"); } catch (x) { return {}; } }
  function setPred(id, v) { var p = preds(); p[id] = v; try { localStorage.setItem("qft-pred", JSON.stringify(p)); } catch (x) {} }
  function curName(c) { return UR ? ({ USD: "ڈالر", EUR: "یورو", GBP: "پاؤنڈ", JPY: "ین", AUD: "آسٹریلین ڈالر", CAD: "کینیڈین ڈالر", CHF: "سوئس فرانک", NZD: "نیوزی لینڈ ڈالر", CNY: "یوآن" }[c] || c) + " (" + c + ")" : c; }
  function predLabel(e, v) {
    if (e.c === "USD") return v === "up" ? X.gUp : v === "down" ? X.gDown : X.pRange;
    return v === "up" ? curName(e.c) + " " + X.up : v === "down" ? curName(e.c) + " " + X.down : X.pRange;
  }
  /* what the numbers imply for the prediction target (gold for USD news, the currency otherwise) */
  function impliedMove(e) { var v = verdict(e); if (!v) return null; if (e.c === "USD") return v > 0 ? "down" : "up"; return v > 0 ? "up" : "down"; }
  function resultLine(e, inf) {
    var v = verdict(e); if (!e.a) return "";
    if (!v) return X.resEq;
    var s = UR ? curName(e.c) + " " + (v > 0 ? X.resGood : X.resBad) : (v > 0 ? X.resGood : X.resBad) + " the " + e.c;
    if (e.c === "USD") s += " → " + (v > 0 ? X.gDown : X.gUp);
    return s;
  }
  function detail(e, inf) {
    loadLessons();
    var L = LES && LES[e.k], b = inf ? inf.b : 0, id = eid(e), future = e.t > Date.now();
    var h = '<tr class="cal-det"><td colspan="7"><div class="det">';
    if (inf) {
      h += "<p><b>" + T.what + "</b> " + esc(inf.w) + "</p>";
      if (L) h += '<div class="les"><h4>📘 ' + X.ex + "</h4><p>" + esc(L[0]) + "</p><h4>🔢 " + X.read + "</h4><p>" + esc(L[1]) + "</p></div>";
      if (e.a) h += '<p class="det-res"><b>' + X.res + ":</b> " + esc(e.a) + " / " + esc(e.f || e.p) + " → " + esc(resultLine(e, inf)) + "</p>";
      var g = e.c === "USD" && e.k !== "oil";
      if (b || e.k === "fomc" || e.k === "speech" || e.k === "rate") {
        var rows = b ? [[X.hi, b > 0], [X.lo, b < 0]] : [[X.hawk, true], [X.dove, false]];
        h += '<h4 class="det-h">🧭 ' + X.sc + '</h4><div class="sc">';
        rows.forEach(function (r) { h += '<div class="sc-r ' + (r[1] ? "sc-up" : "sc-dn") + '"><span>' + esc(r[0]) + "</span><b>" + esc(curName(e.c)) + " " + (r[1] ? X.up : X.down) + "</b>" + (g ? "<b>" + (r[1] ? X.gDown : X.gUp) + "</b>" : "") + "</div>"; });
        if (b) h += '<div class="sc-r sc-eq"><span>' + X.eq + "</span><b>" + X.eqr + "</b></div>";
        h += "</div>";
      } else if (inf.e) h += "<p><b>" + T.eff + ":</b> " + esc(inf.e) + "</p>";
      if (inf.g) h += '<p class="det-g"><b>' + T.gold + ":</b> " + esc(inf.g) + "</p>";
    }
    if (e.i === "H" || e.i === "M") {
      h += '<h4 class="det-h">🎯 ' + X.plan + '</h4><ol class="det-l">' + X.planL.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + (L ? "<li><b>" + esc(L[2]) + "</b></li>" : "") + "</ol>";
      h += '<h4 class="det-h">⚠️ ' + X.mist + '</h4><ul class="det-l">' + X.mistL.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
      /* prediction */
      var my = preds()[id];
      h += '<div class="pred"><h4>🤔 ' + X.pq + "</h4>";
      if (future && !my) h += '<div class="pred-b"><button type="button" class="chip" data-pred="up" data-id="' + id + '">' + esc(predLabel(e, "up")) + '</button><button type="button" class="chip" data-pred="down" data-id="' + id + '">' + esc(predLabel(e, "down")) + '</button><button type="button" class="chip" data-pred="range" data-id="' + id + '">' + esc(predLabel(e, "range")) + "</button></div>";
      if (my) {
        h += '<p class="pred-y">' + X.pYour + ": <b>" + esc(predLabel(e, my)) + "</b></p>";
        var im = impliedMove(e); if (im && my !== "range") h += "<p>" + (im === my ? X.pRight : X.pWrong) + "</p>";
        h += '<button type="button" class="btn sm" data-share="pred" data-id="' + id + '">📤 ' + X.pShare + "</button>";
      }
      h += "</div>";
    } else if (e.i === "H") h += '<p class="det-rule">' + esc(T.rule) + "</p>";
    h += '<div class="det-act"><button type="button" class="btn gold sm" data-share="news" data-id="' + id + '">📤 ' + X.share + "</button>";
    if (future) h += '<a class="btn sm" href="' + esc(gcalLink(e)) + '" target="_blank" rel="noopener">📅 ' + T.gcal + "</a>";
    if (L) h += '<a class="btn sm" href="' + esc(L[3]) + '">📚 ' + X.more + ": " + esc(L[4]) + "</a>";
    return h + "</div></div></td></tr>";
  }
  function byId(id) { for (var i = 0; i < EV.length; i++) if (eid(EV[i]) === id) return EV[i]; return null; }

  /* ---- share card (canvas) ---- */
  var WA = "+92-323-6700010", SITE = "qaziforextips.com";
  var PAGE = "https://qaziforextips.com/" + (UR ? "forex-calendar.html" : "forex-calendar-en.html");
  function fontsReady() {
    var f = ['600 40px "Noto Nastaliq Urdu"', '800 40px "Saira Condensed"', '700 30px "Source Sans 3"', '600 30px "IBM Plex Mono"'];
    return Promise.all(f.map(function (x) { return document.fonts ? document.fonts.load(x, x.indexOf("Nastaliq") > 0 ? "اردو" : "Aa1") : null; })).catch(function () {});
  }
  var logoImg = null;
  function logo() { return new Promise(function (res) { if (logoImg) return res(logoImg); var i = new Image(); i.onload = function () { logoImg = i; res(i); }; i.onerror = function () { res(null); }; i.src = "logo.png"; }); }
  function wrap(cx, text, x, y, maxW, lh, rtl, maxLines) {
    var words = String(text).split(/\s+/), line = "", lines = [];
    words.forEach(function (w) { var t = line ? line + " " + w : w; if (cx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] += " …"; }
    lines.forEach(function (l, i) { cx.fillText(l, x, y + i * lh); });
    return y + lines.length * lh;
  }
  function rr(cx, x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  var IMPC = { H: "#e5484d", M: "#f29a38", L: "#e8d14a", X: "#7b8194", N: "#7b8194" };
  function card(e, mode) {
    return Promise.all([fontsReady(), logo()]).then(function (r) {
      var lg = r[1], W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
      var cx = c.getContext("2d"), inf = INFO[e.k + "|" + e.c], L = LES && LES[e.k];
      var seed = 0; for (var i = 0; i < (e.k || e.c).length; i++) seed += (e.k || e.c).charCodeAt(i);
      var ang = (seed % 4) * 0.5, g = cx.createLinearGradient(0, 0, W * Math.cos(ang), H);
      g.addColorStop(0, "#1b2747"); g.addColorStop(0.55, "#0f172b"); g.addColorStop(1, "#070b15"); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      /* background candles motif (changes with the event) */
      cx.globalAlpha = 0.09; var px = 0, py = 760 + (seed % 5) * 20;
      for (var k = 0; k < 26; k++) { var up = ((seed * (k + 3)) % 7) > 2, hgt = 40 + ((seed * (k + 7)) % 90); cx.fillStyle = up ? "#2fb171" : "#e5484d"; cx.fillRect(px + k * 42, py - (up ? hgt : 0) - k * 6, 24, hgt); cx.fillRect(px + k * 42 + 11, py - (up ? hgt : 0) - k * 6 - 20, 2, hgt + 40); }
      cx.globalAlpha = 1;
      cx.strokeStyle = "#e7b94f"; cx.lineWidth = 6; rr(cx, 18, 18, W - 36, H - 36, 36); cx.stroke();
      var ur = UR, R = W - 70, Lx = 70, F_UR = '"Noto Nastaliq Urdu",serif', F_D = '"Saira Condensed","Arial Narrow",sans-serif', F_B = '"Source Sans 3",Arial,sans-serif', F_M = '"IBM Plex Mono",monospace';
      /* header */
      if (lg) cx.drawImage(lg, 60, 52, 110, 110);
      cx.fillStyle = "#fff"; cx.font = "800 54px " + F_D; cx.textAlign = "left"; cx.fillText("QAZI FOREX TIPS", 190, 110);
      cx.fillStyle = "#e7b94f"; cx.font = "700 26px " + F_B; cx.fillText("Best Forex Trading Group of Pakistan", 192, 148);
      /* impact pill */
      var ic = IMPC[e.i] || "#7b8194", impTxt = UR ? (T.imp[e.i] || "") + " امپیکٹ" : ((T.imp[e.i] || "") + " impact").toUpperCase();
      cx.font = (ur ? "600 30px " + F_UR : "800 30px " + F_D); var iw = cx.measureText(impTxt).width + 50;
      cx.fillStyle = ic; rr(cx, W - 60 - iw, 70, iw, 62, 31); cx.fill(); cx.fillStyle = e.i === "M" || e.i === "L" ? "#1c1405" : "#fff"; cx.textAlign = "center"; cx.fillText(impTxt, W - 60 - iw / 2, ur ? 112 : 112);
      /* title band */
      cx.fillStyle = "rgba(231,185,79,.12)"; rr(cx, 50, 200, W - 100, mode === "pred" ? 250 : 230, 26); cx.fill();
      cx.textAlign = "left"; cx.fillStyle = "#e7b94f"; cx.font = "600 34px " + F_M; cx.fillText(e.c, 86, 262);
      var p = parts(e.t), tm = (e.d ? (UR ? "ALL DAY" : T.allDay) : hhmm(p)) + " PKT";
      cx.fillStyle = "#fff"; cx.font = "600 34px " + F_M; cx.fillText(tm, 86 + cx.measureText(e.c + "  ").width + 10, 262);
      cx.fillStyle = "#c9cfdd"; cx.font = (ur ? "400 26px " + F_UR : "600 28px " + F_B); cx.textAlign = "right"; cx.direction = ur ? "rtl" : "ltr";
      cx.fillText(dayTitle(p.key), W - 86, 262);
      cx.direction = "ltr"; cx.textAlign = "left"; cx.fillStyle = "#fff"; cx.font = "800 54px " + F_D;
      var yT = wrap(cx, e.n.toUpperCase(), 86, 330, W - 172, 58, false, 2);
      if (ur && inf) { cx.direction = "rtl"; cx.textAlign = "right"; cx.fillStyle = "#e7b94f"; cx.font = "600 34px " + F_UR; cx.fillText(inf.n, W - 86, yT + 26); cx.direction = "ltr"; }
      var y = 480;
      if (mode === "pred") {
        var my = preds()[eid(e)] || "range";
        cx.fillStyle = "#e7b94f"; rr(cx, 50, y, W - 100, 200, 30); cx.fill();
        cx.fillStyle = "#1c1405"; cx.textAlign = "center";
        cx.font = ur ? "600 40px " + F_UR : "800 44px " + F_D; cx.direction = ur ? "rtl" : "ltr";
        cx.fillText(ur ? "میرا اندازہ" : "MY CALL", W / 2, y + 66);
        cx.font = ur ? "600 56px " + F_UR : "800 74px " + F_D; cx.fillText(predLabel(e, my), W / 2, y + 160); cx.direction = "ltr";
        y += 240;
        cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = ur ? "400 34px " + F_UR : "700 36px " + F_B; cx.direction = ur ? "rtl" : "ltr";
        y = wrap(cx, ur ? "آپ کا اندازہ کیا ہے؟ اپنا اندازہ لگائیں اور نتیجہ دیکھیں 👇" : "What is your call? Make yours and check the result 👇", W / 2, y + 40, W - 160, ur ? 70 : 48, ur, 2);
        cx.direction = "ltr"; y += 20;
      }
      /* numbers */
      var boxes = [[UR ? "فورکاسٹ" : "FORECAST", e.f || "—"], [UR ? "پریویس" : "PREVIOUS", e.p || "—"], [UR ? "ایکچوئل" : "ACTUAL", e.a || (UR ? "انتظار" : "pending")]];
      if (ur) boxes.reverse();
      var bw = (W - 100 - 40) / 3;
      boxes.forEach(function (bx, j) {
        var x = 50 + j * (bw + 20), act = bx[0] === "ACTUAL" || bx[0] === "ایکچوئل", v = act ? verdict(e) : 0;
        cx.fillStyle = act ? (v > 0 ? "rgba(47,177,113,.22)" : v < 0 ? "rgba(229,72,77,.22)" : "rgba(255,255,255,.07)") : "rgba(255,255,255,.07)"; rr(cx, x, y, bw, 170, 22); cx.fill();
        cx.strokeStyle = act ? "#e7b94f" : "rgba(231,185,79,.35)"; cx.lineWidth = 2; rr(cx, x, y, bw, 170, 22); cx.stroke();
        cx.textAlign = "center"; cx.fillStyle = "#9aa4ba"; cx.font = ur ? "400 26px " + F_UR : "700 24px " + F_B; cx.direction = ur ? "rtl" : "ltr"; cx.fillText(bx[0], x + bw / 2, y + 50); cx.direction = "ltr";
        cx.fillStyle = act ? (v > 0 ? "#38d189" : v < 0 ? "#ff6b6f" : "#fff") : "#fff"; cx.font = (/[^\x00-\x7F]/.test(bx[1]) ? "600 34px " + F_UR : "700 56px " + F_M); cx.fillText(bx[1], x + bw / 2, y + 128);
      });
      y += 210;
      /* result / scenarios */
      cx.direction = ur ? "rtl" : "ltr"; cx.textAlign = ur ? "right" : "left"; var tx = ur ? W - 80 : 80;
      var b = inf ? inf.b : 0, lines = [];
      if (e.a && verdict(e)) lines.push(["✅ " + (UR ? "نتیجہ: " : "Result: ") + resultLine(e, inf), "#e7b94f"]);
      else if (b) { lines.push(["▲ " + X.hi + ": " + curName(e.c) + " " + X.up + (e.c === "USD" ? "، " + X.gDown : ""), "#38d189"]); lines.push(["▼ " + X.lo + ": " + curName(e.c) + " " + X.down + (e.c === "USD" ? "، " + X.gUp : ""), "#ff6b6f"]); }
      else if (e.k === "fomc" || e.k === "speech" || e.k === "rate") { lines.push(["▲ " + X.hawk + (e.c === "USD" ? " → " + X.gDown : ""), "#38d189"]); lines.push(["▼ " + X.dove + (e.c === "USD" ? " → " + X.gUp : ""), "#ff6b6f"]); }
      lines.forEach(function (l) { if (y > 1060) return; cx.fillStyle = l[1]; cx.font = ur ? "600 32px " + F_UR : "700 34px " + F_B; y = wrap(cx, l[0], tx, y + 20, W - 160, ur ? 66 : 46, ur, 2); });
      /* short lesson */
      var txt = L ? L[0] + (UR ? "" : " " + L[1]) : (inf ? inf.w : "");
      if (txt && y < 1000 && mode !== "pred") { cx.fillStyle = "#dfe4ee"; cx.font = ur ? "400 28px " + F_UR : "400 30px " + F_B; y = wrap(cx, txt, tx, y + 34, W - 160, ur ? 62 : 42, ur, Math.max(1, Math.floor((1120 - y) / (ur ? 62 : 42)))); }
      cx.direction = "ltr";
      /* footer */
      cx.fillStyle = "#e7b94f"; cx.textAlign = "center"; cx.direction = ur ? "rtl" : "ltr"; cx.font = ur ? "600 28px " + F_UR : "700 26px " + F_B;
      cx.fillText(ur ? "آج کی تمام نیوز، مکمل وضاحت اور فری کورسز 👇" : "All of today's news, full explanations and free courses 👇", W / 2, H - 196); cx.direction = "ltr";
      cx.fillStyle = "#e7b94f"; rr(cx, 40, H - 170, W - 80, 130, 26); cx.fill();
      cx.fillStyle = "#1c1405"; cx.textAlign = "center"; cx.font = "800 48px " + F_D; cx.fillText(SITE + "/forex-calendar", W / 2, H - 112);
      cx.font = "700 30px " + F_B; cx.fillText("WhatsApp " + WA + "  ·  Dr. Qazi Abdul Basit", W / 2, H - 66);
      return new Promise(function (res) { c.toBlob(function (bl) { res({ blob: bl, url: c.toDataURL("image/png") }); }, "image/png"); });
    });
  }
  function shareText(e, mode) {
    var inf = INFO[e.k + "|" + e.c], p = parts(e.t), link = PAGE + "#ev=" + eid(e);
    var nm = e.n + (UR && inf ? " (" + inf.n + ")" : "");
    var t = UR ? "📅 نیوز: " + nm + " – " + curName(e.c) + "\nٹائم: " + dayTitle(p.key) + "، " + hhmm(p) + " پاکستان ٹائم\nفورکاسٹ: " + (e.f || "—") + " | پریویس: " + (e.p || "—") + (e.a ? " | ایکچوئل: " + e.a : "")
               : "📅 " + nm + " (" + e.c + ") – " + dayTitle(p.key) + ", " + hhmm(p) + " PKT\nForecast: " + (e.f || "—") + " | Previous: " + (e.p || "—") + (e.a ? " | Actual: " + e.a : "");
    if (mode === "pred") t += "\n" + (UR ? "میرا اندازہ: " : "My call: ") + predLabel(e, preds()[eid(e)] || "range") + (UR ? "\nآپ کا اندازہ کیا ہے؟ یہاں لگائیں:" : "\nWhat's yours? Make your call here:");
    else if (e.a) t += "\n" + resultLine(e, inf);
    t += "\n" + (UR ? "مکمل وضاحت اور آج کی تمام نیوز: " : "Full explanation and all of today's news: ") + link + "\n— Qazi Forex Tips | WhatsApp " + WA;
    return t;
  }
  var modal = null;
  function openShare(e, mode) {
    if (!modal) {
      modal = document.createElement("div"); modal.className = "sh-m"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true");
      modal.innerHTML = '<div class="sh-c"><button type="button" class="sh-x" aria-label="Close">✕</button><img alt="" class="sh-img"><div class="sh-b"></div><p class="sh-n"></p></div>';
      document.body.appendChild(modal);
      modal.addEventListener("click", function (ev) { if (ev.target === modal || ev.target.closest(".sh-x")) modal.hidden = true; });
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && modal) modal.hidden = true; });
    }
    modal.hidden = false;
    var img = modal.querySelector(".sh-img"), bx = modal.querySelector(".sh-b"), note = modal.querySelector(".sh-n");
    img.removeAttribute("src"); bx.innerHTML = '<p class="sh-wait">' + (UR ? "کارڈ تیار ہو رہا ہے…" : "Making your card…") + "</p>"; note.textContent = "";
    var text = shareText(e, mode), link = PAGE + "#ev=" + eid(e), fname = "qazi-forex-tips-" + (e.k || "news") + "-" + eid(e) + ".png";
    card(e, mode).then(function (r) {
      img.src = r.url; img.alt = text.split("\n")[0];
      var file = null; try { file = new File([r.blob], fname, { type: "image/png" }); } catch (x) {}
      var canFile = file && navigator.canShare && navigator.canShare({ files: [file] });
      var h = "";
      if (canFile) h += '<button type="button" class="btn gold" data-sh="native">📤 ' + (UR ? "تصویر کے ساتھ شیئر کریں (واٹس ایپ، فیس بک)" : "Share with image (WhatsApp, Facebook)") + "</button>";
      h += '<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text) + '">' + (UR ? "واٹس ایپ پر بھیجیں" : "Send on WhatsApp") + "</a>";
      h += '<a class="btn fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link) + '">' + (UR ? "فیس بک پر شیئر کریں" : "Share on Facebook") + "</a>";
      h += '<a class="btn" download="' + fname + '" href="' + r.url + '">⬇ ' + (UR ? "تصویر ڈاؤن لوڈ کریں" : "Download image") + "</a>";
      h += '<button type="button" class="btn" data-sh="copy">' + (UR ? "ٹیکسٹ کاپی کریں" : "Copy text") + "</button>";
      bx.innerHTML = h;
      note.textContent = canFile ? "" : (UR ? "کمپیوٹر پر: تصویر ڈاؤن لوڈ کریں اور واٹس ایپ یا فیس بک پوسٹ میں لگا دیں۔" : "On a computer: download the image and attach it to your WhatsApp or Facebook post.");
      bx.onclick = function (ev) {
        var t = ev.target.closest("[data-sh]"); if (!t) return;
        if (t.dataset.sh === "native") navigator.share({ files: [file], text: text }).catch(function () {});
        if (t.dataset.sh === "copy") { try { navigator.clipboard.writeText(text); t.textContent = UR ? "کاپی ہو گیا ✓" : "Copied ✓"; } catch (x) {} }
      };
      try { if (window.gtag) gtag("event", "share_card", { event_category: "calendar", event_label: (e.k || e.n) + "|" + mode }); } catch (x) {}
    });
  }
  if (body) {
    var tog = function (tr) { if (!tr || !tr.dataset.x) return; var x = +tr.dataset.x; openId = openId === x ? null : x; render(); };
    body.addEventListener("click", function (ev) {
      var pb = ev.target.closest("[data-pred]"), sb = ev.target.closest("[data-share]");
      if (pb) { setPred(pb.dataset.id, pb.dataset.pred); render(); return; }
      if (sb) { var se = byId(sb.dataset.id); if (se) { if (LES) openShare(se, sb.dataset.share); else { loadLessons(); setTimeout(function () { openShare(se, sb.dataset.share); }, 600); } } return; }
      if (ev.target.closest("a, .cal-det")) return; tog(ev.target.closest("tr.cal-r"));
    });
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

  (function () { var m = location.hash.match(/ev=([A-Z]{3}-\d+)/); if (!m) return; var t = +m[1].split("-")[1] * 1000;
    for (var i = 0; i < EV.length; i++) if (eid(EV[i]) === m[1]) { openId = i; S.range = "all"; var c = EV[i]; if (!pass(c)) { S.imp[c.i] = 1; S.cur = {}; S.gold = 0; } break; }
    setTimeout(function () { var r = document.querySelector("tr.cal-r[aria-expanded=true]"); if (r) r.scrollIntoView({ block: "center" }); }, 400); })();
  bind(); render(); tick(); setInterval(tick, 1000); setInterval(render, 60000); refreshIfStale();
})();
