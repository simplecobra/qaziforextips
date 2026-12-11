/* QFT Academy: TradingView-style chart pane (Lightweight Charts) with zoom, pan, draggable SL/TP lines
   and drawing tools (trend line, ray, horizontal line, zone, Fibonacci, text) shared by all timeframes. */
window.QChart = (function () {
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var PKT = 5 * 3600; /* candle times are shown in Pakistan time */
  var NAV_S = { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false };
  var NAV_Z = { axisPressedMouseMove: true, mouseWheel: true, pinch: true };
  var FIB = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
  var TWO = { trend: 1, ray: 1, rect: 1, fib: 1 };
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function lab(t, withDay) { var d = new Date(t * 1000); return (withDay ? DAYS[d.getUTCDay()] + " " : "") + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()); }
  function css(v, f) { var x = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); return x || f; }
  function bar(k) { return { time: Math.floor(k[0] / 1000) + PKT, open: +k[1], high: +k[2], low: +k[3], close: +k[4] }; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function segDist(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
    t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }

  /* ---------- drawings store: one per chart, shared by the H4 / H1 / M15 panes ---------- */
  function Store() {
    var S = this; this.list = []; this.sel = -1; this.tool = "cursor"; this.color = "#c4911f"; try { this.color = localStorage.getItem("qa-draw-color") || this.color; } catch (e) {} this.magnet = true;
    this.v = 0; this.key = null; this.hist = []; this.subs = []; this.pending = null;
    document.addEventListener("keydown", function (e) {
      var tg = e.target && e.target.tagName; if (tg === "INPUT" || tg === "TEXTAREA" || tg === "SELECT") return;
      if ((e.key === "Delete" || e.key === "Backspace") && S.sel >= 0) { e.preventDefault(); S.remove(S.sel); }
      else if (e.key === "Escape") S.cancel();
      else if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); S.undo(); }
    });
  }
  Store.prototype.on = function (f) { this.subs.push(f); };
  Store.prototype.emit = function () { this.v++; var s = this; this.subs.forEach(function (f) { f(s); }); };
  Store.prototype.touch = function () { this.v++; };
  Store.prototype.save = function () { if (!this.key) return; try { localStorage.setItem(this.key, JSON.stringify(this.list)); } catch (e) {} };
  Store.prototype.load = function (key) {
    this.key = key; this.list = []; this.sel = -1; this.hist = []; this.pending = null; this.tool = "cursor";
    try { var x = JSON.parse(localStorage.getItem(key) || "[]"); if (Array.isArray(x)) this.list = x; } catch (e) {}
    this.emit();
  };
  Store.prototype.snap = function () { this.hist.push(JSON.stringify(this.list)); if (this.hist.length > 60) this.hist.shift(); };
  Store.prototype.add = function (d) { this.snap(); d.color = d.color || this.color; this.list.push(d); this.sel = this.list.length - 1; this.save(); this.emit(); return this.sel; };
  Store.prototype.remove = function (i) { if (i < 0 || i >= this.list.length) return; this.snap(); this.list.splice(i, 1); this.sel = -1; this.pending = null; this.save(); this.emit(); };
  Store.prototype.clear = function () { if (!this.list.length) return; this.snap(); this.list = []; this.sel = -1; this.pending = null; this.save(); this.emit(); };
  Store.prototype.undo = function () { if (!this.hist.length) return; this.list = JSON.parse(this.hist.pop()); this.sel = -1; this.pending = null; this.save(); this.emit(); };
  Store.prototype.select = function (i) { if (this.sel === i) return; this.sel = i; if (i >= 0 && this.list[i]) this.color = this.list[i].color; this.emit(); };
  Store.prototype.setTool = function (t) { if (this.pending) this.finish(); this.tool = t; if (t !== "cursor") this.sel = -1; this.emit(); };
  Store.prototype.setColor = function (c) { this.color = c; try { localStorage.setItem("qa-draw-color", c); } catch (e) {} if (this.sel >= 0 && this.list[this.sel]) { this.snap(); this.list[this.sel].color = c; this.save(); } this.emit(); };
  Store.prototype.finish = function () { this.pending = null; this.tool = "cursor"; this.save(); this.emit(); };
  Store.prototype.cancel = function () {
    if (this.pending) { this.list.splice(this.pending.i, 1); this.hist.pop(); this.pending = null; }
    this.tool = "cursor"; this.sel = -1; this.save(); this.emit();
  };

  /* ---------- chart pane ---------- */
  function Pane(el, opts) {
    var self = this; this.el = el; this.opts = opts || {}; this.lines = {}; this.lv = {}; this.data = []; this.store = this.opts.store || null;
    var LW = window.LightweightCharts;
    var lg = document.createElement("a"); lg.href = "https://qaziforextips.com/"; lg.target = "_blank"; lg.rel = "noopener"; lg.title = "Qazi Forex Tips";
    lg.style.cssText = "position:absolute;left:8px;bottom:34px;z-index:5;width:28px;height:28px;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.25);opacity:.92;line-height:0";
    lg.innerHTML = '<img src="/logo-128.webp" alt="Qazi Forex Tips" width="28" height="28" style="width:28px;height:28px;border-radius:50%">';
    el.parentNode.appendChild(lg);
    this.chart = LW.createChart(el, {
      autoSize: true,
      layout: { background: { type: "solid", color: "transparent" }, textColor: css("--muted", "#888"), fontSize: 12, attributionLogo: false },
      grid: { vertLines: { color: "rgba(128,128,128,.10)" }, horzLines: { color: "rgba(128,128,128,.12)" } },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: "rgba(128,128,128,.3)", scaleMargins: { top: .08, bottom: .08 } },
      timeScale: { borderColor: "rgba(128,128,128,.3)", timeVisible: true, secondsVisible: false, rightOffset: 12, barSpacing: 7,
        tickMarkFormatter: function (t, type) { return type <= 2 ? DAYS[new Date(t * 1000).getUTCDay()] : lab(t); } },
      localization: { timeFormatter: function (t) { return lab(t, true) + " PKT"; }, priceFormatter: function (p) { return p.toFixed(2); } },
      handleScale: NAV_Z, handleScroll: NAV_S
    });
    this.series = this.chart.addCandlestickSeries({ priceLineVisible: false, lastValueVisible: false, upColor: "#1f9d55", downColor: "#d64545", borderUpColor: "#1f9d55", borderDownColor: "#d64545", wickUpColor: "#1f9d55", wickDownColor: "#d64545" });

    /* overlay canvas for drawings (clicks go through to the chart) */
    var cv = document.createElement("canvas"); cv.className = "qc-draw";
    cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2";
    el.appendChild(cv); this.cv = cv; this.sig = "";

    var drag = null, dd = null;  /* drag = SL/TP line, dd = drawing being moved */
    function pos(e) { var r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function nav(on) { self.chart.applyOptions(on ? { handleScroll: NAV_S, handleScale: NAV_Z } : { handleScroll: false, handleScale: false }); }
    function grab(e) { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) {} nav(false); }
    function near(yy) {
      if (self.opts.locked && self.opts.locked()) return null;
      var best = null, bd = 9;
      ["sl", "tp"].forEach(function (k) { if (self.lv[k] == null) return; var c = self.series.priceToCoordinate(self.lv[k]); if (c != null && Math.abs(c - yy) < bd) { bd = Math.abs(c - yy); best = k; } });
      return best;
    }
    function down(e) {
      if (e.button) return;
      var S = self.store, p = pos(e);
      if (S && (S.tool !== "cursor" || (S.pending && S.pending.pane === self))) { grab(e); self.startDraw(p, e); return; }
      var k = near(p.y); if (k) { drag = k; grab(e); return; }
      if (!S) return;
      var h = self.hit(p.x, p.y);
      if (h) {
        S.select(h.i); var pt = self.toData(p.x, p.y, false); if (!pt) return;
        dd = { h: h, start: pt, orig: clone(S.list[h.i]), moved: false }; grab(e);
      } else if (S.sel >= 0) S.select(-1);
    }
    function move(e) {
      var S = self.store, p = pos(e);
      if (S && S.pending && S.pending.pane === self) { var pt = self.toData(p.x, p.y, true); if (pt) { S.list[S.pending.i].b = pt; S.touch(); } return; }
      if (dd) {
        e.preventDefault(); if (!dd.moved) { dd.moved = true; S.snap(); } var d = S.list[dd.h.i], part = dd.h.part, q = self.toData(p.x, p.y, part !== "body"); if (!q || !d) return;
        if (part === "a" || part === "b") d[part] = q;
        else { var dt = q.t - dd.start.t, dp = q.p - dd.start.p; d.a = { t: dd.orig.a.t + dt, p: dd.orig.a.p + dp }; if (dd.orig.b) d.b = { t: dd.orig.b.t + dt, p: dd.orig.b.p + dp }; }
        S.touch(); return;
      }
      if (drag) { e.preventDefault(); e.stopPropagation(); var pr = self.series.coordinateToPrice(p.y); if (pr != null && self.opts.onDrag) self.opts.onDrag(drag, pr); }
    }
    function hover(e) {
      if (drag || dd) return; var S = self.store, p = pos(e);
      if (S && S.tool !== "cursor") { el.style.cursor = "crosshair"; return; }
      var h = S ? self.hit(p.x, p.y) : null;
      el.style.cursor = near(p.y) ? "ns-resize" : h ? (h.part === "body" ? "move" : "grab") : "";
    }
    function up(e) {
      var S = self.store;
      if (S && S.pending && S.pending.pane === self) {
        var p = e && e.clientX != null ? pos(e) : null;
        if (p && Math.hypot(p.x - S.pending.x0, p.y - S.pending.y0) > 6) S.finish();  /* drag-to-draw; a plain click waits for a 2nd click */
        return;
      }
      if (dd) { dd = null; S.save(); S.emit(); }
      if (drag) drag = null;
      if (!S || S.tool === "cursor") nav(true);
    }
    el.addEventListener("pointerdown", down, true);
    el.addEventListener("pointermove", hover);
    window.addEventListener("pointermove", function (e) { if (drag || dd || (self.store && self.store.pending && self.store.pending.pane === self)) move(e); }, true);
    window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", up, true);
    el.style.touchAction = "pan-y";

    if (this.store) this.store.on(function (S) {
      if (!el.isConnected) return;
      var on = S.tool === "cursor" && !S.pending; nav(on); el.style.touchAction = on ? "pan-y" : "none";
    });
    (function loop() { if (!el.isConnected) return; try { self.render(); } catch (x) {} requestAnimationFrame(loop); })();
  }

  Pane.prototype.setData = function (candles) { this.data = candles.map(bar); this.series.setData(this.data); this.markers([]); this.dur = null; };
  Pane.prototype.push = function (k) { var b = bar(k); this.series.update(b); this.data.push(b); };
  Pane.prototype.view = function (n) {
    var L = this.data.length; this.chart.timeScale().setVisibleLogicalRange({ from: L - (n || 70), to: L + 14 });
  };
  Pane.prototype.zoom = function (f) {
    var ts = this.chart.timeScale(), r = ts.getVisibleLogicalRange(); if (!r) return;
    var w = (r.to - r.from) * f; ts.setVisibleLogicalRange({ from: r.to - w, to: r.to });
  };
  Pane.prototype.line = function (k, price, color, title, style) {
    if (this.lines[k]) { this.series.removePriceLine(this.lines[k]); delete this.lines[k]; }
    this.lv[k] = price;
    if (price == null) return;
    this.lines[k] = this.series.createPriceLine({ price: price, color: color, lineWidth: 2, lineStyle: style == null ? 2 : style, axisLabelVisible: true, title: title });
  };
  Pane.prototype.levels = function (o) {
    this.line("entry", o.entry, "#c4911f", T("Entry", "انٹری"), 0);
    var buy = o.side === "buy";
    this.line("sl", o.side && o.sl ? (buy ? o.entry - o.sl : o.entry + o.sl) : null, "#d64545", "SL ⇕");
    this.line("tp", o.side && o.tp ? (buy ? o.entry + o.tp : o.entry - o.tp) : null, "#1f9d55", "TP ⇕");
  };
  Pane.prototype.markers = function (m) { this.series.setMarkers(m || []); };
  Pane.prototype.timeOf = function (k) { return bar(k).time; };
  Pane.prototype.theme = function () { this.chart.applyOptions({ layout: { textColor: css("--muted", "#888") } }); this.sig = ""; };

  /* ---------- time / price <-> screen (works on every timeframe, also past the last candle) ---------- */
  Pane.prototype.step = function () {
    if (this.dur) return this.dur; var d = this.data, m = 0;
    for (var i = 1; i < Math.min(d.length, 60); i++) { var x = d[i].time - d[i - 1].time; if (x > 0 && (!m || x < m)) m = x; }
    return (this.dur = m || 900);
  };
  Pane.prototype.logOf = function (t) {
    var d = this.data, L = d.length; if (!L) return null;
    if (t <= d[0].time) return (t - d[0].time) / this.step();
    if (t >= d[L - 1].time) return L - 1 + (t - d[L - 1].time) / this.step();
    var lo = 0, hi = L - 1; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (d[m].time <= t) lo = m; else hi = m; }
    return lo + (t - d[lo].time) / (d[hi].time - d[lo].time);
  };
  Pane.prototype.xOf = function (t) { var l = this.logOf(t); return l == null ? null : this.chart.timeScale().logicalToCoordinate(l); };
  Pane.prototype.yOf = function (p) { return this.series.priceToCoordinate(p); };
  Pane.prototype.toData = function (x, y, magnet) {
    var d = this.data, L = d.length; if (!L) return null;
    var lg = this.chart.timeScale().coordinateToLogical(x); if (lg == null) return null;
    var i = Math.round(lg), t = i < 0 ? d[0].time + i * this.step() : i > L - 1 ? d[L - 1].time + (i - L + 1) * this.step() : d[i].time;
    var p = this.series.coordinateToPrice(y); if (p == null) return null;
    if (magnet && this.store && this.store.magnet && i >= 0 && i < L) {
      var b = d[i], best = 14;
      [b.open, b.high, b.low, b.close].forEach(function (v) { var c = this.yOf(v); if (c != null && Math.abs(c - y) < best) { best = Math.abs(c - y); p = v; } }, this);
    }
    return { t: t, p: Math.round(p * 100) / 100 };
  };

  /* ---------- drawing ---------- */
  Pane.prototype.box = function () {
    var ps = this.chart.priceScale("right").width(), th = this.chart.timeScale().height();
    return { w: Math.max(0, this.el.clientWidth - ps), h: Math.max(0, this.el.clientHeight - th) };
  };
  Pane.prototype.geom = function (d) {
    var a = d.a && { x: this.xOf(d.a.t), y: this.yOf(d.a.p) }, b = d.b && { x: this.xOf(d.b.t), y: this.yOf(d.b.p) };
    if (!a || a.x == null || a.y == null) return null;
    if (d.b && (!b || b.x == null || b.y == null)) return null;
    return { a: a, b: b };
  };
  Pane.prototype.hit = function (x, y) {
    var S = this.store; if (!S) return null; var W = this.box().w;
    for (var i = S.list.length - 1; i >= 0; i--) {
      var d = S.list[i], g = this.geom(d); if (!g) continue; var a = g.a, b = g.b;
      if (d.type === "hline") { if (Math.abs(y - a.y) < 7 && x < W) return { i: i, part: "body" }; continue; }
      if (d.type === "text") { var tw = (d.text || "").length * 7.5 + 8; if (x >= a.x - 4 && x <= a.x + tw && y >= a.y - 16 && y <= a.y + 6) return { i: i, part: "body" }; continue; }
      if (Math.hypot(x - a.x, y - a.y) < 9) return { i: i, part: "a" };
      if (Math.hypot(x - b.x, y - b.y) < 9) return { i: i, part: "b" };
      if (d.type === "trend" && segDist(x, y, a.x, a.y, b.x, b.y) < 6) return { i: i, part: "body" };
      if (d.type === "ray") { var e = this.rayEnd(a, b, W); if (segDist(x, y, a.x, a.y, e.x, e.y) < 6) return { i: i, part: "body" }; }
      if (d.type === "rect" && x >= Math.min(a.x, b.x) - 4 && x <= Math.max(a.x, b.x) + 4 && y >= Math.min(a.y, b.y) - 4 && y <= Math.max(a.y, b.y) + 4) return { i: i, part: "body" };
      if (d.type === "fib" && x >= Math.min(a.x, b.x) - 4 && x <= Math.max(a.x, b.x) + 4) {
        for (var k = 0; k < FIB.length; k++) { var yy = this.yOf(d.b.p + (d.a.p - d.b.p) * FIB[k]); if (yy != null && Math.abs(y - yy) < 6) return { i: i, part: "body" }; }
      }
    }
    return null;
  };
  Pane.prototype.rayEnd = function (a, b, W) {
    var dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) < 1e-6) return { x: b.x, y: dy > 0 ? 1e4 : -1e4 };
    var s = Math.max(1, ((dx > 0 ? W : 0) - a.x) / dx); return { x: a.x + dx * s, y: a.y + dy * s };
  };
  Pane.prototype.render = function () {
    var S = this.store, cv = this.cv; if (!S) return;
    var r = this.chart.timeScale().getVisibleLogicalRange(), bx = this.box(), y0 = this.yOf(this.data.length ? this.data[this.data.length - 1].close : 0), y1 = this.yOf(this.data.length ? this.data[0].close : 0);
    var sig = [S.v, r && r.from.toFixed(3), r && r.to.toFixed(3), bx.w, bx.h, y0, y1, this.data.length].join("|");
    if (sig === this.sig) return; this.sig = sig;
    var dpr = window.devicePixelRatio || 1, W = this.el.clientWidth, H = this.el.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.save(); c.beginPath(); c.rect(0, 0, bx.w, bx.h); c.clip();
    var ink = css("--ink", "#222"), self = this;
    S.list.forEach(function (d, i) {
      var g = self.geom(d); if (!g) return; var a = g.a, b = g.b, col = d.color || "#c4911f", sel = i === S.sel;
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = sel ? 2.4 : 1.6; c.setLineDash([]);
      if (d.type === "hline") {
        c.beginPath(); c.moveTo(0, a.y); c.lineTo(bx.w, a.y); c.stroke();
        c.font = "600 11px system-ui,sans-serif"; c.textAlign = "right"; c.fillText(d.a.p.toFixed(2), bx.w - 4, a.y - 4);
      } else if (d.type === "trend" || d.type === "ray") {
        var e = d.type === "ray" ? self.rayEnd(a, b, bx.w) : b; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(e.x, e.y); c.stroke();
      } else if (d.type === "rect") {
        var x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y);
        c.fillStyle = rgba(col, .16); c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h);
      } else if (d.type === "fib") {
        var xl = Math.min(a.x, b.x), xr = Math.max(a.x, b.x), lv = function (f) { return self.yOf(d.b.p + (d.a.p - d.b.p) * f); };
        var o1 = lv(.618), o2 = lv(.786); if (o1 != null && o2 != null) { c.fillStyle = rgba(col, .13); c.fillRect(xl, Math.min(o1, o2), xr - xl, Math.abs(o2 - o1)); }
        c.setLineDash([4, 3]); c.lineWidth = 1; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]);
        c.font = "600 11px system-ui,sans-serif"; c.textAlign = "left";
        FIB.forEach(function (f) {
          var yy = lv(f); if (yy == null) return; c.strokeStyle = col; c.lineWidth = f === .5 || f === .618 ? 1.6 : 1;
          c.beginPath(); c.moveTo(xl, yy); c.lineTo(xr, yy); c.stroke();
          c.fillStyle = col; c.fillText(f + " (" + (d.b.p + (d.a.p - d.b.p) * f).toFixed(2) + ")", xl + 3, yy - 3);
        });
        if (o1 != null && o2 != null) { c.fillStyle = col; c.textAlign = "right"; c.fillText("OTE", xr - 4, (o1 + o2) / 2 + 4); }
      } else if (d.type === "text") {
        c.font = "700 13px system-ui,sans-serif"; c.textAlign = "left"; c.fillStyle = col; c.fillText(d.text || "", a.x, a.y);
        if (sel) { c.strokeStyle = col; c.lineWidth = 1; c.setLineDash([3, 2]); c.strokeRect(a.x - 4, a.y - 15, c.measureText(d.text || "").width + 8, 20); c.setLineDash([]); }
      }
      if (sel && d.type !== "text") {
        [a, d.type === "hline" ? null : b].forEach(function (q) { if (!q) return; c.beginPath(); c.arc(q.x, q.y, 5, 0, 7); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); });
      }
    });
    c.restore(); void ink;
  };
  Pane.prototype.startDraw = function (p, e) {
    var S = this.store, pt = this.toData(p.x, p.y, true); if (!pt) return;
    if (S.pending && S.pending.pane === this) { S.list[S.pending.i].b = pt; S.finish(); return; }
    var t = S.tool;
    if (t === "hline") { S.add({ type: "hline", a: pt }); S.tool = "cursor"; S.emit(); return; }
    if (t === "text") { this.textBox(p, pt); return; }
    if (!TWO[t]) return;
    var i = S.add({ type: t, a: pt, b: { t: pt.t, p: pt.p } });
    S.pending = { pane: this, i: i, x0: p.x, y0: p.y }; S.emit();
  };
  Pane.prototype.textBox = function (p, pt) {
    var S = this.store, host = this.el.parentNode, inp = document.createElement("input"), done = false;
    inp.type = "text"; inp.maxLength = 40; inp.placeholder = "BOS, OB, FVG…"; inp.setAttribute("aria-label", T("Text on chart", "چارٹ پر ٹیکسٹ"));
    inp.style.cssText = "position:absolute;z-index:5;left:" + (p.x + this.el.offsetLeft) + "px;top:" + (p.y + this.el.offsetTop - 16) + "px;width:150px;font:600 13px system-ui,sans-serif;padding:3px 6px;border:2px solid " + S.color + ";border-radius:6px;background:var(--surface,#fff);color:var(--ink,#222)";
    host.appendChild(inp); inp.focus(); setTimeout(function () { inp.focus(); }, 0);
    function commit(ok) { if (done) return; done = true; var v = inp.value.trim(); inp.remove(); if (ok && v) S.add({ type: "text", a: pt, text: v }); S.tool = "cursor"; S.emit(); }
    inp.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") commit(true); if (e.key === "Escape") commit(false); });
    inp.addEventListener("blur", function () { commit(true); });
  };

  /* ---------- toolbar (built into any element) ---------- */
  var IC = {
    cursor: '<path d="M5 3l12 7-5 1.5L9.5 17z"/>',
    trend: '<path d="M4 16L16 4"/><circle cx="4" cy="16" r="1.8"/><circle cx="16" cy="4" r="1.8"/>',
    ray: '<path d="M4 15L18 6"/><circle cx="4" cy="15" r="1.8"/><path d="M14 5l4 1-1.5 4"/>',
    hline: '<path d="M2 10h16"/><circle cx="10" cy="10" r="1.8"/>',
    rect: '<rect x="3.5" y="5.5" width="13" height="9" rx="1"/>',
    fib: '<path d="M3 4h14M3 8h14M3 11h14M3 16h14"/>',
    text: '<path d="M5 5h10M10 5v11"/>',
    magnet: '<path d="M5 3v7a5 5 0 0010 0V3M5 6h3M12 6h3"/>',
    undo: '<path d="M7 5L3 9l4 4"/><path d="M3 9h9a5 5 0 010 10h-2"/>',
    del: '<path d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11"/>'
  };
  function icon(k) { return '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + "</svg>"; }
  function T(en, ur) { return window.QA && QA.t ? QA.t(en, ur) : en; }
  var TOOLS = [["cursor", T("Select / move", "سلیکٹ / موو")], ["trend", T("Trend line", "ٹرینڈ لائن")], ["ray", T("Ray", "رے")], ["hline", T("Horizontal line", "ہوریزونٹل لائن")], ["rect", T("Zone (box)", "زون (باکس)")], ["fib", T("Fibonacci", "فبوناچی")], ["text", T("Text", "ٹیکسٹ")]];
  var COLORS = ["#c4911f", "#2563b8", "#1f9d55", "#d64545", "#8b5cf6", "#64748b"];
  function Toolbar(el, S) {
    el.innerHTML = '<div class="qc-tb" role="toolbar" aria-label="Drawing tools">' +
      TOOLS.map(function (t) { return '<button type="button" data-t="' + t[0] + '" title="' + t[1] + '" aria-label="' + t[1] + '">' + icon(t[0]) + '<span>' + t[1].split(" ")[0] + "</span></button>"; }).join("") +
      '<i class="sep"></i>' + COLORS.map(function (c) { return '<button type="button" class="sw" data-c="' + c + '" title="' + T("Colour", "رنگ") + '" aria-label="' + T("Colour ", "رنگ ") + c + '" style="--c:' + c + '"></button>'; }).join("") +
      '<i class="sep"></i><button type="button" data-a="magnet" title="' + T("Magnet: snap to candle high / low / open / close", "میگنٹ: لائن کو کینڈل کے ہائی، لو، اوپن یا کلوز پر جوڑیں") + '">' + icon("magnet") + "<span>" + T("Magnet", "میگنٹ") + "</span></button>" +
      '<button type="button" data-a="undo" title="' + T("Undo (Ctrl+Z)", "واپس (Ctrl+Z)") + '">' + icon("undo") + "<span>" + T("Undo", "واپس") + "</span></button>" +
      '<button type="button" data-a="del" title="' + T("Delete the selected drawing (Delete key)", "چنی ہوئی ڈرائنگ ہٹائیں (Delete)") + '">' + icon("del") + "<span>" + T("Delete", "ہٹائیں") + "</span></button>" +
      '<button type="button" data-a="clear" title="' + T("Remove all drawings on this chart", "اس چارٹ کی ساری ڈرائنگ ہٹائیں") + '"><span>' + T("Clear all", "سب صاف کریں") + "</span></button></div>";
    var sure = false;
    el.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.t) S.setTool(S.tool === b.dataset.t && b.dataset.t !== "cursor" ? "cursor" : b.dataset.t);
        else if (b.dataset.c) S.setColor(b.dataset.c);
        else if (b.dataset.a === "magnet") { S.magnet = !S.magnet; S.emit(); }
        else if (b.dataset.a === "undo") S.undo();
        else if (b.dataset.a === "del") S.remove(S.sel);
        else if (b.dataset.a === "clear") { if (!sure) { sure = true; b.querySelector("span").textContent = T("Sure? Click again", "پکا؟ دوبارہ دبائیں"); setTimeout(function () { sure = false; b.querySelector("span").textContent = T("Clear all", "سب صاف کریں"); }, 2500); } else { sure = false; b.querySelector("span").textContent = T("Clear all", "سب صاف کریں"); S.clear(); } }
      });
    });
    function paint() {
      el.querySelectorAll("[data-t]").forEach(function (b) { b.setAttribute("aria-pressed", S.tool === b.dataset.t); });
      el.querySelectorAll("[data-c]").forEach(function (b) { b.setAttribute("aria-pressed", S.color === b.dataset.c); });
      var m = el.querySelector('[data-a="magnet"]'); m.setAttribute("aria-pressed", S.magnet);
      el.querySelector('[data-a="del"]').disabled = S.sel < 0; el.querySelector('[data-a="undo"]').disabled = !S.hist.length;
    }
    S.on(paint); paint();
  }
  return { Pane: Pane, Store: Store, Toolbar: Toolbar };
})();
