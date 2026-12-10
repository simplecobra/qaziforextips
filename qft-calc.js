/* QFT Forex Calculators: pip value, margin, profit/loss, risk:reward, drawdown, pivot points, Fibonacci.
   One file for every calculator page. The page has <div class="calc" id="calc" data-calc="pip|margin|profit|rr|dd|pivot|fib">.
   Live prices: Deriv public WebSocket (forex, Gold, Silver) and Binance (Bitcoin), filled into the price boxes; every box stays editable.
   Account currency: USD. Gold: 1 lot = 100 oz, 1 pip = $0.10 of price (same as our Lot Size Calculator). */
(function () {
  "use strict";
  /* p = pip size, cs = contract size of 1 lot, b/q = base/quote currency, d = price decimals */
  var S = {}, add = function (k, p, cs, d, n) { S[k] = { p: p, cs: cs, b: k.slice(0, 3), q: k.slice(3, 6), d: d, n: n || "" }; };
  ["EURUSD", "GBPUSD", "AUDUSD", "NZDUSD", "USDCHF", "USDCAD", "EURGBP", "EURAUD", "EURCAD", "EURCHF", "EURNZD", "GBPAUD", "GBPCAD", "GBPCHF", "GBPNZD", "AUDCAD", "AUDCHF", "AUDNZD", "NZDCAD", "CADCHF"].forEach(function (k) { add(k, 0.0001, 1e5, 5); });
  ["USDJPY", "EURJPY", "GBPJPY", "AUDJPY", "CADJPY", "CHFJPY", "NZDJPY"].forEach(function (k) { add(k, 0.01, 1e5, 3); });
  add("XAUUSD", 0.1, 100, 2, "Gold"); add("XAGUSD", 0.01, 5000, 3, "Silver"); add("BTCUSD", 1, 1, 2, "Bitcoin");
  var ORDER = ["XAUUSD", "EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD", "USDCHF", "NZDUSD", "XAGUSD", "BTCUSD", "EURJPY", "GBPJPY", "EURGBP", "AUDJPY", "CADJPY", "CHFJPY", "NZDJPY", "EURAUD", "EURCAD", "EURCHF", "EURNZD", "GBPAUD", "GBPCAD", "GBPCHF", "GBPNZD", "AUDCAD", "AUDCHF", "AUDNZD", "NZDCAD", "CADCHF"];
  /* how to turn 1 unit of a currency into USD, from a USD major */
  var CONV = { USD: null, EUR: ["EURUSD", 1], GBP: ["GBPUSD", 1], AUD: ["AUDUSD", 1], NZD: ["NZDUSD", 1], JPY: ["USDJPY", -1], CHF: ["USDCHF", -1], CAD: ["USDCAD", -1] };

  /* ---------- pure maths (also used by the tests) ---------- */
  var M = {
    usdPer: function (ccy, px) { var c = CONV[ccy]; if (!c) return 1; var v = px[c[0]]; if (!(v > 0)) return NaN; return c[1] > 0 ? v : 1 / v; },
    pipValue: function (sym, lots, px) { var s = S[sym]; return s.cs * s.p * lots * M.usdPer(s.q, px); },
    notional: function (sym, lots, price, px) { var s = S[sym]; return lots * s.cs * price * M.usdPer(s.q, px); },
    margin: function (sym, lots, price, lev, px) { return M.notional(sym, lots, price, px) / lev; },
    profit: function (sym, dir, lots, open, close, px) { var s = S[sym]; return (close - open) * dir * lots * s.cs * M.usdPer(s.q, px); },
    rr: function (entry, sl, tp) { var r = Math.abs(entry - sl), w = Math.abs(tp - entry); return r > 0 ? w / r : NaN; },
    breakeven: function (rr) { return 1 / (1 + rr); },
    expectancy: function (win, rr) { return win * rr - (1 - win); },
    recover: function (dd) { return dd >= 1 ? Infinity : dd / (1 - dd); },
    streakDD: function (risk, n) { return 1 - Math.pow(1 - risk, n); },
    /* chance of at least one run of n losses in a row within m trades, loss probability q */
    streakProb: function (q, n, m) { if (n <= 0) return 1; var st = new Array(n).fill(0); st[0] = 1; var hit = 0;
      for (var t = 0; t < m; t++) { var nx = new Array(n).fill(0); for (var k = 0; k < n; k++) { var v = st[k]; if (!v) continue; nx[0] += v * (1 - q); if (k + 1 >= n) hit += v * q; else nx[k + 1] += v * q; } st = nx; }
      return hit; },
    pivots: function (H, L, C) { var R = H - L, P = (H + L + C) / 3, W = (H + L + 2 * C) / 4;
      return {
        classic: { P: P, R1: 2 * P - L, S1: 2 * P - H, R2: P + R, S2: P - R, R3: H + 2 * (P - L), S3: L - 2 * (H - P) },
        fib: { P: P, R1: P + 0.382 * R, S1: P - 0.382 * R, R2: P + 0.618 * R, S2: P - 0.618 * R, R3: P + R, S3: P - R },
        cam: { P: P, R1: C + R * 1.1 / 12, S1: C - R * 1.1 / 12, R2: C + R * 1.1 / 6, S2: C - R * 1.1 / 6, R3: C + R * 1.1 / 4, S3: C - R * 1.1 / 4, R4: C + R * 1.1 / 2, S4: C - R * 1.1 / 2 },
        woodie: { P: W, R1: 2 * W - L, S1: 2 * W - H, R2: W + R, S2: W - R, R3: H + 2 * (W - L), S3: L - 2 * (H - W) } }; },
    fib: function (H, L, up) { var R = H - L, ret = [0, 0.236, 0.382, 0.5, 0.618, 0.705, 0.786, 1], ext = [1.272, 1.414, 1.618, 2, 2.618];
      return { ret: ret.map(function (r) { return [r, up ? H - R * r : L + R * r]; }), ext: ext.map(function (e) { return [e, up ? L + R * e : H - R * e]; }) }; }
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = { S: S, M: M }; return; }

  /* ---------- live prices ---------- */
  var DWS = "wss://api.derivws.com/trading/v1/options/ws/public", PX = {}, pxT = 0, pxSrc = "";
  try { var c0 = JSON.parse(sessionStorage.getItem("qft-calc-px") || "null"); if (c0 && Date.now() - c0.t < 60000) { PX = c0.px; pxT = c0.t; pxSrc = "cache"; } } catch (e) {}
  function live(list) {
    var need = list.filter(function (k) { return S[k] || /^[A-Z]{6}$/.test(k); });
    return new Promise(function (res) {
      var left = 0, done = false, ws, fin = function () { if (done) return; done = true; try { ws && ws.close(); } catch (e) {} pxT = Date.now(); try { sessionStorage.setItem("qft-calc-px", JSON.stringify({ t: pxT, px: PX })); } catch (e) {} res(PX); };
      var der = need.filter(function (k) { return k !== "BTCUSD"; });
      if (need.indexOf("BTCUSD") >= 0) { left++; fetch("https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT").then(function (r) { return r.json(); }).then(function (j) { if (+j.price > 0) PX.BTCUSD = +j.price; }).catch(function () {}).then(function () { if (--left <= 0 && !der.length) fin(); }); }
      if (!der.length) { if (!left) fin(); return; }
      try { ws = new WebSocket(DWS); } catch (e) { return fin(); }
      setTimeout(fin, 9000);
      ws.onopen = function () { der.forEach(function (k, i) { left++; ws.send(JSON.stringify({ ticks_history: "frx" + k, end: "latest", count: 1, style: "ticks", req_id: i + 1 })); }); };
      ws.onmessage = function (e) { var d = JSON.parse(e.data), k = der[(d.req_id || 1) - 1];
        if (d.history && d.history.prices && d.history.prices.length) PX[k] = +d.history.prices[d.history.prices.length - 1];
        if (--left <= 0) fin(); };
      ws.onerror = fin;
    });
  }
  function dayCandle(sym) { /* previous completed daily candle (UTC day) */
    return new Promise(function (res, rej) {
      if (sym === "BTCUSD") { fetch("https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=2").then(function (r) { return r.json(); }).then(function (k) { var c = k[0]; res({ t: c[0] / 1000, o: +c[1], h: +c[2], l: +c[3], c: +c[4] }); }).catch(rej); return; }
      var ws; try { ws = new WebSocket(DWS); } catch (e) { return rej(e); }
      var to = setTimeout(function () { try { ws.close(); } catch (e) {} rej(0); }, 9000);
      ws.onopen = function () { ws.send(JSON.stringify({ ticks_history: "frx" + sym, end: "latest", count: 3, style: "candles", granularity: 86400 })); };
      ws.onmessage = function (e) { clearTimeout(to); var d = JSON.parse(e.data); try { ws.close(); } catch (x) {}
        var cs = d.candles || []; if (cs.length < 2) return rej(0); var today = Math.floor(Date.now() / 86400000) * 86400, c = cs[cs.length - 1];
        if (+c.epoch >= today) c = cs[cs.length - 2]; res({ t: +c.epoch, o: +c.open, h: +c.high, l: +c.low, c: +c.close }); };
      ws.onerror = function () { clearTimeout(to); rej(0); };
    });
  }

  /* ---------- helpers ---------- */
  var box = document.getElementById("calc"); if (!box) return;
  var KIND = box.getAttribute("data-calc");
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id) { var el = $(id); if (!el) return NaN; var v = parseFloat(String(el.value).replace(/,/g, "")); return isFinite(v) ? v : NaN; };
  var money = function (v) { if (!isFinite(v)) return "–"; var a = Math.abs(v); return (v < 0 ? "−$" : "$") + a.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var fx = function (v, d) { return isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–"; };
  var pc = function (v, d) { return isFinite(v) ? (v * 100).toFixed(d == null ? 1 : d) + "%" : "–"; };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function symSel(id, def) { var o = ORDER.map(function (k) { return '<option value="' + k + '">' + k + (S[k].n ? " (" + S[k].n + ")" : "") + "</option>"; }).join("");
    return '<label>Pair / symbol<select id="' + id + '">' + o + "</select></label>"; }
  function inp(id, label, val, extra) { return '<label' + (extra && extra.cls ? ' class="' + extra.cls + '"' : "") + (extra && extra.hid ? " hidden" : "") + ' id="' + id + 'W"><span id="' + id + 'L">' + label + '</span><input id="' + id + '" type="number" inputmode="decimal" step="any"' + (val != null ? ' value="' + val + '"' : "") + (extra && extra.ph ? ' placeholder="' + esc(extra.ph) + '"' : "") + "></label>"; }
  function out(list) { return '<div class="cout" aria-live="polite">' + list.map(function (o, i) { return '<div' + (i === 0 ? ' class="cbig"' : "") + "><span>" + o[1] + '</span><b id="' + o[0] + '">–</b></div>'; }).join("") + '</div><p class="cmsg" id="oMsg"></p>'; }
  function setOut(map) { Object.keys(map).forEach(function (k) { var el = $(k); if (el) el.textContent = map[k]; }); }
  function msg(t, warn) { var m = $("oMsg"); if (m) { m.textContent = t || ""; m.className = "cmsg" + (warn ? " warn" : ""); } }
  function liveBar() { return '<p class="clive" id="cLive"><button type="button" class="btn sm" id="cLiveB">↻ Live price</button> <span id="cLiveT">Loading live prices…</span></p>'; }
  function qsSym() { try { var m = /[?&]s=([A-Z]{6})/.exec(location.search); if (m && S[m[1]]) return m[1]; } catch (e) {} return null; }
  /* conversion field: shown when the quote currency is not USD */
  function convInfo(sym) { var c = CONV[S[sym].q]; return c ? c[0] : null; }
  function syncConv(sym, force) { var k = convInfo(sym), w = $("cConvW"); if (!w) return; w.hidden = !k || k === sym; if (!k || k === sym) return;
    $("cConvL").textContent = k + " price now"; if ((force || !$("cConv").value) && PX[k]) $("cConv").value = PX[k]; $("cConv").setAttribute("data-k", k); }
  function pxMap(sym) { var m = {}; Object.keys(PX).forEach(function (k) { m[k] = PX[k]; }); var k = convInfo(sym), v = num("cConv"); if (k && v > 0) m[k] = v; var p = num("cPrice"); if (p > 0) m[sym] = p;
    if (k === sym && !(m[k] > 0)) { var f = num("cClose") > 0 ? num("cClose") : num("cOpen"); if (f > 0) m[k] = f; } return m; }
  function setLive(t) { var e = $("cLiveT"); if (e) e.textContent = t; }
  var PREV = {}; /* the last live value written into each box: a box is only refreshed while it still holds that value (the visitor has not typed over it) */
  function fillPrice(sym, ids) { ids.forEach(function (id) { var el = $(id); if (el && PX[sym] && (!el.value || el.value === PREV[id])) { el.value = (+PX[sym]).toFixed(S[sym].d); PREV[id] = el.value; } }); }
  function loadLive(sym, after) { setLive("Loading live prices…"); var list = ["EURUSD", "GBPUSD", "AUDUSD", "NZDUSD", "USDJPY", "USDCHF", "USDCAD"]; if (list.indexOf(sym) < 0) list.push(sym);
    live(list).then(function () { var t = new Date(pxT || Date.now()); setLive(PX[sym] ? "Live " + sym + " " + fx(PX[sym], S[sym].d) + " · " + t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " (indicative mid price; your broker may differ slightly)" : "Live price not available right now: type the price yourself."); if (after) after(); }); }

  /* ---------- calculators ---------- */
  var C = {};
  C.pip = function () {
    box.innerHTML = '<div class="cg">' + symSel("cSym") + inp("cLots", "Lot size", 1) + inp("cPips", "Pips (to value a move)", 10) + inp("cPrice", "Price now", null, { ph: "auto" }) + inp("cConv", "Conversion price", null, { hid: 1 }) + "</div>" + liveBar() +
      out([["oPv", "Pip value (your lots)"], ["oPv1", "1 standard lot"], ["oPv01", "0.10 lot (mini)"], ["oPv001", "0.01 lot (micro)"], ["oMove", "Value of your pips"], ["oPt", "1 pip in price"]]);
    var sel = $("cSym"); sel.value = qsSym() || "XAUUSD";
    function calc() { var sym = sel.value, s = S[sym], lots = num("cLots"), pips = num("cPips"), px = pxMap(sym), pv1 = M.pipValue(sym, 1, px);
      if (!(pv1 > 0)) { setOut({ oPv: "–", oPv1: "–", oPv01: "–", oPv001: "–", oMove: "–", oPt: "–" }); return msg("Enter the " + (convInfo(sym) || "") + " price: it converts the pip value to dollars."); }
      setOut({ oPv: lots > 0 ? money(pv1 * lots) : "–", oPv1: money(pv1), oPv01: money(pv1 * 0.1), oPv001: money(pv1 * 0.01), oMove: lots > 0 && pips > 0 ? money(pv1 * lots * pips) : "–",
        oPt: fx(s.p, s.d) + (sym === "XAUUSD" ? " ($0.10 of price; $1 move = 10 pips)" : sym === "XAGUSD" ? " ($0.01 of price)" : "") });
      msg(sym === "XAUUSD" ? "Gold: 1 lot = 100 oz, so every $1 move in price is $100 per lot. Some brokers call $0.01 a pip: the money does not change, only the count." :
        s.q === "USD" ? "Pairs that end in USD have a fixed pip value: $10 per standard lot." : "This pair's pip value changes with the " + (convInfo(sym) || sym) + " price, so it is converted at the live rate."); }
    function onSym(force) { var sym = sel.value; syncConv(sym, force); $("cPriceW").hidden = convInfo(sym) !== sym; if (force) $("cPrice").value = ""; fillPrice(sym, ["cPrice"]); calc(); }
    sel.addEventListener("change", function () { onSym(true); loadLive(sel.value, function () { onSym(true); }); });
    box.addEventListener("input", function (e) { if (e.target !== sel) calc(); });
    $("cLiveB").addEventListener("click", function () { pxT = 0; loadLive(sel.value, function () { onSym(true); }); });
    onSym(); loadLive(sel.value, function () { onSym(); });
  };
  C.margin = function () {
    var levs = [10, 20, 30, 50, 100, 200, 400, 500, 1000, 2000];
    box.innerHTML = '<div class="cg">' + symSel("cSym") + inp("cLots", "Lot size", 0.1) + '<label>Leverage<select id="cLev">' + levs.map(function (l) { return '<option value="' + l + '"' + (l === 500 ? " selected" : "") + ">1:" + l + "</option>"; }).join("") + '<option value="x">Other…</option></select></label>' +
      inp("cLevX", "Your leverage (1:?)", 300, { hid: 1 }) + inp("cPrice", "Price now", null, { ph: "auto" }) + inp("cConv", "Conversion price", null, { hid: 1 }) + inp("cBal", "Account balance ($) <small>(optional)</small>", 500) + inp("cSO", "Stop out level % <small>(from your broker)</small>", 50) + "</div>" + liveBar() +
      out([["oMar", "Required margin"], ["oNot", "Position value"], ["oFree", "Free margin"], ["oLvl", "Margin level"], ["oMax", "Max lot with this balance"], ["oSO", "Move to stop out"]]);
    var sel = $("cSym"); sel.value = qsSym() || "XAUUSD";
    function lev() { var v = $("cLev").value; return v === "x" ? num("cLevX") : +v; }
    function calc() { var sym = sel.value, s = S[sym], lots = num("cLots"), price = num("cPrice"), L = lev(), bal = num("cBal"), so = num("cSO"), px = pxMap(sym);
      $("cLevXW").hidden = $("cLev").value !== "x";
      if (!(price > 0)) { setOut({ oMar: "–", oNot: "–", oFree: "–", oLvl: "–", oMax: "–", oSO: "–" }); return msg("Enter the price (or press Live price)."); }
      if (!(lots > 0) || !(L > 0)) return msg("Enter the lot size and leverage.");
      var mar = M.margin(sym, lots, price, L, px), not = M.notional(sym, lots, price, px);
      if (!isFinite(mar)) return msg("Enter the " + convInfo(sym) + " price: it converts the margin to dollars.");
      var r = { oMar: money(mar), oNot: money(not), oFree: "–", oLvl: "–", oMax: "–", oSO: "–" }, warn = false, t = "Margin = lots × contract size × price ÷ leverage" + (s.q !== "USD" ? ", converted to USD" : "") + ".";
      if (bal > 0) { var free = bal - mar; r.oFree = money(free); r.oLvl = mar > 0 ? fx(bal / mar * 100, 0) + "%" : "–";
        var mpl = M.margin(sym, 1, price, L, px); r.oMax = fx(Math.floor(bal / mpl / 0.01 + 1e-9) * 0.01, 2) + " lot";
        if (isFinite(so) && so >= 0) { var loss = bal - so / 100 * mar, perUnit = lots * s.cs * M.usdPer(s.q, px), move = loss / perUnit;
          r.oSO = loss > 0 ? fx(move, s.d) + (sym === "XAUUSD" ? " ($" + fx(move, 2) + " of price)" : " (" + fx(move / s.p, 1) + " pips)") : "already below"; }
        if (free < 0) { t = "Not enough margin: this trade needs more than your balance at this leverage."; warn = true; }
        else if (mar / bal > 0.5) { t = "This one trade uses more than half of your balance as margin. A small move against you can reach stop out."; warn = true; } }
      setOut(r); msg(t, warn); }
    function onSym(force) { syncConv(sel.value, force); fillPrice(sel.value, ["cPrice"]); calc(); }
    sel.addEventListener("change", function () { $("cPrice").value = ""; onSym(true); loadLive(sel.value, function () { onSym(true); }); });
    box.addEventListener("input", function (e) { if (e.target !== sel) calc(); }); box.addEventListener("change", function (e) { if (e.target !== sel) calc(); });
    $("cLiveB").addEventListener("click", function () { pxT = 0; loadLive(sel.value, function () { $("cPrice").value = ""; onSym(true); }); });
    onSym(); loadLive(sel.value, function () { onSym(); });
  };
  C.profit = function () {
    box.innerHTML = '<div class="cg">' + symSel("cSym") + '<label>Direction<select id="cDir"><option value="1">Buy</option><option value="-1">Sell</option></select></label>' + inp("cLots", "Lot size", 0.1) +
      inp("cOpen", "Open price", null, { ph: "auto" }) + inp("cClose", "Close price", null) + inp("cConv", "Conversion price", null, { hid: 1 }) + inp("cCom", "Commission per lot, round trip ($)", 0) + inp("cSwap", "Swap ($, + or −)", 0) + inp("cBal", "Account balance ($) <small>(optional)</small>", null) + "</div>" + liveBar() +
      out([["oNet", "Net profit / loss"], ["oPips", "Pips"], ["oGross", "Gross (before costs)"], ["oCost", "Costs"], ["oPct", "% of balance"], ["oPv", "Pip value (your lots)"]]);
    var sel = $("cSym"); sel.value = qsSym() || "XAUUSD";
    function calc() { var sym = sel.value, s = S[sym], dir = +$("cDir").value, lots = num("cLots"), o = num("cOpen"), c = num("cClose"), px = pxMap(sym), com = num("cCom") || 0, sw = num("cSwap") || 0, bal = num("cBal");
      if (!(o > 0) || !(c > 0) || !(lots > 0)) { setOut({ oNet: "–", oPips: "–", oGross: "–", oCost: "–", oPct: "–", oPv: "–" }); return msg("Enter the lot size, open price and close price."); }
      var g = M.profit(sym, dir, lots, o, c, px); if (!isFinite(g)) return msg("Enter the " + convInfo(sym) + " price: it converts the result to dollars.");
      var cost = com * lots, net = g - cost + sw, pips = (c - o) * dir / s.p;
      setOut({ oNet: money(net), oPips: (pips > 0 ? "+" : "") + fx(pips, 1), oGross: money(g), oCost: money(-cost + sw), oPct: bal > 0 ? (net >= 0 ? "+" : "") + pc(net / bal, 2) : "–", oPv: money(M.pipValue(sym, lots, px)) });
      var e = $("oNet"); if (e) e.style.color = net >= 0 ? "#089981" : "#f23645";
      msg((dir > 0 ? "Buy" : "Sell") + " " + fx(lots, 2) + " lot " + sym + ": " + fx(Math.abs(c - o), s.d) + " price move " + ((c - o) * dir >= 0 ? "in your favour." : "against you.") + (bal > 0 && net < 0 && -net / bal > 0.02 ? " This loss is more than 2% of the balance." : ""), bal > 0 && net < 0 && -net / bal > 0.02); }
    function onSym(force) { syncConv(sel.value, force); fillPrice(sel.value, ["cOpen"]); calc(); }
    sel.addEventListener("change", function () { $("cOpen").value = ""; $("cClose").value = ""; onSym(true); loadLive(sel.value, function () { onSym(true); }); });
    box.addEventListener("input", function (e) { if (e.target !== sel) calc(); }); box.addEventListener("change", function (e) { if (e.target !== sel) calc(); });
    $("cLiveB").addEventListener("click", function () { pxT = 0; loadLive(sel.value, function () { $("cOpen").value = ""; onSym(true); }); });
    onSym(); loadLive(sel.value, function () { onSym(); });
  };
  C.rr = function () {
    box.innerHTML = '<div class="cg">' + inp("cEntry", "Entry price", 4000) + inp("cSL", "Stop loss price", 3990) + inp("cTP", "Take profit price", 4025) + inp("cWin", "Your win rate % <small>(from your journal)</small>", 45) + inp("cRisk", "Risk per trade %", 1) + inp("cN", "Number of trades", 100) + "</div>" +
      out([["oRR", "Risk : reward"], ["oBE", "Break-even win rate"], ["oExp", "Expectancy per trade"], ["oRes", "Result after these trades"], ["oRisk", "Risk distance"], ["oRew", "Reward distance"]]);
    function calc() { var e = num("cEntry"), sl = num("cSL"), tp = num("cTP"), w = num("cWin") / 100, rk = num("cRisk") / 100, n = num("cN");
      if (!(e > 0) || !(sl > 0) || !(tp > 0) || sl === e) { setOut({ oRR: "–", oBE: "–", oExp: "–", oRes: "–", oRisk: "–", oRew: "–" }); return msg("Enter entry, stop loss and take profit prices."); }
      if ((tp - e) * (e - sl) <= 0) { setOut({ oRR: "–", oBE: "–", oExp: "–", oRes: "–" }); return msg("Take profit must be on the other side of the entry from the stop loss.", true); }
      var rr = M.rr(e, sl, tp), be = M.breakeven(rr), d = Math.max(0, -Math.floor(Math.log10(Math.abs(e - sl))) + 2);
      var r = { oRR: "1 : " + fx(rr, 2), oBE: pc(be, 1), oRisk: fx(Math.abs(e - sl), Math.min(d, 5)), oRew: fx(Math.abs(tp - e), Math.min(d, 5)), oExp: "–", oRes: "–" };
      if (w >= 0 && w <= 1) { var ex = M.expectancy(w, rr); r.oExp = (ex >= 0 ? "+" : "") + fx(ex, 2) + " R";
        if (rk > 0 && n > 0) r.oRes = (ex >= 0 ? "+" : "") + fx(ex * rk * n * 100, 1) + "% (about)"; }
      setOut(r); var ok = w >= 0 && w <= 1 ? M.expectancy(w, rr) > 0 : null;
      msg(ok === null ? "With 1 : " + fx(rr, 2) + " you need to win at least " + pc(be, 1) + " of trades to break even." :
        ok ? "Positive: with a " + pc(w, 0) + " win rate this risk:reward makes money over many trades (before costs)." : "Negative: a " + pc(w, 0) + " win rate is below the " + pc(be, 1) + " needed. Raise the reward or improve the entries.", ok === false); }
    box.addEventListener("input", calc); calc();
  };
  C.dd = function () {
    box.innerHTML = '<div class="cg">' + inp("cPeak", "Highest balance ($)", 1000) + inp("cNow", "Balance now ($)", 800) + inp("cRisk", "Risk per trade %", 2) + inp("cLoss", "Losing trades in a row", 5) + inp("cWin", "Win rate %", 50) + inp("cN", "Trades you will take", 100) + "</div>" +
      out([["oNeed", "Gain needed to recover"], ["oDD", "Current drawdown"], ["oStreak", "Drawdown after the losing streak"], ["oStreakNeed", "Gain needed after that streak"], ["oProb", "Chance of that streak"], ["oTr", "Winning trades to recover (2R each)"]]);
    function calc() { var pk = num("cPeak"), nw = num("cNow"), rk = num("cRisk") / 100, n = Math.round(num("cLoss")), w = num("cWin") / 100, m = Math.round(num("cN")), r = {};
      if (pk > 0 && nw >= 0 && nw <= pk) { var dd = 1 - nw / pk, need = M.recover(dd); r.oDD = pc(dd, 1); r.oNeed = isFinite(need) ? "+" + pc(need, 1) : "∞";
        r.oTr = rk > 0 && isFinite(need) ? fx(Math.ceil(Math.log(1 + need) / Math.log(1 + 2 * rk)), 0) + " trades" : "–"; } else { r.oDD = "–"; r.oNeed = "–"; r.oTr = "–"; }
      if (rk > 0 && rk < 1 && n > 0) { var sd = M.streakDD(rk, n); r.oStreak = pc(sd, 1); r.oStreakNeed = "+" + pc(M.recover(sd), 1);
        r.oProb = w >= 0 && w < 1 && m > 0 ? pc(M.streakProb(1 - w, n, m), 0) + " in " + m + " trades" : "–"; } else { r.oStreak = "–"; r.oStreakNeed = "–"; r.oProb = "–"; }
      setOut(r); var hi = pk > 0 && nw < pk && 1 - nw / pk >= 0.2;
      msg(hi ? "A 20%+ drawdown needs a 25%+ gain just to get back. Lower the risk per trade before trying to recover." : "Losses grow faster than the gain needed to repair them: keep the risk per trade small.", hi); }
    box.addEventListener("input", calc); calc();
  };
  C.pivot = function () {
    box.innerHTML = '<div class="cg">' + symSel("cSym") + inp("cH", "Previous high", null) + inp("cL", "Previous low", null) + inp("cC", "Previous close", null) + inp("cNowP", "Price now <small>(optional)</small>", null) + "</div>" +
      '<p class="clive"><button type="button" class="btn sm" id="cDay">↻ Load yesterday’s candle</button> <span id="cLiveT">Loading yesterday’s high, low and close…</span></p>' +
      '<div class="ptbl" id="oTbl"></div><p class="cmsg" id="oMsg"></p>';
    var sel = $("cSym"); sel.value = qsSym() || "XAUUSD";
    function calc() { var sym = sel.value, d = S[sym].d, H = num("cH"), L = num("cL"), C0 = num("cC"), now = num("cNowP");
      if (!(H > 0) || !(L > 0) || !(C0 > 0) || H < L || C0 > H || C0 < L) { $("oTbl").innerHTML = ""; return msg(H > 0 && L > 0 && C0 > 0 ? "Check the numbers: the close must be between the low and the high." : "Enter the previous high, low and close, or load yesterday’s candle.", H > 0 && L > 0 && C0 > 0); }
      var P = M.pivots(H, L, C0), rows = ["R4", "R3", "R2", "R1", "P", "S1", "S2", "S3", "S4"], cols = [["classic", "Classic"], ["fib", "Fibonacci"], ["cam", "Camarilla"], ["woodie", "Woodie"]];
      var h = '<div class="tbl"><table><thead><tr><th>Level</th>' + cols.map(function (c) { return "<th>" + c[1] + "</th>"; }).join("") + "</tr></thead><tbody>";
      rows.forEach(function (lv) { h += '<tr class="' + (lv[0] === "R" ? "r" : lv[0] === "S" ? "s" : "p") + '"><td>' + (lv === "P" ? "Pivot (P)" : lv) + "</td>" + cols.map(function (c) { var v = P[c[0]][lv]; return "<td>" + (v == null ? "–" : fx(v, d)) + "</td>"; }).join("") + "</tr>"; });
      $("oTbl").innerHTML = h + "</tbody></table></div>";
      if (now > 0) { var lv = P.classic, above = now > lv.P; var lvls = ["S3", "S2", "S1", "P", "R1", "R2", "R3"].map(function (k) { return [k, lv[k]]; }), lo = null, hi = null;
        lvls.forEach(function (x) { if (x[1] <= now) lo = x; if (x[1] > now && !hi) hi = x; });
        msg("Price " + fx(now, d) + " is " + (above ? "above" : "below") + " the classic pivot " + fx(lv.P, d) + (lo && hi ? ", between " + lo[0] + " (" + fx(lo[1], d) + ") and " + hi[0] + " (" + fx(hi[1], d) + ")." : ".") + " Above the pivot traders lean to buys, below it to sells; confirm with structure."); }
      else msg("Pivots from the previous day's high, low and close. Most traders use the Classic set; Camarilla levels sit close to price for intraday ranges."); }
    function loadDay() { var sym = sel.value; setLive("Loading yesterday’s high, low and close…");
      dayCandle(sym).then(function (c) { var d = S[sym].d; $("cH").value = c.h.toFixed(d); $("cL").value = c.l.toFixed(d); $("cC").value = c.c.toFixed(d);
        setLive(new Date(c.t * 1000).toUTCString().slice(0, 16) + " (UTC day). Your broker's day may start at a different hour, so its high/low can differ a little."); calc();
        live([sym]).then(function () { if (PX[sym] && !$("cNowP").value) { $("cNowP").value = (+PX[sym]).toFixed(d); calc(); } }); },
        function () { setLive("Could not load the candle: type the high, low and close yourself."); }); }
    sel.addEventListener("change", function () { $("cNowP").value = ""; loadDay(); });
    box.addEventListener("input", function (e) { if (e.target !== sel) calc(); });
    $("cDay").addEventListener("click", loadDay); loadDay();
  };
  C.fib = function () {
    box.innerHTML = '<div class="cg">' + symSel("cSym") + '<label>Trend (the move you measure)<select id="cUp"><option value="1">Up: swing low → swing high</option><option value="0">Down: swing high → swing low</option></select></label>' +
      inp("cH", "Swing high", 4100) + inp("cL", "Swing low", 4000) + inp("cNowP", "Price now <small>(optional)</small>", null) + "</div>" + liveBar() + '<div class="ptbl" id="oTbl"></div><p class="cmsg" id="oMsg"></p>';
    var sel = $("cSym"); sel.value = qsSym() || "XAUUSD";
    function calc() { var sym = sel.value, d = S[sym].d, H = num("cH"), L = num("cL"), up = $("cUp").value === "1", now = num("cNowP");
      if (!(H > 0) || !(L > 0) || H <= L) { $("oTbl").innerHTML = ""; return msg("Enter the swing high and swing low (the high must be above the low).", H > 0 && L > 0); }
      var F = M.fib(H, L, up), R = H - L;
      var h = '<div class="tbl"><table><thead><tr><th>Level</th><th>Price</th><th>Meaning</th></tr></thead><tbody>';
      F.ret.forEach(function (x) { var r = x[0], tag = r === 0 ? (up ? "Swing high" : "Swing low") : r === 1 ? (up ? "Swing low" : "Swing high") : r === 0.5 ? "Equilibrium (50%)" : r >= 0.618 && r <= 0.786 ? "OTE zone (61.8–78.6%)" : r === 0.382 ? "Shallow pullback" : "";
        h += '<tr class="' + (r >= 0.618 && r <= 0.786 ? "ote" : r === 0.5 ? "p" : "") + '"><td>' + (r * 100).toFixed(1) + "%</td><td>" + fx(x[1], d) + "</td><td>" + tag + "</td></tr>"; });
      F.ext.forEach(function (x) { h += '<tr class="ext"><td>' + (x[0] * 100).toFixed(1) + "% ext.</td><td>" + fx(x[1], d) + "</td><td>" + (x[0] === 1.272 ? "First target" : x[0] === 1.618 ? "Main target" : "") + "</td></tr>"; });
      $("oTbl").innerHTML = h + "</tbody></table></div>";
      if (now > 0 && now <= H && now >= L) { var depth = up ? (H - now) / R : (now - L) / R, disc = up ? now < L + R / 2 : now > L + R / 2;
        msg("Price " + fx(now, d) + " has retraced " + (depth * 100).toFixed(1) + "% of the move: " + (disc ? (up ? "discount (lower half): the side where buyers look for entries" : "premium (upper half): the side where sellers look for entries") : (up ? "still in premium: a buy here is expensive" : "still in discount: a sell here is cheap")) + (depth >= 0.618 && depth <= 0.786 ? ". It is inside the OTE zone." : ".")); }
      else msg(up ? "Uptrend: retracement levels are measured down from the swing high; extensions project above it." : "Downtrend: retracement levels are measured up from the swing low; extensions project below it."); }
    function onSym() { fillPrice(sel.value, ["cNowP"]); calc(); }
    sel.addEventListener("change", function () { $("cNowP").value = ""; loadLive(sel.value, onSym); });
    box.addEventListener("input", function (e) { if (e.target !== sel) calc(); }); box.addEventListener("change", function (e) { if (e.target !== sel) calc(); });
    $("cLiveB").addEventListener("click", function () { pxT = 0; $("cNowP").value = ""; loadLive(sel.value, onSym); });
    calc(); loadLive(sel.value, onSym);
  };
  if (C[KIND]) C[KIND]();
})();
