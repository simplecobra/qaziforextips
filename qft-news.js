/* QFT market news panel for the live chart (29 Dec 2026). Loaded by qft-live-chart.js on first open, so the chart itself carries none of it.
   Headline + time + source + link only (never article text). Data: feed.qaziforextips.com/news (feed-node/news.mjs), our own calendar results and our own analyses. No signals, no direction calls. */
(function () {
  "use strict";
  var URLN = "https://feed.qaziforextips.com/news", A = null, EL = null, IT = [], CAL = [], AN = [], F = "", seen = 0, err = false, loaded = false, tm = 0, last = 0;
  var T = {
    en: { title: "Market news", all: "All", crypto: "Crypto", fx: "Forex", none: "No news here in the last few days.", other: "Nothing recent for this chart, so all news is shown.", load: "Loading news…", bad: "News could not load. It will try again by itself.", mv: "Can move", next: "Next", res: "Result", fc: "forecast", pv: "previous", now: "now", m: "m ago", h: "h ago", our: "Our analysis", cal: "Full calendar", close: "Close", src: "Headlines open on the publisher's website. Sources: Federal Reserve, ECB, SEC", gd: "news index by ", foot: "News can move price either way. For education, not trade advice.", today: "Today", yes: "Yesterday", "in": "in ", nw: "new" },
    ur: { title: "مارکیٹ نیوز", all: "سب", crypto: "کرپٹو", fx: "فاریکس", none: "پچھلے چند دنوں میں یہاں کوئی نیوز نہیں۔", other: "اس چارٹ کی کوئی تازہ نیوز نہیں، اس لیے سب نیوز دکھائی جا رہی ہیں۔", load: "نیوز لوڈ ہو رہی ہیں…", bad: "نیوز لوڈ نہیں ہوئیں، خود دوبارہ کوشش ہو گی۔", mv: "اثر ہو سکتا ہے", next: "اگلی نیوز", res: "رزلٹ", fc: "توقع", pv: "پچھلا", now: "ابھی", m: " منٹ پہلے", h: " گھنٹے پہلے", our: "ہمارا تجزیہ", cal: "پورا کیلنڈر", close: "بند کریں", src: "ہیڈ لائن پر کلک کریں تو نیوز اصل ویب سائٹ پر کھلتی ہے۔ ذرائع: Federal Reserve، ECB، SEC", gd: "نیوز انڈیکس: ", foot: "نیوز سے پرائس کسی بھی طرف جا سکتی ہے۔ یہ صرف سیکھنے کے لیے ہے، ٹریڈ کا مشورہ نہیں۔", today: "آج", yes: "کل", "in": "باقی: ", nw: "نئی" }
  };
  var N = { GOLD: ["Gold", "گولڈ"], OIL: ["Oil", "آئل"], CRYPTO: ["Crypto", "کرپٹو"], STOCKS: ["Stocks", "سٹاکس"], USD: ["USD", "ڈالر"], EUR: ["EUR", "یورو"], GBP: ["GBP", "پاؤنڈ"], JPY: ["JPY", "ین"], CNY: ["CNY", "یوآن"], AUD: ["AUD", "آسٹریلین ڈالر"], CAD: ["CAD", "کینیڈین ڈالر"], CHF: ["CHF", "سوئس فرانک"], NZD: ["NZD", "نیوزی لینڈ ڈالر"] };
  var FX = ["USD", "EUR", "GBP", "JPY", "CNY", "AUD", "CAD", "CHF", "NZD"];
  function ur() { return A && A.lang() === "ur"; }
  function L() { return T[ur() ? "ur" : "en"]; }
  function E(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nm(k) { return N[k] ? N[k][ur() ? 1 : 0] : k; }
  /* what the open chart depends on */
  function want() { var id = String(A.sym()).toUpperCase(), g = A.grp(), w = [];
    if (/^(XAU|XAG|XPT|XPD|PAXG|GOLD|GC|SI)/.test(id) || g === "metal") return ["GOLD", "USD"];
    if (g === "energy" || /OIL|BRENT|WTI/.test(id)) return ["OIL", "USD"];
    if (g === "index") return ["STOCKS"].concat(/^(US|NAS|SPX)/.test(id) ? ["USD"] : /GER|EU|FRA/.test(id) ? ["EUR"] : /UK/.test(id) ? ["GBP"] : /JP/.test(id) ? ["JPY"] : []);
    if (g === "crypto") return ["CRYPTO"];
    if (/DXY|USDX/.test(id)) return ["USD"];
    FX.forEach(function (c) { if (id.slice(0, 3) === c || id.slice(3, 6) === c) w.push(c); });
    return w.length ? w : ["STOCKS", "USD"]; }
  function hit(g, w) { return g.some(function (x) { return x === "ALL" || w.indexOf(x) >= 0; }); }
  function get(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function calTags(c) { return c === "ALL" ? ["ALL"] : c === "USD" ? ["USD", "GOLD"] : [c]; }
  function load() { last = Date.now(); var day = Math.floor(last / 600000);
    return Promise.all([get(URLN).then(function (d) { IT = d.items || []; err = false; }, function () { err = true; }),
      get("/data/calendar.json?" + day).then(function (d) { CAL = d.events || []; }, function () {}),
      AN.length ? 0 : get("/data/fundamental-analyses.json?" + day).then(function (d) { AN = Array.isArray(d) ? d : []; }, function () {})]).then(function () { loaded = true; draw(); }); }
  function rows() { var now = Date.now() / 1000, o = IT.map(function (x) { return { t: x.t, s: x.s, h: x.h, u: x.u, g: x.g || [], o: x.o }; });
    CAL.forEach(function (e) { if (e.a && e.t < now && e.t > now - 4 * 86400) o.push({ t: e.t, r: e, s: L().res, g: calTags(e.c) }); });
    AN.forEach(function (a) { var t = Date.parse(a.date + "T12:00:00Z") / 1000; if (t > now - 14 * 86400) o.push({ t: Math.min(t, now), s: L().our, h: ur() ? a.title_ur : a.title_en, u: "/" + a.url, g: ["GOLD", "USD"].concat(FX.filter(function (c) { return String(a.focus).indexOf(c) >= 0 && c !== "USD"; })), q: 1 }); });
    return o.sort(function (a, b) { return b.t - a.t; }); }
  function ago(t) { var s = Date.now() / 1000 - t; if (s < 60) return L().now; if (s < 3600) return Math.floor(s / 60) + L().m; if (s < 86400) return Math.floor(s / 3600) + L().h; return new Date(t * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); }
  function dk(t) { return new Date(t * 1000).toDateString(); }
  function dl(t) { var k = dk(t), n = Date.now() / 1000; return k === dk(n) ? L().today : k === dk(n - 86400) ? L().yes : new Date(t * 1000).toLocaleDateString(ur() ? "ur-PK" : "en-GB", { weekday: "long", day: "numeric", month: "short", numberingSystem: "latn" }); }
  function cd(s) { var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return "\u2066" + (d ? d + "d " + h + "h" : h ? h + "h " + m + "m" : Math.max(1, m) + "m") + "\u2069"; }
  function item(x) { var isUr = x.q && ur(), mv = x.g.filter(function (k) { return N[k]; }).slice(0, 4).map(nm).join(ur() ? "، " : ", "), h, r = x.r;
    if (r) h = '<div class="nh" dir="ltr"><b>' + E(r.c) + "</b> " + E(r.n) + ": <b>" + E(r.a) + "</b></div>" + (r.f || r.p ? '<div class="nr">' + (r.f ? L().fc + ' <bdi dir="ltr">' + E(r.f) + "</bdi>" : "") + (r.f && r.p ? " · " : "") + (r.p ? L().pv + ' <bdi dir="ltr">' + E(r.p) + "</bdi>" : "") + "</div>" : "");
    else h = '<a class="nh' + (isUr ? " u" : "") + '" dir="' + (isUr ? "rtl" : "ltr") + '" href="' + E(x.u) + '" target="_blank" rel="noopener' + (x.q ? "" : " nofollow") + '">' + E(x.h) + "</a>";
    return '<li><div class="nm"><span class="ns' + (x.o || r ? " of" : "") + '">' + E(x.s) + "</span><time>" + E(ago(x.t)) + "</time></div>" + h + (mv ? '<div class="ng">' + L().mv + ": " + E(mv) + "</div>" : "") + "</li>"; }
  function draw() { if (!EL) return; var b = EL.querySelector(".nwl"), sc = b ? b.scrollTop : 0, w = want(), all = rows(), now = Date.now() / 1000, note = "";
    var lst = F === "all" ? all : F === "crypto" ? all.filter(function (x) { return hit(x.g, ["CRYPTO"]); }) : F === "fx" ? all.filter(function (x) { return hit(x.g, FX); }) : all.filter(function (x) { return hit(x.g, w); });
    if (!F && lst.length < 1 && all.length) { lst = all; note = '<p class="nn">' + L().other + "</p>"; }
    var nx = CAL.filter(function (e) { return e.i === "H" && !e.d && e.t > now && (F || hit(calTags(e.c), w.concat("USD"))); }).sort(function (a, c) { return a.t - c.t; })[0], day = "", h = "";
    lst.slice(0, 80).forEach(function (x) { var k = dk(x.t); if (k !== day) { if (day) h += "</ul>"; day = k; h += "<h6>" + dl(x.t) + "</h6><ul>"; } h += item(x); }); if (day) h += "</ul>";
    if (!lst.length) h = '<p class="nn">' + (!loaded ? L().load : err ? L().bad : L().none) + "</p>"; else if (err) note += '<p class="nn">' + L().bad + "</p>";
    var tab = function (k, t) { return '<button type="button" data-nf="' + k + '" aria-pressed="' + (F === k) + '">' + E(t) + "</button>"; };
    EL.dir = ur() ? "rtl" : "ltr"; EL.classList.toggle("ur", ur());
    EL.innerHTML = '<div class="nwt"><b>' + L().title + '</b><button type="button" data-nx aria-label="' + L().close + '">✕</button></div><div class="nwf">' + tab("", A.lbl()) + tab("all", L().all) + tab("fx", L().fx) + tab("crypto", L().crypto) + "</div>" +
      (nx ? '<a class="nwn" href="/forex-calendar.html" target="_blank" rel="noopener"><span>' + L().next + ': <bdi dir="ltr">' + E(nx.c + " " + nx.n) + "</bdi></span><b>" + L()["in"] + cd(nx.t - now) + "</b></a>" : "") +
      '<div class="nwl" tabindex="0">' + note + h + '<p class="nft">' + L().src + (IT.some(function (x) { return !x.o; }) ? (ur() ? "، " : "; ") + L().gd + '<a href="https://www.gdeltproject.org/" target="_blank" rel="noopener nofollow">GDELT Project</a>' : "") + ". " + L().foot + "</p></div>";
    EL.querySelector(".nwl").scrollTop = sc; }
  function css() { var s = document.createElement("style"), P = "#qlc .qlc-nw "; s.textContent =
    P + ".nwt{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--line)}" + P + ".nwt b{flex:1;font-weight:700}" + P + ".nwt button{border:0;background:none;color:var(--ink);cursor:pointer;font-size:15px;width:32px;height:32px;border-radius:6px}" + P + ".nwt button:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}" +
    P + ".nwf{display:flex;gap:4px;padding:8px 10px;border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}" + P + ".nwf button{flex:none;border:0;background:none;color:var(--ink);opacity:.75;border-radius:7px;padding:5px 9px;cursor:pointer;font-family:inherit;font-weight:600;font-size:12.5px;line-height:1.4}" + P + '.nwf button[aria-pressed="true"]{background:color-mix(in srgb,var(--gold) 18%,transparent);opacity:1}' +
    P + ".nwn{display:flex;gap:10px;justify-content:space-between;align-items:baseline;padding:8px 12px;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:12.5px;background:color-mix(in srgb,var(--ink) 4%,transparent)}" + P + ".nwn b{flex:none;font-weight:600}" +
    P + ".nwl{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px 12px 14px;outline-offset:-2px}" + P + "h6{margin:12px 0 2px;font-family:inherit;font-weight:600;font-size:12.5px;line-height:1.4;opacity:.7}" + P + "ul{list-style:none;margin:0;padding:0}" + P + "li{padding:9px 0;border-bottom:1px solid color-mix(in srgb,var(--line) 70%,transparent)}" +
    P + ".nm{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;opacity:.8}" + P + ".ns.of{font-weight:700}" + P + ".nh{display:block;color:var(--ink);text-decoration:none;font:500 13.5px/1.42 var(--f-body);margin:2px 0;text-align:left;overflow-wrap:anywhere}" + P + ".nh.u{font:400 15px/2 'Noto Nastaliq Urdu',serif;text-align:right}" + P + "a.nh:hover," + P + "a.nh:focus-visible{text-decoration:underline;text-underline-offset:3px}" +
    P + ".nr," + P + ".ng{font-size:12px;opacity:.75}" + P + ".nn{opacity:.8;margin:12px 0}" + P + ".nft{margin:14px 0 0;font-size:11.5px;opacity:.7}" + P + ".nft a{color:inherit}" + P + "button:focus-visible," + P + "a:focus-visible{outline:2px solid var(--gold)}" +
    "#qlc .qlc-nw.ur{font-family:Inter,'Noto Nastaliq Urdu',serif;line-height:2}" + P.replace("nw ", "nw.ur ") + "h6," + P.replace("nw ", "nw.ur ") + ".nwf button{line-height:2}"; document.head.appendChild(s); }
  function tick() { if (!EL || EL.hidden || document.hidden) return; if (Date.now() - last > 118000) load(); else draw(); }
  window.QFTNW = {
    open: function (api) { if (!A) { A = api; EL = A.el; css();
        EL.addEventListener("click", function (e) { e.stopPropagation(); var f = e.target.closest("[data-nf]"); if (f) { F = f.getAttribute("data-nf"); draw(); EL.querySelector(".nwl").scrollTop = 0; return; } if (e.target.closest("[data-nx]")) A.close(); });
        setInterval(tick, 60000); document.addEventListener("visibilitychange", tick); }
      draw(); if (Date.now() - last > 60000) load(); },
    sym: function () { draw(); }, _want: function () { return want(); } };
})();
