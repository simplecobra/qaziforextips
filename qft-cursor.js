/* QFT live chart: Demonstration (Alt + drag draws marks that fade) and Magic (sparkles) cursors (2 Jan 2027).
   Loaded by qft-live-chart.js only when one of these two cursors is picked. Own canvas; frames run only while something is visible. */
(function () {
  "use strict";
  window.QFTCU = function (A) {
    var box = A.box, cv = null, c = null, S = [], P = [], cur = null, raf = 0, lx = 0, ly = 0, HOLD = 1600, FADE = 900, still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches, COL = ["#f5c542", "#ffffff", "#f7931a", "#2962ff", "#f23645"];
    function size() { var w = box.clientWidth, h = box.clientHeight, d = window.devicePixelRatio || 1; if (!cv) { cv = document.createElement("canvas"); cv.className = "qlc-cuc"; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;z-index:7"; box.appendChild(cv); c = cv.getContext("2d"); }
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px"; } c.setTransform(d, 0, 0, d, 0, 0); }
    function at(e) { var r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function run() { if (!raf) raf = requestAnimationFrame(frame); }
    function frame(now) { raf = 0; size(); c.clearRect(0, 0, box.clientWidth, box.clientHeight);
      S = S.filter(function (s) { return !s.end || now - s.end < HOLD + FADE; });
      S.forEach(function (s) { var a = s.end ? Math.max(0, Math.min(1, 1 - (now - s.end - HOLD) / FADE)) : 1, p = s.p; c.globalAlpha = a * .75; c.strokeStyle = "#f23645"; c.lineWidth = 5; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(p[0][0], p[0][1]);
        for (var i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); var z = p[p.length - 1]; c.lineTo(z[0] + .01, z[1]); c.stroke(); });
      P = P.filter(function (q) { return now - q.t < q.l; });
      P.forEach(function (q) { var k = (now - q.t) / q.l, x = q.x + q.vx * k, y = q.y + q.vy * k + 26 * k * k, r = q.r * (1 - k); c.globalAlpha = 1 - k * k; c.fillStyle = q.c; c.strokeStyle = "rgba(90,60,0,.45)"; c.lineWidth = .6; c.beginPath(); for (var i = 0; i < 8; i++) { var R = i % 2 ? r * .38 : r, a = i * Math.PI / 4 + q.a + k * 2; c[i ? "lineTo" : "moveTo"](x + R * Math.cos(a), y + R * Math.sin(a)); } c.closePath(); c.fill(); c.stroke(); });
      c.globalAlpha = 1; if (P.length || S.some(function (s) { return s.end; })) run(); }
    function spark(x, y, n, far) { var now = performance.now(); for (var i = 0; i < n && P.length < 90; i++) { var a = Math.random() * 6.28, v = far * (.4 + Math.random()); P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 5, a: a, c: COL[Math.floor(Math.random() * COL.length)], t: now, l: 500 + Math.random() * 500 }); } run(); }
    function end() { if (!cur) return; cur.end = performance.now(); cur = null; A.lock(false); run(); }
    function inPlot(e) { return e.target && e.target.tagName === "CANVAS" && A.inside(e); }
    box.addEventListener("pointerdown", function (e) { var m = A.mode(); if (e.button > 0) return;
      if (m === "magic") { if (!still && inPlot(e)) { var q = at(e); spark(q[0], q[1], 14, 46); } return; }
      if (m !== "demo") return; if (cur) { end(); return; } if (!(e.altKey || e.pointerType === "touch") || !inPlot(e)) return;
      cur = { id: e.pointerId, p: [at(e)], end: 0 }; S.push(cur); A.lock(true); try { box.setPointerCapture(e.pointerId); } catch (x) {} run(); }, true);
    box.addEventListener("pointermove", function (e) { if (cur && e.pointerId === cur.id) { (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (v) { cur.p.push(at(v)); }); run(); return; }
      if (still || A.mode() !== "magic" || !inPlot(e)) return; var q = at(e); if (Math.hypot(q[0] - lx, q[1] - ly) < 9) return; lx = q[0]; ly = q[1]; spark(lx, ly, 2, 16); }, true);
    box.addEventListener("pointerup", function (e) { if (cur && e.pointerId === cur.id) end(); }, true); box.addEventListener("pointercancel", end, true); window.addEventListener("blur", end);
    window.addEventListener("keyup", function (e) { if (e.key === "Alt" && A.mode() === "demo") e.preventDefault(); }, true); /* Alt alone would move the focus to the browser menu on Windows */
  };
})();
