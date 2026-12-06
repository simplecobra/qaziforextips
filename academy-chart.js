/* QFT Academy: TradingView-style chart pane (Lightweight Charts) with zoom, pan and draggable SL/TP lines */
window.QChart = (function () {
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var PKT = 5 * 3600; /* candle times are shown in Pakistan time */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function lab(t, withDay) { var d = new Date(t * 1000); return (withDay ? DAYS[d.getUTCDay()] + " " : "") + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()); }
  function css(v, f) { var x = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); return x || f; }
  function bar(k) { return { time: Math.floor(k[0] / 1000) + PKT, open: +k[1], high: +k[2], low: +k[3], close: +k[4] }; }

  function Pane(el, opts) {
    var self = this; this.el = el; this.opts = opts || {}; this.lines = {}; this.lv = {};
    var LW = window.LightweightCharts;
    this.chart = LW.createChart(el, {
      autoSize: true,
      layout: { background: { type: "solid", color: "transparent" }, textColor: css("--muted", "#888"), fontSize: 12 },
      grid: { vertLines: { color: "rgba(128,128,128,.10)" }, horzLines: { color: "rgba(128,128,128,.12)" } },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: "rgba(128,128,128,.3)", scaleMargins: { top: .08, bottom: .08 } },
      timeScale: { borderColor: "rgba(128,128,128,.3)", timeVisible: true, secondsVisible: false, rightOffset: 12, barSpacing: 7,
        tickMarkFormatter: function (t, type) { return type <= 2 ? DAYS[new Date(t * 1000).getUTCDay()] : lab(t); } },
      localization: { timeFormatter: function (t) { return lab(t, true) + " PKT"; }, priceFormatter: function (p) { return p.toFixed(2); } },
      handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
      handleScroll: { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false }
    });
    this.series = this.chart.addCandlestickSeries({ priceLineVisible: false, lastValueVisible: false, upColor: "#1f9d55", downColor: "#d64545", borderUpColor: "#1f9d55", borderDownColor: "#d64545", wickUpColor: "#1f9d55", wickDownColor: "#d64545" });

    /* drag SL / TP lines */
    var drag = null;
    function y(e) { var r = el.getBoundingClientRect(); return e.clientY - r.top; }
    function near(yy) {
      if (self.opts.locked && self.opts.locked()) return null;
      var best = null, bd = 9;
      ["sl", "tp"].forEach(function (k) { if (self.lv[k] == null) return; var c = self.series.priceToCoordinate(self.lv[k]); if (c != null && Math.abs(c - yy) < bd) { bd = Math.abs(c - yy); best = k; } });
      return best;
    }
    function down(e) { var k = near(y(e)); if (!k) return; drag = k; e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) {} self.chart.applyOptions({ handleScroll: false, handleScale: false }); }
    function move(e) {
      if (!drag) { el.style.cursor = near(y(e)) ? "ns-resize" : ""; return; }
      e.preventDefault(); e.stopPropagation(); var p = self.series.coordinateToPrice(y(e)); if (p != null && self.opts.onDrag) self.opts.onDrag(drag, p);
    }
    function up() { if (!drag) return; drag = null; self.chart.applyOptions({ handleScroll: { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false }, handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true } }); }
    el.addEventListener("pointerdown", down, true);
    el.addEventListener("pointermove", function (e) { if (!drag) move(e); });
    window.addEventListener("pointermove", function (e) { if (drag) move(e); }, true);
    window.addEventListener("pointerup", up, true); window.addEventListener("pointercancel", up, true);
    el.style.touchAction = "pan-y";
  }
  Pane.prototype.setData = function (candles) { this.data = candles.map(bar); this.series.setData(this.data); this.markers([]); };
  Pane.prototype.push = function (k) { var b = bar(k); this.series.update(b); this.data.push(b); };
  Pane.prototype.view = function (n) {
    var L = this.data.length; this.chart.timeScale().setVisibleLogicalRange({ from: L - (n || 70), to: L + 14 });
  };
  Pane.prototype.zoom = function (f) {
    var ts = this.chart.timeScale(), r = ts.getVisibleLogicalRange(); if (!r) return;
    var mid = r.to - 14 * f, w = (r.to - r.from) * f; ts.setVisibleLogicalRange({ from: r.to - w, to: r.to });
  };
  Pane.prototype.line = function (k, price, color, title, style) {
    if (this.lines[k]) { this.series.removePriceLine(this.lines[k]); delete this.lines[k]; }
    this.lv[k] = price;
    if (price == null) return;
    this.lines[k] = this.series.createPriceLine({ price: price, color: color, lineWidth: 2, lineStyle: style == null ? 2 : style, axisLabelVisible: true, title: title });
  };
  Pane.prototype.levels = function (o) {
    this.line("entry", o.entry, "#c4911f", "Entry", 0);
    var buy = o.side === "buy";
    this.line("sl", o.side && o.sl ? (buy ? o.entry - o.sl : o.entry + o.sl) : null, "#d64545", "SL ⇕");
    this.line("tp", o.side && o.tp ? (buy ? o.entry + o.tp : o.entry - o.tp) : null, "#1f9d55", "TP ⇕");
  };
  Pane.prototype.markers = function (m) { this.series.setMarkers(m || []); };
  Pane.prototype.timeOf = function (k) { return bar(k).time; };
  Pane.prototype.theme = function () { this.chart.applyOptions({ layout: { textColor: css("--muted", "#888") } }); };
  return { Pane: Pane };
})();
