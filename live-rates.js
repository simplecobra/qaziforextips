/* Live rates in the visitor's browser.
   The pages already carry the numbers written by the GitHub job (data/rates.json, for Google).
   This script fetches the newest Gold / Silver (Kitco spot; gold-api.com fallback) and Bitcoin (CoinGecko) prices when the
   page opens, every minute and whenever the tab is shown again, and rewrites the numbers on the page. USD/PKR comes from data/rates.json
   (Twelve Data). If a source fails, the written numbers simply stay. */
(function () {
  var OZ = 31.1034768, TOLA = 11.6638038, KAR = [["24K", 24], ["22K", 22], ["21K", 21], ["18K", 18]];
  var page = (location.pathname.split("/").pop() || "index.html");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var rs = function (v) { return "Rs " + Math.round(v).toLocaleString("en-US"); };
  var rs2 = function (v) { return "Rs " + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var usd = function (v) { return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var cr = function (v) { return "Rs " + (v / 1e7).toFixed(2) + " Cr"; };
  var pct = function (v) { return v == null || !isFinite(v) ? "" : (v >= 0 ? "▲ " : "▼ ") + Math.abs(v).toFixed(2) + "%"; };
  var cls = function (v) { return v >= 0 ? "up" : "down"; };
  var pkt = function (d) { return d.toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", ",") + " PKT"; };
  function get(url) { return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  /* Kitco spot (bid, mid, ask) - real-time; gold-api.com lagged the market by 20-30 minutes (30 Nov 2026). */
  function kitco(sym) {
    return fetch("https://proxy.kitco.com/getPM?symbol=" + sym + "&currency=USD", { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw 0; return r.text();
    }).then(function (t) { var f = t.trim().split(","), mid = +f[5]; if (!(mid > 0)) throw 0; return { price: mid, src: "Kitco" }; });
  }
  function spot(sym) {   /* Kitco first, gold-api.com only as a fallback */
    return kitco(sym === "XAU" ? "AU" : "AG").catch(function () {
      return get("https://api.gold-api.com/price/" + sym).then(function (j) { return { price: +j.price, src: "gold-api.com" }; });
    });
  }
  function cached(key, url) {
    try { var c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c && Date.now() - c.t < 50000) return Promise.resolve(c.v); } catch (e) {}
    return (typeof url === "function" ? url() : get(url)).then(function (v) { try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {} return v; });
  }
  function ok(v, lo, hi) { return typeof v === "number" && v > lo && v < hi; }
  function setTime(when) {
    var t = $(".gr-time");
    if (t) t.innerHTML = t.innerHTML.replace(/Last update:[^·]*·/, "Last update: " + pkt(when) + " (live) ·");
  }
  function rows(html) { var tb = $(".gr-tbl tbody"); if (tb) tb.innerHTML = html; }


  /* Text between <!--R:name--> and <!--/R:name--> markers (written by update-rates.py) is replaced live too,
     so the intro, Urdu / Roman Urdu lines, FAQ answer, sarafa comparison and today's history row all show
     the same live rate as the big number (2 Dec 2026). */
  function markers(name) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_COMMENT), a = null, n;
    while ((n = w.nextNode())) { if (n.data === "R:" + name) a = n; else if (a && n.data === "/R:" + name && n.parentNode === a.parentNode) return [a, n]; }
    return null;
  }
  function getM(name) {
    var m = markers(name); if (!m) return null; var h = "", x = m[0].nextSibling;
    while (x && x !== m[1]) { h += x.nodeType === 1 ? x.outerHTML : x.nodeType === 3 ? x.textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;") : ""; x = x.nextSibling; }
    return h;
  }
  function setM(name, html) {
    var m = markers(name); if (!m) return;
    while (m[0].nextSibling && m[0].nextSibling !== m[1]) m[0].parentNode.removeChild(m[0].nextSibling);
    var t = document.createElement("template"); t.innerHTML = html; m[0].parentNode.insertBefore(t.content, m[1]);
  }
  var UR_M = ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"];
  function pktParts(d) {
    var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", weekday: "short", day: "numeric", month: "long", year: "numeric" })
      .formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); return o;
  }
  function num(v) { return Math.round(v).toLocaleString("en-US"); }
  function goldText(R, g, pkr, pg) {
    var t24 = pg * TOLA, t22 = t24 * 22 / 24, p = pktParts(new Date()), mi = ["January","February","March","April","May","June","July","August","September","October","November","December"].indexOf(p.month);
    var dEn = p.day + " " + p.month + " " + p.year, dUr = p.day + " " + UR_M[mi] + " " + p.year;
    setM("date", dEn);
    setM("sent", "The gold rate in Pakistan today, " + dEn + ", is <b>" + rs(t24) + " per tola</b> for 24K gold and <b>" + rs(t22) + " per tola</b> for 22K gold, based on the international price of " + usd(g) + " per ounce and a dollar rate of " + pkr.toFixed(2) + " rupees.");
    setM("ur", "آج " + dUr + " کو پاکستان میں 24 قیراط سونے کا ریٹ <b>" + num(t24) + " روپے فی تولہ</b> اور 22 قیراط سونا <b>" + num(t22) + " روپے فی تولہ</b> ہے۔");
    setM("ro", "Aaj " + dEn + " ko Pakistan mein 24K sone ka rate <b>" + rs(t24) + " fi tola</b> aur 22K ka <b>" + rs(t22) + " fi tola</b> hai.");
    var f = getM("faq1");
    if (f != null) {
      var tail = (/ The sarafa association rate[^<]*$/.exec(f) || [""])[0];
      setM("faq1", "On " + dEn + " the 24K gold rate in Pakistan is " + rs(t24) + " per tola and " + rs(pg * 10) + " per 10 grams, based on the international price of " + usd(g) + " per ounce and USD/PKR " + pkr.toFixed(2) + ". 22K gold is " + rs(t22) + " per tola." + tail);
    }
    var sa = getM("sarafa");
    if (sa) {
      var st = /24K gold (?:<b>)?Rs ([\d,]+)/.exec(sa);
      if (st) {
        var sv = +st[1].replace(/,/g, ""), d = t24 - sv, pc = d / sv * 100;
        setM("sarafa", sa.replace(/Our live market rate above is Rs [\d,]+, (?:higher|lower) by [\d,]+ rupees \([\d.]+%\)/,
          "Our live market rate above is " + rs(t24) + ", " + (d >= 0 ? "higher" : "lower") + " by " + num(Math.abs(d)) + " rupees (" + Math.abs(pc).toFixed(1) + "%)"));
      }
    }
    var h = getM("hist");
    if (h) {
      var rowsH = h.match(/<tr>[\s\S]*?<\/tr>/g) || [], today = p.weekday + " " + p.day + " " + p.month.slice(0, 3);
      if (rowsH.length > 1 && rowsH[0].indexOf("<td>" + today + "</td>") === 0 + rowsH[0].indexOf("<td>")) {
        var prev = /<td>[^<]*<\/td><td>Rs ([\d,]+)<\/td>/.exec(rowsH[1]);
        if (prev) {
          var ch = Math.round(t24) - +prev[1].replace(/,/g, "");
          rowsH[0] = "<tr><td>" + today + "</td><td>" + rs(t24) + "</td><td>" + usd(g) + "</td><td>" + pkr.toFixed(2) + "</td><td><span class=\"" + (ch >= 0 ? "up" : "down") + "\">" + (ch >= 0 ? "+" : "−") + num(Math.abs(ch)) + "</span></td></tr>";
          setM("hist", rowsH.join(""));
        }
      }
    }
  }
  function gold(R, g) {
    var pkr = R.usdpkr, pg = g * pkr / OZ, prevPg = (R.gold.usd_prev || g) * (R.usdpkr_prev || pkr) / OZ;
    var t24 = pg * TOLA, chg = t24 - prevPg * TOLA, chgP = R.gold.usd_prev ? (g / R.gold.usd_prev - 1) * 100 : 0;
    var big = $(".gr-big"); if (big) big.textContent = rs(t24);
    var c = $(".gr-card .gr-chg");
    if (c) { c.className = "gr-chg " + cls(chg); c.textContent = (chg >= 0 ? "+" : "−") + Math.abs(Math.round(chg)).toLocaleString("en-US") + " (" + pct(chgP) + ") vs previous close"; }
    var m = $(".gr-mini");
    if (m) m.innerHTML = '<div><i>10 gram (24K)</i><b>' + rs(pg * 10) + '</b></div><div><i>1 gram (24K)</i><b>' + rs(pg) + '</b></div><div><i>Gold / ounce</i><b>' + usd(g) + '</b></div><div><i>USD / PKR</i><b>' + pkr.toFixed(2) + '</b></div>';
    rows(KAR.map(function (k) { var f = k[1] / 24; return '<tr><th scope="row">' + k[0] + ' gold</th><td>' + rs(pg * f * TOLA) + '</td><td>' + rs(pg * f * 10) + '</td><td>' + rs(pg * f) + '</td><td>' + rs(pg * f * OZ) + '</td></tr>'; }).join(""));
    if (window.QFT_D) { window.QFT_D.g1 = {}; KAR.forEach(function (k) { window.QFT_D.g1[k[0]] = Math.round(pg * k[1] / 24); }); }
    try { goldText(R, g, pkr, pg); } catch (e) {}
  }
  function silver(R, s) {
    var pkr = R.usdpkr, sg = s * pkr / OZ, tola = sg * TOLA;
    var big = $(".gr-big"); if (big) big.textContent = rs(tola);
    var c = $(".gr-card .gr-chg");
    if (c && R.silver && R.silver.tola) {
      var mm = /([+−-])([\d,]+)/.exec(c.textContent);
      if (mm) { var base = R.silver.tola - (mm[1] === "+" ? 1 : -1) * +mm[2].replace(/,/g, ""), d = Math.round(tola - base);
        c.className = "gr-chg " + cls(d); c.textContent = (d >= 0 ? "+" : "−") + Math.abs(d).toLocaleString("en-US") + " vs previous day"; }
    }
    var m = $(".gr-mini");
    if (m) m.innerHTML = '<div><i>10 gram</i><b>' + rs(sg * 10) + '</b></div><div><i>1 kg</i><b>' + rs(sg * 1000) + '</b></div><div><i>Silver / ounce</i><b>' + usd(s) + '</b></div><div><i>USD / PKR</i><b>' + pkr.toFixed(2) + '</b></div>';
    rows([["Pure silver (999)", 1], ["Sterling silver (925)", .925]].map(function (r) { var g = sg * r[1]; return '<tr><th scope="row">' + r[0] + '</th><td>' + rs(g * TOLA) + '</td><td>' + rs(g * 10) + '</td><td>' + rs2(g) + '</td><td>' + rs(g * 1000) + '</td><td>' + rs(g * OZ) + '</td></tr>'; }).join(""));
    var nisS = Math.round(tola * 52.5), nisG = Math.round(R.gold.karats["24K"].tola * 7.5);
    var n = $(".gr-nis");
    if (n) n.innerHTML = '<div><i>Silver nisab · 52.5 tola</i><b>' + rs(nisS) + '</b><span>612.36 g of pure silver</span></div><div><i>Gold nisab · 7.5 tola</i><b>' + rs(nisG) + '</b><span>87.48 g of 24K gold</span></div><div><i>Zakat on the silver nisab (2.5%)</i><b>' + rs(nisS * .025) + '</b><span>2.5% of ' + rs(nisS) + '</span></div>';
    if (window.QFT_D) { window.QFT_D.g1 = sg; window.QFT_D.nisS = nisS; }
  }
  function btc(R, b) {
    var p = b.pkr, big = $(".gr-big"); if (big) big.textContent = rs(p);
    var c = $(".gr-card .gr-chg");
    if (c && b.usd_24h_change != null) { c.className = "gr-chg " + cls(b.usd_24h_change); c.textContent = pct(b.usd_24h_change) + " in 24 hours · " + cr(p); }
    var cells = document.querySelectorAll(".gr-mini b"); if (cells[0]) cells[0].textContent = "$" + Math.round(b.usd).toLocaleString("en-US");
    rows([0.0001, 0.001, 0.01, 0.1, 0.5, 1].map(function (a) { return '<tr><th scope="row">' + a + ' BTC</th><td>' + rs(a * p) + '</td><td>' + usd(a * b.usd) + '</td></tr>'; }).join(""));
    if (window.QFT_D) { window.QFT_D.pkr = p; window.QFT_D.usd = b.usd; }
  }
  function home(R, g, s, b) {
    var box = document.querySelectorAll("#rates .lrate b"), sp = document.querySelectorAll("#rates .lrate span");
    if (g && box[0]) { box[0].textContent = rs(g * R.usdpkr / OZ * TOLA); if (R.gold.usd_prev && sp[0]) { var cp = (g / R.gold.usd_prev - 1) * 100; sp[0].className = cls(cp); sp[0].textContent = pct(cp); } }
    if (s && box[1]) { box[1].textContent = rs(s * R.usdpkr / OZ * TOLA); if (sp[1]) sp[1].textContent = usd(s) + "/oz"; }
    if (b && box[3]) { box[3].textContent = cr(b.pkr); if (sp[3] && b.usd_24h_change != null) { sp[3].className = cls(b.usd_24h_change); sp[3].textContent = pct(b.usd_24h_change); } }
  }
  function note(R, g, s, b, now, lsrc) {
    var el = document.getElementById("ratesSrc"); if (!el || !R.updated) return;
    var hm = function (d) { return d.toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit" }) + " PKT"; };
    var fileT = new Date(R.updated), age = now - fileT, d = now.getUTCDay(), hr = now.getUTCHours();
    var closed = d === 6 || (d === 0 && hr < 22) || (d === 5 && hr >= 21);
    var live = [g && "Gold", s && "Silver", b && "Bitcoin"].filter(Boolean);
    var fileTxt = pkt(fileT) + (closed ? " (market closed)" : age > 3600000 ? ' <span class="dl">(delayed)</span>' : "");
    el.innerHTML = (live.length ? '<span class="lv">● Live</span> ' + live.join(", ") + " at " + hm(now) + " (" + (lsrc || "Kitco") + ", CoinGecko) · " : "")
      + (live.length === 3 ? "USD/PKR" : live.length ? "Other prices" : "Prices") + " as of " + fileTxt + " (" + (live.length === 3 ? "Twelve Data" : (R.sources || ["Twelve Data"]).map(function (x) { return x.split(" (")[0]; }).join(", ")) + ") · For information only";
  }
  function refire() { ["cW", "zW"].forEach(function (id) { var e = document.getElementById(id); if (e) e.dispatchEvent(new Event("input")); }); }

  function run() {
    var isGold = page === "gold-rate-pakistan.html", isSilver = page === "silver-rate-pakistan.html",
        isBtc = page === "bitcoin-price-pakistan.html", isHome = page === "index.html" || page === "";
    if (!(isGold || isSilver || isBtc || isHome)) return;
    get("data/rates.json?t=" + Math.floor(Date.now() / 120000)).then(function (R) {
      if (!R || !ok(R.usdpkr, 50, 2000)) return;
      var jobs = [
        (isGold || isSilver || isHome) ? cached("qftXAU2", function () { return spot("XAU"); }).catch(function () { return null; }) : null,
        (isSilver || isHome) ? cached("qftXAG2", function () { return spot("XAG"); }).catch(function () { return null; }) : null,
        (isBtc || isHome) ? cached("qftBTC", "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,pkr&include_24hr_change=true").catch(function () { return null; }) : null
      ];
      return Promise.all(jobs).then(function (a) {
        var near = function (v, ref) { return !ref || Math.abs(v / ref - 1) < 0.04; };
        var g = a[0] && ok(+a[0].price, 500, 50000) && near(+a[0].price, R.gold && R.gold.usd_oz) ? +a[0].price : null;
        var s = a[1] && ok(+a[1].price, 1, 1000) && near(+a[1].price, R.silver && R.silver.usd_oz) ? +a[1].price : null;
        var lsrc = (a[0] && a[0].src) || (a[1] && a[1].src) || "Kitco";
        var b = a[2] && a[2].bitcoin && ok(a[2].bitcoin.pkr, 1e5, 1e11) ? a[2].bitcoin : null;
        var now = new Date(), done = false;
        if (isGold && g) { gold(R, g); done = true; }
        if (isSilver && s) { silver(R, s); done = true; }
        if (isBtc && b) { btc(R, b); done = true; }
        if (isHome) { home(R, g, s, b); note(R, g, s, b, now, lsrc); }
        if (done) { setTime(now); refire(); }
      });
    }).catch(function () {});
  }
  run();
  setInterval(function () { if (!document.hidden) run(); }, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) run(); });
})();
