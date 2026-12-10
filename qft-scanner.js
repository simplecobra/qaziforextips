/* QFT SMC Market Scanner: 29 markets (7 majors, 16 minors, Gold, Silver, US30, NAS100, Bitcoin, Ethereum) x 3 timeframes, read with the same rules as the Live Chart's Chart Analysis panel.
   Data: Deriv public WebSocket (forex, Gold, Silver, US30, NAS100) and Binance (Bitcoin, Ethereum). Educational: no buy/sell signals.
   The analysis functions below (A_ema, A_rma, A_rsi, zones, core) are copied from qft-live-chart.js by build_scanner.py. */
(function () {
  "use strict";
  function A_ema(a, n, k) { var o = [], e = null, al = k || 2 / (n + 1), seed = [], i; for (i = 0; i < a.length; i++) { var v = a[i]; if (v === null) { o.push(e === null ? null : e); continue; } if (e === null) { seed.push(v); if (seed.length === n) { e = seed.reduce(function (x, y) { return x + y; }, 0) / n; o.push(e); } else o.push(null); } else { e = (v - e) * al + e; o.push(e); } } return o; }
  function A_rma(a, n) { return A_ema(a, n, 1 / n); }
  function A_rsi(a, n) { var up = [null], dn = [null]; for (var i = 1; i < a.length; i++) { if (a[i] === null || a[i - 1] === null || a[i] === undefined || a[i - 1] === undefined) { up.push(null); dn.push(null); continue; } var d = a[i] - a[i - 1]; up.push(Math.max(d, 0)); dn.push(Math.max(-d, 0)); } var u = A_rma(up.slice(1), n), w = A_rma(dn.slice(1), n); return [null].concat(u.map(function (x, i) { return x === null ? null : w[i] === 0 ? 100 : x === 0 ? 0 : 100 - 100 / (1 + x / w[i]); })); }
    /* supply and demand: base (1-3 small candles) followed by an impulsive leg of at least 1.5 ATR; kept while no candle has closed through it and it has been revisited at most twice */
    function zones(B, atrA, evs) { var n = B.length, out = [];
      for (var i = 4; i < n - 1; i++) { var a = atrA[i - 1] || atrA[i]; if (!a) continue;
        var b = B[i], body = b.close - b.open, rng = b.high - b.low, dir = body > 0 ? 1 : -1;
        if (Math.abs(body) < 0.8 * a || Math.abs(body) < 0.55 * rng) continue;
        var e = i; while (e + 1 < n && e - i < 2 && (B[e + 1].close - B[e + 1].open) * dir > 0) e++;
        var move = (B[e].close - B[i].open) * dir; if (move < 1.5 * a) continue;
        var j = i - 1; while (j >= i - 3 && j >= 0 && Math.abs(B[j].close - B[j].open) <= 0.5 * a) j--;
        var bs = Math.min(j + 1, i - 1); if (bs === i - 1 && (B[i - 1].close - B[i - 1].open) * dir > 0.8 * a) continue;
        var lo = Infinity, hi = -Infinity, bt = -Infinity, bb = Infinity, k;
        for (k = bs; k <= i - 1; k++) { lo = Math.min(lo, B[k].low); hi = Math.max(hi, B[k].high); bt = Math.max(bt, B[k].open, B[k].close); bb = Math.min(bb, B[k].open, B[k].close); }
        var z = dir > 0 ? { d: 1, top: bt, bot: lo } : { d: -1, top: hi, bot: bb };
        if (z.top - z.bot < 0.15 * a) { if (dir > 0) z.top = hi; else z.bot = lo; }
        if (z.top - z.bot > 2.5 * a) continue;
        z.t = B[bs].time; z.i = bs; z.str = move / a;
        z.bos = evs.some(function (ev) { return ev.d === dir && ev.i >= i && ev.i <= e + 3; });
        var tests = 0, inT = false, broken = false;
        for (k = e + 1; k < n; k++) { var c = B[k], tch;
          if (dir > 0) { if (k < n - 1 && c.close < z.bot) { broken = true; break; } tch = c.low <= z.top; } else { if (k < n - 1 && c.close > z.top) { broken = true; break; } tch = c.high >= z.bot; }
          if (tch && !inT) tests++; inT = tch; }
        if (broken || tests > 2) continue;
        z.tests = tests; out.push(z); i = e; }
      out.sort(function (x, y) { return y.i - x.i; });
      var keep = []; out.forEach(function (z) { if (!keep.some(function (q) { return q.d === z.d && z.bot < q.top && z.top > q.bot; })) keep.push(z); });
      return keep; }

    function core(Bin) {
      var B = Bin.slice(-600), n = B.length; if (n < 60) return null;
      var C = B.map(function (b) { return b.close; }), H = B.map(function (b) { return b.high; }), Lw = B.map(function (b) { return b.low; });
      var e21 = A_ema(C, 21), e50 = A_ema(C, 50), e200 = n >= 220 ? A_ema(C, 200) : null, rsi = A_rsi(C, 14);
      var tr = H.map(function (h, i) { return i ? Math.max(h - Lw[i], Math.abs(h - C[i - 1]), Math.abs(Lw[i] - C[i - 1])) : h - Lw[i]; }), atrA = A_rma(tr, 14);
      var last = n - 1, px = C[last], atr = atrA[last] || (H[last] - Lw[last]) || px * 0.001;
      var aw = atrA.slice(-60, -10).filter(function (v) { return v != null; }), atrAvg = aw.length ? aw.reduce(function (a, b) { return a + b; }, 0) / aw.length : atr, atrR = atr / atrAvg;
      var K = 3, SW = [], i, j, z;
      for (i = K; i < n - K; i++) { var isH = true, isL = true;
        for (j = 1; j <= K; j++) { if (!(H[i] > H[i - j] && H[i] >= H[i + j])) isH = false; if (!(Lw[i] < Lw[i - j] && Lw[i] <= Lw[i + j])) isL = false; }
        if (isH) SW.push({ i: i, p: H[i], h: 1 }); if (isL) SW.push({ i: i, p: Lw[i], h: 0 }); }
      var state = 0, lH = null, lL = null, evs = [], si = 0;
      for (i = 0; i < n - 1; i++) {
        while (si < SW.length && SW[si].i + K <= i) { if (SW[si].h) lH = { p: SW[si].p, used: false }; else lL = { p: SW[si].p, used: false }; si++; }
        if (lH && !lH.used && C[i] > lH.p) { evs.push({ k: state === -1 ? "CHoCH" : "BOS", d: 1, p: lH.p, i: i }); state = 1; lH.used = true; }
        if (lL && !lL.used && C[i] < lL.p) { evs.push({ k: state === 1 ? "CHoCH" : "BOS", d: -1, p: lL.p, i: i }); state = -1; lL.used = true; }
      }
      var hs = SW.filter(function (s) { return s.h; }), ls = SW.filter(function (s) { return !s.h; }), seq = 0;
      if (hs.length >= 2 && ls.length >= 2) { var hh = hs[hs.length - 1].p > hs[hs.length - 2].p, hl = ls[ls.length - 1].p > ls[ls.length - 2].p; seq = hh && hl ? 1 : !hh && !hl ? -1 : 0; }
      var pts = SW.filter(function (s) { return s.i > n - 400; }).map(function (s) { return { p: s.p, i: s.i }; }).sort(function (a, b) { return a.p - b.p; }), cl = [];
      pts.forEach(function (q) { var c = cl[cl.length - 1]; if (c && q.p - c.loP <= atr * 0.6) { c.sum += q.p; c.t++; c.last = Math.max(c.last, q.i); } else cl.push({ sum: q.p, t: 1, loP: q.p, last: q.i }); });
      cl.forEach(function (c) { c.p = c.sum / c.t; });
      var R = cl.filter(function (c) { return c.p > px + atr * 0.15; }).sort(function (a, b) { return a.p - b.p; }).slice(0, 3);
      var S = cl.filter(function (c) { return c.p < px - atr * 0.15; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 3);
      function eq(list, up) { var best = null; for (var a = list.length - 1; a >= Math.max(1, list.length - 10); a--) for (var b = a - 1; b >= Math.max(0, list.length - 12); b--) {
          if (Math.abs(list[a].p - list[b].p) <= atr * 0.15) { var lvl = up ? Math.max(list[a].p, list[b].p) : Math.min(list[a].p, list[b].p), ok = true;
            for (var q = list[a].i + 1; q < n; q++) if (up ? C[q] > lvl : C[q] < lvl) { ok = false; break; }
            if (ok && (up ? lvl > px : lvl < px) && (!best || Math.abs(lvl - px) < Math.abs(best - px))) best = lvl; } } return best; }
      var eqh = eq(hs, true), eql = eq(ls, false), fU = null, fD = null;
      for (i = Math.max(2, n - 150); i < n; i++) {
        if (Lw[i] > H[i - 2] && Lw[i] - H[i - 2] > atr * 0.2) { var top = Lw[i], bot = H[i - 2], fill = false; for (z = i + 1; z < n; z++) if (Lw[z] <= bot) { fill = true; break; }
          if (!fill && top < px) { var mn = top; for (z = i + 1; z < n; z++) mn = Math.min(mn, Lw[z]); fU = { a: bot, b: Math.min(top, mn) }; } }
        if (H[i] < Lw[i - 2] && Lw[i - 2] - H[i] > atr * 0.2) { var bt = H[i], tp = Lw[i - 2], fl = false; for (z = i + 1; z < n; z++) if (H[z] >= tp) { fl = true; break; }
          if (!fl && bt > px) { var mx = bt; for (z = i + 1; z < n; z++) mx = Math.max(mx, H[z]); fD = { a: Math.max(bt, mx), b: tp }; } }
      }
      /* dealing range of the last 120 candles: below the middle = discount, above = premium */
      var rH = Math.max.apply(null, H.slice(-120)), rL = Math.min.apply(null, Lw.slice(-120)), pos = rH > rL ? (px - rL) / (rH - rL) : 0.5;
      var e50n = e50[last], e50o = e50[last - 10], slope = e50o ? (e50n - e50o) / atr : 0, v = [];
      v.push(px > e50n ? 1 : -1);
      v.push(e200 ? (e50n > e200[last] ? 1 : -1) : (e21[last] > e50n ? 1 : -1));
      v.push(slope > 0.3 ? 1 : slope < -0.3 ? -1 : 0);
      v.push(state || seq);
      v.push(rsi[last] > 55 ? 1 : rsi[last] < 45 ? -1 : 0);
      var sc = v.reduce(function (a, b) { return a + b; }, 0), k = Math.max(v.filter(function (x) { return x > 0; }).length, v.filter(function (x) { return x < 0; }).length);
      var Z = zones(B, atrA, evs);
      return { n: n, px: px, atr: atr, atrR: atrR, e21: e21[last], e50: e50n, e200: e200 ? e200[last] : null, slope: slope, rsi: rsi[last], seq: seq, ev: evs[evs.length - 1] || null, evAgo: evs.length ? last - 1 - evs[evs.length - 1].i : 0,
        R: R, S: S, eqh: eqh, eql: eql, fU: fU, fD: fD, votes: v, sc: sc, k: k, bias: sc >= 2 ? 1 : sc <= -2 ? -1 : 0, rH: rH, rL: rL, pos: pos,
        dz: Z.filter(function (q) { return q.d > 0 && q.bot < px; }).sort(function (a, b) { return b.top - a.top; }).slice(0, 2),
        sz: Z.filter(function (q) { return q.d < 0 && q.top > px; }).sort(function (a, b) { return a.bot - b.bot; }).slice(0, 2) };
    }


  /* [symbol, name, feed (d = Deriv, b = Binance), feed symbol, decimals, group: ma majors, mn minors, mi metals & indices, cr crypto] */
  var MK = [["XAUUSD", "Gold", "d", "frxXAUUSD", 2, "mi"],
    ["XAGUSD", "Silver", "d", "frxXAGUSD", 3, "mi"],
    ["EURUSD", "Euro", "d", "frxEURUSD", 5, "ma"],
    ["GBPUSD", "Pound", "d", "frxGBPUSD", 5, "ma"],
    ["USDJPY", "Yen", "d", "frxUSDJPY", 3, "ma"],
    ["USDCHF", "Swiss Franc", "d", "frxUSDCHF", 5, "ma"],
    ["AUDUSD", "Aussie", "d", "frxAUDUSD", 5, "ma"],
    ["USDCAD", "Loonie", "d", "frxUSDCAD", 5, "ma"],
    ["NZDUSD", "Kiwi", "d", "frxNZDUSD", 5, "ma"],
    ["EURJPY", "Euro / Yen", "d", "frxEURJPY", 3, "mn"],
    ["GBPJPY", "Pound / Yen", "d", "frxGBPJPY", 3, "mn"],
    ["EURGBP", "Euro / Pound", "d", "frxEURGBP", 5, "mn"],
    ["AUDJPY", "Aussie / Yen", "d", "frxAUDJPY", 3, "mn"],
    ["EURAUD", "Euro / Aussie", "d", "frxEURAUD", 5, "mn"],
    ["EURCHF", "Euro / Franc", "d", "frxEURCHF", 5, "mn"],
    ["EURCAD", "Euro / Loonie", "d", "frxEURCAD", 5, "mn"],
    ["EURNZD", "Euro / Kiwi", "d", "frxEURNZD", 5, "mn"],
    ["GBPAUD", "Pound / Aussie", "d", "frxGBPAUD", 5, "mn"],
    ["GBPCAD", "Pound / Loonie", "d", "frxGBPCAD", 5, "mn"],
    ["GBPCHF", "Pound / Franc", "d", "frxGBPCHF", 5, "mn"],
    ["GBPNZD", "Pound / Kiwi", "d", "frxGBPNZD", 5, "mn"],
    ["AUDCAD", "Aussie / Loonie", "d", "frxAUDCAD", 5, "mn"],
    ["AUDCHF", "Aussie / Franc", "d", "frxAUDCHF", 5, "mn"],
    ["AUDNZD", "Aussie / Kiwi", "d", "frxAUDNZD", 5, "mn"],
    ["NZDJPY", "Kiwi / Yen", "d", "frxNZDJPY", 3, "mn"],
    ["US30", "Dow Jones", "d", "OTC_DJI", 1, "mi"],
    ["NAS100", "Nasdaq 100", "d", "OTC_NDX", 1, "mi"],
    ["BTCUSD", "Bitcoin", "b", "BTCUSDT", 2, "cr"],
    ["ETHUSD", "Ethereum", "b", "ETHUSDT", 2, "cr"]];
  var TF = { "5m": [300, "5m", "5m"], "15m": [900, "15m", "15m"], "1h": [3600, "1h", "1H"], "4h": [14400, "4h", "4H"], "1d": [86400, "1d", "1D"] };
  var PRE = { scalp: ["1h", "15m", "5m"], intra: ["4h", "1h", "15m"], swing: ["1d", "4h", "1h"] };
  var DWS = "wss://api.derivws.com/trading/v1/options/ws/public";
  var root = document.getElementById("scan"); if (!root) return;
  var pre = "intra"; try { var q = /[?&]tf=(scalp|intra|swing)/.exec(location.search); if (q) pre = q[1]; else { var sv = localStorage.getItem("qft-scan-pre"); if (PRE[sv]) pre = sv; } } catch (e) {}
  var only = false, grp = "all", rows = {}, busy = false, lastT = 0, gen = 0;
  var fx = function (v, d) { return isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–"; };

  root.innerHTML = '<div class="sc-bar"><div class="sc-seg" role="group" aria-label="Timeframes">' +
    [["scalp", "Scalping · 1H / 15m / 5m"], ["intra", "Intraday · 4H / 1H / 15m"], ["swing", "Swing · 1D / 4H / 1H"]].map(function (p) { return '<button type="button" data-pre="' + p[0] + '">' + p[1] + "</button>"; }).join("") +
    '</div><div class="sc-seg sc-grp" role="group" aria-label="Markets">' + [["all", "All"], ["ma", "Majors"], ["mn", "Minors"], ["mi", "Gold & indices"], ["cr", "Crypto"]].map(function (g) { return '<button type="button" data-grp="' + g[0] + '"' + (g[0] === "all" ? ' class="on"' : "") + ">" + g[1] + "</button>"; }).join("") +
    '</div><label class="sc-only"><input type="checkbox" id="scOnly"> Setups only</label><button type="button" class="btn sm" id="scRe">↻ Scan now</button><span class="sc-st" id="scSt">Starting…</span></div>' +
    '<div class="tbl sc-wrap"><table class="sc-t"><thead><tr><th>Market</th><th id="h0">4H</th><th id="h1">1H</th><th id="h2">15m</th><th>Structure</th><th>Zone</th><th>Range</th><th>RSI</th><th>Setup</th></tr></thead><tbody id="scB"></tbody></table></div>' +
    '<p class="sc-note">Bias, structure and zones use the same rules as the Chart Analysis panel on our <a href="xauusd-live-chart.html">live chart</a>. Click a market to open its chart with the analysis. Prices: Deriv / Binance (indicative). Educational only: not a buy or sell signal.</p>';
  var tb = document.getElementById("scB");
  MK.forEach(function (m) { var tr = document.createElement("tr"); tr.id = "r_" + m[0]; tr.setAttribute("data-g", m[5]); tr.innerHTML = '<td class="sc-m"><a href="chart.html?symbol=' + m[0] + '&analysis=1"><b>' + m[0] + "</b><small>" + m[1] + '</small></a><span class="sc-px" id="p_' + m[0] + '">…</span></td><td colspan="8" class="sc-ld">Loading…</td>'; tb.appendChild(tr); });

  function deriv(reqs) { /* reqs: [{sym, gran, count}] -> Promise of arrays of candles */
    return new Promise(function (res) { var out = reqs.map(function () { return null; }), left = reqs.length, ws, done = false, sent = 0, inflight = 0;
      var fin = function () { if (done) return; done = true; try { ws.close(); } catch (e) {} res(out); };
      try { ws = new WebSocket(DWS); } catch (e) { return fin(); }
      var to = setTimeout(fin, 45000);
      function pump() { while (inflight < 6 && sent < reqs.length) { var r = reqs[sent]; ws.send(JSON.stringify({ ticks_history: r.sym, style: "candles", granularity: r.gran, count: r.count, end: "latest", adjust_start_time: 1, req_id: sent + 1 })); sent++; inflight++; } }
      ws.onopen = pump;
      ws.onmessage = function (e) { var d = JSON.parse(e.data), i = (d.req_id || 1) - 1; inflight--;
        if (d.error && /RateLimit|TooMany/i.test(d.error.code || "") && !(reqs[i].tries > 2)) { reqs[i].tries = (reqs[i].tries || 0) + 1; inflight++; setTimeout(function () { var r = reqs[i]; ws.send(JSON.stringify({ ticks_history: r.sym, style: "candles", granularity: r.gran, count: r.count, end: "latest", adjust_start_time: 1, req_id: i + 1 })); }, 1500 * reqs[i].tries); return; }
        if (d.candles) out[i] = d.candles.map(function (c) { return { time: +c.epoch, open: +c.open, high: +c.high, low: +c.low, close: +c.close }; });
        if (reqs[i] && reqs[i].cb) reqs[i].cb(out[i]);
        if (--left <= 0) { clearTimeout(to); fin(); } else pump(); };
      ws.onerror = function () { clearTimeout(to); fin(); }; });
  }
  function binance(sym, iv) { return fetch("https://data-api.binance.vision/api/v3/klines?symbol=" + sym + "&interval=" + iv + "&limit=500").then(function (r) { return r.json(); })
    .then(function (k) { return k.map(function (r) { return { time: r[0] / 1000, open: +r[1], high: +r[2], low: +r[3], close: +r[4] }; }); }).catch(function () { return null; }); }

  function chip(b) { return b > 0 ? '<span class="sc-c up">Up</span>' : b < 0 ? '<span class="sc-c dn">Down</span>' : '<span class="sc-c nt">Range</span>'; }
  function zoneTxt(H, Mi, tri, px) { var best = null;
    [[H, tri[0]], [Mi, tri[1]]].forEach(function (x) { var r = x[0]; if (!r) return; r.dz.concat(r.sz).forEach(function (z) {
      var inside = px <= z.top && px >= z.bot, dist = inside ? 0 : (z.d > 0 ? px - z.top : z.bot - px) / Mi.atr;
      if (dist < 0 || dist > 1.5) return; var c = { z: z, tf: x[1], dist: dist, inside: inside };
      if (!best || dist < best.dist - 1e-9 || (Math.abs(dist - best.dist) < 1e-9 && x[1] === tri[0])) best = c; }); });
    return best; }
  function analyse(m, B, tri) {
    var H = B[0] && B[0].length ? core(B[0]) : null, Mi = B[1] && B[1].length ? core(B[1]) : null, L = B[2] && B[2].length ? core(B[2]) : null;
    if (!Mi) return null;
    var px = Mi.px, side = H ? H.bias : 0, z = zoneTxt(H, Mi, tri, px), sc = 0, why = [];
    if (side !== 0) {
      sc++; why.push(TF[tri[0]][2] + " trend " + (side > 0 ? "up" : "down"));
      if (Mi.bias === side) { sc++; why.push(TF[tri[1]][2] + " agrees"); }
      if (side > 0 ? Mi.pos < 0.5 : Mi.pos > 0.5) { sc++; why.push(side > 0 ? "in discount" : "in premium"); }
      if (z && z.z.d === side) { sc++; why.push((z.inside ? "inside " : "near ") + TF[z.tf][2] + (side > 0 ? " demand" : " supply")); }
      else if (z && z.z.d === -side) { sc--; why.push("against: price is " + (z.inside ? "inside " : "near ") + TF[z.tf][2] + (side > 0 ? " supply" : " demand") + ", wait"); }
      if (L && L.ev && L.ev.d === side && L.evAgo <= 20) { sc++; why.push(TF[tri[2]][2] + " " + L.ev.k + (side > 0 ? " up" : " down")); }
    }
    return { H: H, M: Mi, L: L, px: px, z: z, sc: Math.max(0, sc), side: side, why: why };
  }
  function paint(m, a, tri) {
    var tr = document.getElementById("r_" + m[0]); if (!tr) return;
    document.getElementById("p_" + m[0]).textContent = a ? fx(a.px, m[4]) : "no data";
    if (!a) { tr.innerHTML = tr.children[0].outerHTML + '<td colspan="8" class="sc-ld">No data right now (market closed or feed busy).</td>'; tr.setAttribute("data-sc", -1); return; }
    var Mi = a.M, ev = Mi.ev, lbl = "No clear setup", cls = "nt";
    if (a.side === 0) lbl = TF[tri[0]][2] + " ranging";
    else if (a.sc >= 4) { lbl = "Setup forming: " + (a.side > 0 ? "buy side" : "sell side"); cls = a.side > 0 ? "up" : "dn"; }
    else if (a.sc === 3) { lbl = "Watch: " + (a.side > 0 ? "buy side" : "sell side"); cls = a.side > 0 ? "wup" : "wdn"; }
    var zt = a.z ? (a.z.inside ? "Inside " : "Near ") + TF[a.z.tf][2] + " " + (a.z.z.d > 0 ? "demand" : "supply") + (a.z.inside ? "" : ' <small>' + a.z.dist.toFixed(1) + " ATR</small>") : "–";
    var stars = ""; for (var i = 0; i < 5; i++) stars += i < a.sc ? "●" : "○";
    tr.innerHTML = tr.children[0].outerHTML + "<td>" + (a.H ? chip(a.H.bias) : "–") + "</td><td>" + chip(Mi.bias) + "</td><td>" + (a.L ? chip(a.L.bias) : "–") + "</td>" +
      "<td>" + (Mi.seq > 0 ? "HH/HL" : Mi.seq < 0 ? "LH/LL" : "Mixed") + (ev ? '<small>' + ev.k + (ev.d > 0 ? " ▲ " : " ▼ ") + ev.evAgo0 + "</small>" : "") + "</td>" +
      '<td class="' + (a.z ? (a.z.z.d > 0 ? "zd" : "zs") : "") + '">' + zt + "</td><td>" + (Mi.pos < 0.5 ? "Discount" : "Premium") + " <small>" + Math.round(Mi.pos * 100) + "%</small></td><td>" + (Mi.rsi != null && isFinite(Mi.rsi) ? Mi.rsi.toFixed(0) : "–") + "</td>" +
      '<td><span class="sc-s ' + cls + '" title="' + a.why.join(" · ") + '">' + lbl + '</span><small class="sc-dots">' + stars + " " + a.sc + "/5</small></td>";
    tr.setAttribute("data-sc", a.sc + (a.side !== 0 ? 0.5 : 0)); vis(tr); sortRows();
  }
  function vis(t) { t.hidden = (only && (+t.getAttribute("data-sc") || 0) < 3) || (grp !== "all" && t.getAttribute("data-g") !== grp); }
  function sortRows() { var trs = Array.prototype.slice.call(tb.children); trs.sort(function (x, y) { return (+y.getAttribute("data-sc") || 0) - (+x.getAttribute("data-sc") || 0); }); trs.forEach(function (t) { tb.appendChild(t); }); }
  function st(t) { document.getElementById("scSt").textContent = t; }
  function scan() {
    if (busy) return; busy = true; var my = ++gen, tri = PRE[pre], done = 0;
    ["h0", "h1", "h2"].forEach(function (id, i) { document.getElementById(id).textContent = TF[tri[i]][2]; });
    st("Scanning " + MK.length + " markets × 3 timeframes…");
    var bars = {}; MK.forEach(function (m) { bars[m[0]] = [null, null, null]; });
    function one(m) { if (my !== gen) return; var a = null; try { a = analyse(m, bars[m[0]], tri); if (a && a.M.ev) a.M.ev.evAgo0 = a.M.evAgo < 1 ? "last candle" : a.M.evAgo === 1 ? "1 bar ago" : a.M.evAgo + " bars ago"; } catch (e) { if (window.console) console.warn("scan", m[0], e); }
      paint(m, a, tri); done++; if (done >= MK.length) { busy = false; lastT = Date.now(); st("Last scan " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " · refreshes every 3 minutes"); } }
    var dq = [];
    MK.forEach(function (m) { var got = 0;
      if (m[2] === "b") { Promise.all(tri.map(function (t) { return binance(m[3], TF[t][1]); })).then(function (r) { bars[m[0]] = r; one(m); }); return; }
      tri.forEach(function (t, i) { dq.push({ sym: m[3], gran: TF[t][0], count: 500, cb: function (c) { bars[m[0]][i] = c || []; if (++got === 3) one(m); } }); }); });
    deriv(dq).then(function (out) { MK.forEach(function (m) { if (m[2] === "d" && bars[m[0]].some(function (x) { return x === null; })) { bars[m[0]] = bars[m[0]].map(function (x) { return x || []; }); one(m); } }); });
  }
  function setPre(p) { pre = p; try { localStorage.setItem("qft-scan-pre", p); } catch (e) {} Array.prototype.forEach.call(root.querySelectorAll("[data-pre]"), function (b) { b.classList.toggle("on", b.getAttribute("data-pre") === p); }); busy = false; scan(); }
  root.addEventListener("click", function (e) { var g = e.target.closest("[data-grp]"); if (g) { grp = g.getAttribute("data-grp"); Array.prototype.forEach.call(root.querySelectorAll("[data-grp]"), function (x) { x.classList.toggle("on", x === g); }); Array.prototype.forEach.call(tb.children, vis); return; }
    var b = e.target.closest("[data-pre]"); if (b) setPre(b.getAttribute("data-pre")); if (e.target.id === "scRe") { busy = false; scan(); } });
  document.getElementById("scOnly").addEventListener("change", function (e) { only = e.target.checked; Array.prototype.forEach.call(tb.children, vis); });
  setInterval(function () { if (!document.hidden && !busy && Date.now() - lastT > 180000) scan(); }, 15000);
  setPre(pre);
})();
