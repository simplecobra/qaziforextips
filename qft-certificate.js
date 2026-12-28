/* Qazi Forex Tips certificate (Heritage design, chosen 9 Dec 2026). Draws on a 2000 x 1414 canvas (A4 landscape), English only.
   Needs qrcode.js (MIT, Kazuhiko Arase). Used by the SMC course certificate and the QFT Academy certificate.
   Designs: heritage (default: SMC course, PAM), journey (D.design = "journey": Gold Chart Challenge) and zonemap (D.design = "zonemap": Supply & Demand course). */
window.QCERT = (function () {
  var W = 2000, H = 1414;
  /* ---------- helpers ---------- */
  function fit(x, txt, font, size, max) { var s = size; do { x.font = font.replace("{s}", s); s -= 2; } while (x.measureText(txt).width > max && s > 10); }
  function sp(x, v) { try { x.letterSpacing = v + "px"; } catch (e) {} }
  function txt(x, t, X, Y, font, color, align, spacing) { x.save(); sp(x, spacing || 0); x.font = font; x.fillStyle = color; x.textAlign = align || "center"; x.textBaseline = "alphabetic"; x.fillText(t, X, Y); x.restore(); }
  function gold(x, x0, y0, x1, y1) { var g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "#8a6a1f"); g.addColorStop(.22, "#f3dc8a"); g.addColorStop(.45, "#b88a2a"); g.addColorStop(.7, "#f7e7a6"); g.addColorStop(1, "#8f6b1d"); return g; }
  function wrap(x, t, X, Y, maxW, lh, font, color, align) {
    x.save(); x.font = font; x.fillStyle = color; x.textAlign = align || "center";
    var words = t.split(" "), line = "", lines = [];
    words.forEach(function (w) { var test = line ? line + " " + w : w; if (x.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; });
    if (line) lines.push(line);
    lines.forEach(function (l, i) { x.fillText(l, X, Y + i * lh); }); x.restore(); return lines.length;
  }
  function qr(x, url, X, Y, size, dark, light) {
    var q = qrcode(0, "M"); q.addData(url); q.make(); var n = q.getModuleCount(), m = size / (n + 2);
    if (light) { x.fillStyle = light; x.fillRect(X, Y, size, size); }
    x.fillStyle = dark;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(Math.floor(X + (c + 1) * m), Math.floor(Y + (r + 1) * m), Math.ceil(m), Math.ceil(m));
  }
  function circleText(x, t, cx, cy, r, font, color, start) {
    x.save(); x.font = font; x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle";
    var total = 0, ws = []; for (var i = 0; i < t.length; i++) { var w = x.measureText(t[i]).width; ws.push(w); total += w; }
    var a = (start == null ? -Math.PI / 2 : start) - total / r / 2;
    for (i = 0; i < t.length; i++) { a += ws[i] / r / 2; x.save(); x.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); x.rotate(a + Math.PI / 2); x.fillText(t[i], 0, 0); x.restore(); a += ws[i] / r / 2; }
    x.restore();
  }
  /* foil seal with serrated edge, ring text and the logo */
  function seal(x, cx, cy, R, logo, ring, ribbon, center) {
    x.save();
    if (ribbon) {
      [[-1, ribbon[0]], [1, ribbon[1]]].forEach(function (p) {
        x.save(); x.translate(cx, cy); x.rotate(p[0] * 0.32); x.fillStyle = p[1];
        x.beginPath(); x.moveTo(-R * .28, R * .5); x.lineTo(R * .28, R * .5); x.lineTo(R * .28, R * 1.3); x.lineTo(0, R * 1.12); x.lineTo(-R * .28, R * 1.3); x.closePath(); x.fill();
        x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(-R * .28, R * .5, R * .07, R * .8); x.restore();
      });
    }
    var n = 48; x.beginPath();
    for (var i = 0; i <= n * 2; i++) { var a = i / (n * 2) * Math.PI * 2, rad = i % 2 ? R : R * .93; x.lineTo(cx + rad * Math.cos(a), cy + rad * Math.sin(a)); }
    x.closePath(); x.fillStyle = gold(x, cx - R, cy - R, cx + R, cy + R); x.shadowColor = "rgba(0,0,0,.28)"; x.shadowBlur = 18; x.shadowOffsetY = 6; x.fill(); x.shadowColor = "transparent";
    x.beginPath(); x.arc(cx, cy, R * .84, 0, Math.PI * 2); x.strokeStyle = "rgba(90,60,10,.55)"; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.arc(cx, cy, R * .62, 0, Math.PI * 2); x.stroke();
    if (ring) { circleText(x, ring, cx, cy, R * .73, "700 " + Math.round(R * .12) + "px Cinzel", "#5a3d0c"); }
    if (logo && logo.naturalWidth) { var s = R * 1.1; x.save(); x.beginPath(); x.arc(cx, cy, R * .58, 0, Math.PI * 2); x.clip(); x.drawImage(logo, cx - s / 2, cy - s / 2, s, s); x.restore(); }
    else if (center) txt(x, center, cx, cy + R * .1, "700 " + Math.round(R * .3) + "px Cinzel", "#5a3d0c");
    x.restore();
  }
  function guilloche(x, X, Y, w, h, color, lines, amp, freq) {
    x.save(); x.strokeStyle = color; x.lineWidth = 1.2;
    for (var k = 0; k < lines; k++) {
      x.beginPath(); var ph = k / lines * Math.PI * 2;
      for (var t = 0; t <= w; t += 3) { var yy = Y + h / 2 + Math.sin(t / w * Math.PI * 2 * freq + ph) * amp + Math.sin(t / w * Math.PI * 2 * freq * 3.1 - ph) * amp * .35; t ? x.lineTo(X + t, yy) : x.moveTo(X + t, yy); }
      x.stroke();
    }
    x.restore();
  }
  function frameGuilloche(x, m, band, color) {
    /* four bands of wave lines around the page */
    x.save();
    x.save(); x.beginPath(); x.rect(m, m, W - 2 * m, band); x.clip(); guilloche(x, m, m, W - 2 * m, band, color, 14, band * .32, 26); x.restore();
    x.save(); x.beginPath(); x.rect(m, H - m - band, W - 2 * m, band); x.clip(); guilloche(x, m, H - m - band, W - 2 * m, band, color, 14, band * .32, 26); x.restore();
    [m, W - m - band].forEach(function (X) { x.save(); x.beginPath(); x.rect(X, m + band, band, H - 2 * m - 2 * band); x.clip(); x.translate(X + band, m + band); x.rotate(Math.PI / 2); guilloche(x, 0, 0, H - 2 * m - 2 * band, band, color, 14, band * .32, 18); x.restore(); });
    x.restore();
  }
  function corner(x, X, Y, s, sx, sy, color) {
    x.save(); x.translate(X, Y); x.scale(sx, sy); x.strokeStyle = color; x.lineWidth = 3;
    x.beginPath(); x.moveTo(0, s); x.lineTo(0, 0); x.lineTo(s, 0); x.stroke();
    x.lineWidth = 1.5; x.beginPath(); x.moveTo(14, s * .75); x.lineTo(14, 14); x.lineTo(s * .75, 14); x.stroke();
    x.beginPath(); x.arc(30, 30, 7, 0, Math.PI * 2); x.fillStyle = color; x.fill();
    x.restore();
  }
  function sigBlock(x, X, Y, align, ink, line, sub, w) {
    w = w || 440; var x0 = align === "left" ? X : align === "right" ? X - w : X - w / 2;
    txt(x, "Qazi Abdul Basit", align === "left" ? X + 10 : align === "right" ? X - 10 : X, Y - 22, "64px 'Great Vibes'", ink, align);
    x.save(); x.strokeStyle = line; x.lineWidth = 2; x.beginPath(); x.moveTo(x0, Y); x.lineTo(x0 + w, Y); x.stroke(); x.restore();
    txt(x, "Dr. Qazi Abdul Basit", align === "left" ? X : align === "right" ? X : X, Y + 42, "700 27px Montserrat", sub[0], align);
    txt(x, "Founder & Lead Instructor, Qazi Forex Tips", align === "left" ? X : align === "right" ? X : X, Y + 78, "500 22px Montserrat", sub[1], align);
  }
  function fmtDate(d) { var t = new Date(d + "T00:00:00"); return isNaN(t) ? d : t.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); }

  /* ---------- 1. Heritage: classic diploma ---------- */
  function heritage(x, D, A) {
    var g = x.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1300); g.addColorStop(0, "#fffdf6"); g.addColorStop(1, "#f1e8d2"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#14254a"; x.fillRect(38, 38, W - 76, H - 76); x.fillStyle = "#fffaf0"; x.fillRect(46, 46, W - 92, H - 92);
    frameGuilloche(x, 58, 58, "rgba(20,37,74,.55)");
    x.strokeStyle = "#b8902f"; x.lineWidth = 4; x.strokeRect(124, 124, W - 248, H - 248); x.lineWidth = 1.5; x.strokeRect(136, 136, W - 272, H - 272);
    x.fillStyle = "#fffbf2"; x.fillRect(138, 138, W - 276, H - 276);
    [[150, 150, 1, 1], [W - 150, 150, -1, 1], [150, H - 150, 1, -1], [W - 150, H - 150, -1, -1]].forEach(function (c) { corner(x, c[0], c[1], 90, c[2], c[3], "#b8902f"); });
    x.save(); x.globalAlpha = .035; x.filter = "grayscale(1)"; if (A.logo.naturalWidth) x.drawImage(A.logo, W / 2 - 330, H / 2 - 300, 660, 660); x.restore();
    if (A.logo.naturalWidth) x.drawImage(A.logo, W / 2 - 75, 168, 150, 150);
    txt(x, "QAZI FOREX TIPS", W / 2, 372, "700 34px Cinzel", "#14254a", "center", 10);
    txt(x, D.title.toUpperCase(), W / 2, 470, "700 84px Cinzel", "#7a1426", "center", 4);
    txt(x, "This is proudly presented to", W / 2, 548, "italic 500 38px 'Cormorant Garamond'", "#4b4b4b");
    fit(x, D.name, "{s}px 'Great Vibes'", 150, 1300); x.fillStyle = "#14254a"; x.textAlign = "center"; x.fillText(D.name, W / 2, 698);
    x.strokeStyle = "#b8902f"; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - 560, 730); x.lineTo(W / 2 + 560, 730); x.stroke();
    var n = wrap(x, D.text, W / 2, 790, 1300, 46, "500 36px 'Cormorant Garamond'", "#333"), py = 790 + n * 46 + 44;
    txt(x, D.program, W / 2, py, "700 50px 'Cormorant Garamond'", "#7a1426");
    txt(x, D.detail, W / 2, py + 50, "600 28px 'Cormorant Garamond'", "#555");
    seal(x, W / 2, 1090, 112, A.logo, "★ QAZI FOREX TIPS ★ EST. 2013 ★ CERTIFIED", ["#7a1426", "#14254a"]);
    sigBlock(x, 520, 1140, "center", "#14254a", "#14254a", ["#14254a", "#555"]);
    txt(x, "DATE OF ISSUE", 1370, 1090, "700 22px Montserrat", "#7a1426", "center", 3);
    txt(x, fmtDate(D.date), 1370, 1140, "600 40px 'Cormorant Garamond'", "#14254a");
    x.save(); sp(x, 1); fit(x, "ID: " + D.id, "600 {s}px Montserrat", 24, 430); x.fillStyle = "#333"; x.textAlign = "center"; x.fillText("ID: " + D.id, 1370, 1192); x.restore();
    qr(x, D.url, 1610, 1040, 150, "#14254a", "#fffbf2");
    txt(x, "Scan to verify", 1685, 1212, "600 18px Montserrat", "#555");
    txt(x, D.note, W / 2, 1268, "italic 500 24px 'Cormorant Garamond'", "#777");
  }


  /* ---------- 2. Journey: market-structure path (HH/HL) with stage labels. Gold Chart Challenge (chosen 15 Dec 2026). ---------- */
  function grid(x, X, Y, w, h, step, col) { x.save(); x.strokeStyle = col; x.lineWidth = 1; for (var i = X; i <= X + w; i += step) { x.beginPath(); x.moveTo(i, Y); x.lineTo(i, Y + h); x.stroke(); } for (i = Y; i <= Y + h; i += step) { x.beginPath(); x.moveTo(X, i); x.lineTo(X + w, i); x.stroke(); } x.restore(); }
  function journey(x, D, A) {
    var J = D.journey || {}, ST = J.stages || ["BASIC", "ADVANCE", "STRATEGIES", "GRADUATE"];
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#fffdf7"); g.addColorStop(1, "#f3ead6"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#14254a"; x.lineWidth = 8; x.strokeRect(40, 40, W - 80, H - 80); x.strokeStyle = "#b8902f"; x.lineWidth = 2; x.strokeRect(58, 58, W - 116, H - 116);
    grid(x, 58, 58, W - 116, H - 116, 70, "rgba(20,37,74,.04)");
    var P = [[130, 600], [330, 470], [470, 540], [720, 380], [860, 460], [1130, 300], [1270, 380], [1560, 200]];
    x.save(); x.strokeStyle = gold(x, 130, 600, 1560, 200); x.lineWidth = 9; x.lineJoin = "round"; x.beginPath(); P.forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.stroke(); x.restore();
    var stage = { 1: ST[0], 3: ST[1], 5: ST[2], 7: ST[3] };
    P.forEach(function (p, i) {
      x.beginPath(); x.arc(p[0], p[1], i % 2 ? 16 : 11, 0, Math.PI * 2); x.fillStyle = i % 2 ? "#7a1426" : "#14254a"; x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.stroke();
      if (i) txt(x, i % 2 ? "HH" : "HL", p[0], i % 2 ? p[1] - 30 : p[1] + 48, "700 22px Montserrat", i % 2 ? "#7a1426" : "#14254a");
      if (stage[i]) { x.font = "700 22px Montserrat"; var tw = Math.max(190, x.measureText(stage[i]).width + stage[i].length * 3 + 44); x.fillStyle = i === 7 ? "#7a1426" : "#14254a"; x.fillRect(p[0] - tw / 2, p[1] - 108, tw, 44); txt(x, stage[i], p[0], p[1] - 77, "700 22px Montserrat", i === 7 ? "#f3dc8a" : "#fff", "center", 3); }
    });
    txt(x, J.start || "START", 130, 650, "700 22px Montserrat", "#14254a");
    txt(x, "BOS", 1440, 250, "700 24px Montserrat", "#1f8a4c"); x.save(); x.setLineDash([8, 6]); x.strokeStyle = "#1f8a4c"; x.lineWidth = 2; x.beginPath(); x.moveTo(1130, 300); x.lineTo(1650, 300); x.stroke(); x.restore();
    if (A.logo.naturalWidth) x.drawImage(A.logo, 110, 100, 120, 120);
    txt(x, J.brand || "QAZI FOREX TIPS", 250, 150, "700 34px Montserrat", "#14254a", "left", 8);
    txt(x, J.tagline || "Your trading journey: higher highs, higher lows", 252, 195, "italic 500 30px 'Cormorant Garamond'", "#7a1426", "left");
    seal(x, W - 230, 250, 110, A.logo, J.ring || "★ QAZI FOREX TIPS ★ EST. 2013 ★ CERTIFIED", ["#7a1426", "#14254a"]);
    txt(x, D.title.toUpperCase(), W / 2, 760, "700 70px Cinzel", "#7a1426", "center", 4);
    fit(x, D.name, "{s}px 'Great Vibes'", 130, 1300); x.fillStyle = "#14254a"; x.textAlign = "center"; x.fillText(D.name, W / 2, 890);
    x.fillStyle = "#b8902f"; x.fillRect(W / 2 - 480, 915, 960, 3);
    var n = wrap(x, D.text + " " + D.program + ".", W / 2, 970, 1400, 42, "500 32px 'Cormorant Garamond'", "#333");
    if (D.detail && n < 3) txt(x, D.detail, W / 2, 970 + n * 42 + 12, "600 25px 'Cormorant Garamond'", "#7a1426");
    sigBlock(x, 470, 1190, "center", "#14254a", "#14254a", ["#14254a", "#555"]);
    txt(x, "DATE OF ISSUE", 1110, 1130, "700 21px Montserrat", "#7a1426", "center", 3);
    txt(x, fmtDate(D.date), 1110, 1175, "600 38px 'Cormorant Garamond'", "#14254a");
    x.save(); sp(x, 1); fit(x, "ID: " + D.id, "600 {s}px Montserrat", 23, 420); x.fillStyle = "#333"; x.textAlign = "center"; x.fillText("ID: " + D.id, 1110, 1216); x.restore();
    qr(x, D.url, 1560, 1090, 140, "#14254a", "#fffdf7"); txt(x, "Scan to verify", 1630, 1255, "600 17px Montserrat", "#555");
    txt(x, D.note, W / 2, 1310, "italic 500 22px 'Cormorant Garamond'", "#777");
  }


  /* ---------- 3. Zone Map: navy + gold, supply/demand zones and candles behind (S&D course, chosen 28 Dec 2026). Drawn in 1400 x 990 units, scaled. ---------- */
  function zonemap(x, D, A) {
    var k = W / 1400; x.save(); x.scale(k, k);
    var NV = "#0B1630", GD = "#D9B25A", GL = "#F1D48A", DG = "#1F9D6B", RD = "#E0465A";
    x.fillStyle = NV; x.fillRect(0, 0, 1400, 990);
    function band(y, h, c, a, la) { x.save(); x.globalAlpha = a; x.fillStyle = c; x.fillRect(0, y, 1400, h); x.restore(); x.save(); x.globalAlpha = la; x.strokeStyle = c; x.lineWidth = 1; x.setLineDash([6, 8]); [y, y + h].forEach(function (yy) { x.beginPath(); x.moveTo(0, yy + .5); x.lineTo(1400, yy + .5); x.stroke(); }); x.restore(); }
    band(560, 120, DG, .10, .35); band(150, 90, RD, .08, .30);
    var C = [[60,560,700,590,80,DG],[110,500,620,520,80,DG],[160,430,540,450,70,DG],[210,360,470,380,70,DG],[260,300,400,320,60,RD],
             [1140,180,300,200,80,RD],[1190,260,380,280,80,RD],[1240,340,470,360,90,RD],[1290,430,560,450,90,RD],[1340,540,660,570,70,DG]];
    x.save(); x.globalAlpha = .16; C.forEach(function (c) { x.strokeStyle = c[5]; x.fillStyle = c[5]; x.lineWidth = 2; x.beginPath(); x.moveTo(c[0], c[1]); x.lineTo(c[0], c[2]); x.stroke(); x.fillRect(c[0] - 10, c[3], 20, c[4]); }); x.restore();
    function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
    x.strokeStyle = "rgba(217,178,90,.55)"; x.lineWidth = 1.5; rr(28, 28, 1344, 934, 6); x.stroke();
    x.strokeStyle = "rgba(217,178,90,.22)"; x.lineWidth = 1; rr(40, 40, 1320, 910, 4); x.stroke();
    /* header: logo + brand */
    x.font = "600 17px Inter"; sp(x, 5.4); var bw = x.measureText("QAZI FOREX TIPS").width; sp(x, 0);
    var hx = 700 - (64 + 14 + bw) / 2;
    if (A.logo.naturalWidth) { x.save(); x.beginPath(); x.arc(hx + 32, 110, 32, 0, Math.PI * 2); x.clip(); x.drawImage(A.logo, hx, 78, 64, 64); x.restore(); }
    txt(x, "QAZI FOREX TIPS", hx + 78, 116, "600 17px Inter", GD, "left", 5.4);
    txt(x, "CERTIFICATE OF COMPLETION", 700, 190, "500 14px Inter", "#9FB0CC", "center", 5.6);
    x.save(); fit(x, D.program || "Supply & Demand Trading", "700 {s}px 'Playfair Display'", 62, 1150); x.fillStyle = "#FFFFFF"; x.textAlign = "center"; x.fillText(D.program || "Supply & Demand Trading", 700, 262); x.restore();
    txt(x, "This certifies that", 700, 318, "400 17px Inter", "#B8C4D9");
    x.save(); fit(x, D.name, "{s}px 'Great Vibes'", 96, 1100); x.fillStyle = GL; x.textAlign = "center"; x.fillText(D.name, 700, 412); x.restore();
    var lg = x.createLinearGradient(440, 0, 960, 0); lg.addColorStop(0, "rgba(217,178,90,0)"); lg.addColorStop(.5, GD); lg.addColorStop(1, "rgba(217,178,90,0)"); x.fillStyle = lg; x.fillRect(440, 438, 520, 1);
    /* body text with the score in gold */
    var pre = D.text || "has completed all 59 lessons and 13 phases of practice on real Gold (XAUUSD) charts, and passed the final examination with a score of";
    var words = (pre + " " + D.score + "%.").split(" "), lines = [], line = ""; x.font = "400 18px Inter";
    words.forEach(function (w) { var t = line ? line + " " + w : w; if (x.measureText(t).width > 820 && line) { lines.push(line); line = w; } else line = t; }); if (line) lines.push(line);
    lines.forEach(function (l, i) {
      var y = 488 + i * 29, sc = D.score + "%.", j = l.lastIndexOf(sc);
      if (j < 0 || i < lines.length - 1) { txt(x, l, 700, y, "400 18px Inter", "#C9D3E4"); return; }
      var a = l.slice(0, j); x.font = "400 18px Inter"; var aw = x.measureText(a).width; x.font = "700 18px Inter"; var bw2 = x.measureText(D.score + "%").width; x.font = "400 18px Inter"; var cw = x.measureText(".").width;
      var X0 = 700 - (aw + bw2 + cw) / 2; txt(x, a, X0, y, "400 18px Inter", "#C9D3E4", "left"); txt(x, D.score + "%", X0 + aw, y, "700 18px Inter", GL, "left"); txt(x, ".", X0 + aw + bw2, y, "400 18px Inter", "#C9D3E4", "left");
    });
    /* signature, left */
    txt(x, "Qazi Abdul Basit", 110, 828, "40px 'Great Vibes'", "#E9EEF7", "left");
    x.fillStyle = "rgba(217,178,90,.6)"; x.fillRect(110, 842, 330, 1);
    txt(x, "Dr. Qazi Abdul Basit", 110, 872, "600 15px Inter", "#E9EEF7", "left");
    txt(x, "Ph.D in Business Administration · Founder & Lead Instructor", 110, 892, "400 13px Inter", "#9FB0CC", "left");
    /* verified seal, centre */
    var sg = x.createRadialGradient(700, 820, 0, 700, 820, 58); sg.addColorStop(0, "#1A2950"); sg.addColorStop(1, NV);
    x.beginPath(); x.arc(700, 820, 58, 0, Math.PI * 2); x.fillStyle = sg; x.fill(); x.strokeStyle = GD; x.lineWidth = 2; x.stroke();
    txt(x, "VERIFIED", 700, 795, "700 11px Inter", GD, "center", 2); txt(x, "S&D", 700, 831, "700 30px Inter", GD); txt(x, "GRADUATE", 700, 852, "700 11px Inter", GD, "center", 2);
    /* date, id and QR, right */
    qr(x, D.url, 1196, 798, 104, "#0B1630", "#FFFFFF");
    txt(x, "DATE OF ISSUE", 1176, 818, "400 12px Inter", "#9FB0CC", "right", 2.4);
    txt(x, fmtDate(D.date), 1176, 846, "600 17px Inter", "#E9EEF7", "right");
    x.save(); fit(x, D.id, "500 {s}px 'JetBrains Mono'", 11, 260); x.fillStyle = "#9FB0CC"; x.textAlign = "right"; x.fillText(D.id, 1176, 878); x.restore();
    if (D.note) txt(x, D.note, 700, 936, "400 11px Inter", "rgba(159,176,204,.7)");
    x.restore();
  }

  var FONTS = [["Cinzel", "cinzel-latin-700-normal", "700", "normal"], ["Cormorant Garamond", "cormorant-garamond-latin-500-normal", "500", "normal"],
    ["Cormorant Garamond", "cormorant-garamond-latin-500-italic", "500", "italic"], ["Cormorant Garamond", "cormorant-garamond-latin-600-normal", "600", "normal"],
    ["Cormorant Garamond", "cormorant-garamond-latin-700-normal", "700", "normal"], ["Great Vibes", "great-vibes-latin-400-normal", "400", "normal"],
    ["Montserrat", "montserrat-latin-500-normal", "500", "normal"], ["Montserrat", "montserrat-latin-600-normal", "600", "normal"], ["Montserrat", "montserrat-latin-700-normal", "700", "normal"],
    ["Playfair Display", "playfair-display-latin-700-normal", "700", "normal"], ["Inter", "inter-latin-400-normal", "400", "normal"], ["Inter", "inter-latin-500-normal", "500", "normal"],
    ["Inter", "inter-latin-600-normal", "600", "normal"], ["Inter", "inter-latin-700-normal", "700", "normal"], ["JetBrains Mono", "jetbrains-mono-latin-500-normal", "500", "normal"]];
  var READY = null;
  function ready() {
    if (READY) return READY;
    var fs = FONTS.map(function (f) { try { var ff = new FontFace(f[0], "url(/fonts/" + f[1] + ".woff2)", { weight: f[2], style: f[3] }); document.fonts.add(ff); return ff.load().catch(function () {}); } catch (e) { return Promise.resolve(); } });
    var logo = new Image(); logo.src = "/logo.png";
    var lp = new Promise(function (res) { logo.onload = res; logo.onerror = res; });
    READY = Promise.all(fs.concat([lp])).then(function () { return { logo: logo }; });
    return READY;
  }
  /* D: {title, name, text, program, detail, date (YYYY-MM-DD), id, url, note} */
  function render(canvas, D, sample) {
    return ready().then(function (A) {
      canvas.width = W; canvas.height = H; canvas.setAttribute("dir", "ltr"); var x = canvas.getContext("2d"); try { x.direction = "ltr"; } catch (e) {} x.clearRect(0, 0, W, H); (D.design === "zonemap" ? zonemap : D.design === "journey" ? journey : heritage)(x, D, A);
      if (sample) { x.save(); x.translate(W / 2, H / 2); x.rotate(-0.35); x.fillStyle = "rgba(229,83,95,.25)"; x.font = "700 220px Cinzel, serif"; x.textAlign = "center"; x.fillText("SAMPLE", 0, 60); x.restore(); }
      return canvas;
    });
  }
  return { render: render, ready: ready, W: W, H: H };
})();
