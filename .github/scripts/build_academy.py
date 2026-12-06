#!/usr/bin/env python3
"""Build academy.html (public, indexable) and academy-dashboard.html (login, noindex) from the site template."""
import json, re

SRC = "verify-certificate.html"
s = open(SRC, encoding="utf-8").read()
head_end = s.index("</head>")
head = s[:head_end]
hdr = s[s.index("<header class=\"top\">"):s.index("</header>") + 9]
hdr = hdr.replace('<a href="academy.html" class="nav-m">Student Portal</a>', '<a href="academy.html" class="nav-m" aria-current="page" style="color:#ffd76a">Student Portal</a>')
hdr = hdr.replace('<a class="btn gold sm wa-top" href="academy.html">Student Portal</a>', '<a class="btn gold sm wa-top" href="academy.html" aria-current="page">Student Portal</a>')
assert 'aria-current="page">Student Portal' in hdr
foot = s[s.index("<footer>"):s.index('<script src="content.js')]

SBJS = '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"></script>\n<script src="academy-core.js?v=4"></script>\n'

FOOTJS = """<script src="content.js?v=20261201"></script>
<script>
(function(){
  var S = window.SITE || {}, B = S.brand || {};
  var $ = function(id){ return document.getElementById(id); };
  var wa = "https://wa.me/" + String(B.whatsapp || "").replace(/\\D/g, "");
  ["waTop","waFloat","waCta"].forEach(function(id){ var e = $(id); if (e) e.href = wa; });
  var nav = $("nav"), menu = $("menu");
  if (menu) menu.addEventListener("click", function(){ var o = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", o); });
  if ($("fname")) $("fname").textContent = "\\u00a9 " + new Date().getFullYear() + " " + (B.name || "Qazi Forex Tips") + " \\u00b7 WhatsApp " + (B.whatsapp || "") + (B.email ? " \\u00b7 " + B.email : "");
  if ($("disc") && S.disclaimer) $("disc").textContent = S.disclaimer;
  var btn = $("themeBtn"), root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
  function sync(){ var light = root.getAttribute("data-theme") === "light"; btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode"); if (meta) meta.setAttribute("content", light ? "#7a1426" : "#0d1220"); }
  if (btn) { btn.addEventListener("click", function(){ var n = root.getAttribute("data-theme") === "light" ? "dark" : "light"; root.setAttribute("data-theme", n); try { localStorage.setItem("qft-theme", n); } catch (e) {} sync(); window.dispatchEvent(new Event("resize")); }); sync(); }
})();
</script>
<!--WAM--><script src="wa-menu.js" defer></script><!--/WAM-->
</body>
</html>
"""

CSS = """<style>
.ac{padding:40px 0 70px}
.ac .wrap{max-width:1100px}
.ac .crumb{font-size:14px;color:var(--muted);margin-bottom:14px}.ac .crumb a{color:inherit}
.ac h1{font:800 clamp(32px,5vw,52px)/1.05 var(--f-display);margin:0 0 12px;text-transform:none}
.ac h2{font:800 clamp(24px,3vw,32px)/1.1 var(--f-display);text-transform:none;margin:0 0 10px}
.ac .ur{font-family:var(--f-ur);direction:rtl;font-size:19px;line-height:2.1;margin:0 0 8px;color:var(--muted)}
.ac .lead{font-size:18px;color:var(--muted);margin:0 0 22px;max-width:760px}
.ac-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:22px;align-items:start}
@media(max-width:860px){.ac-grid{grid-template-columns:1fr}.ac-grid>div:last-child{order:-1}}
.ac-card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:22px;margin:0 0 18px;box-shadow:0 10px 30px rgba(122,20,38,.06)}
.ac-card>p{margin:0 0 10px}
.ac-muted{color:var(--muted);font-size:15px}
.ac label{display:block;font-weight:600;font-size:14px;margin:12px 0 5px}
.ac input[type=text],.ac input[type=email],.ac input[type=password],.ac input[type=number]{width:100%;padding:12px 14px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-size:16px}
.ac input:focus{outline:2px solid var(--gold);outline-offset:1px}
.ac .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}@media(max-width:560px){.ac .g2{grid-template-columns:1fr}}
.ac .btn{border:0;cursor:pointer}.ac .btn.full{width:100%;margin-top:16px}
.ac-tabs{display:flex;gap:6px;margin:0 0 6px;flex-wrap:wrap}
.ac-tabs button{font:600 15px var(--f-body);padding:9px 14px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}
.ac-tabs button[aria-selected=true]{background:var(--gold);border-color:var(--gold);color:var(--gold-ink)}
.ac-msg{margin:12px 0 0;padding:10px 12px;border-radius:10px;font-size:15px}
.ac-msg.ok{background:rgba(34,165,107,.12);border:1px solid rgba(34,165,107,.45)}
.ac-msg.no{background:rgba(229,83,95,.10);border:1px solid rgba(229,83,95,.45)}
.ac .link{background:none;border:0;padding:0;color:var(--gold-t,var(--gold));font:inherit;font-size:14px;cursor:pointer;text-decoration:underline;margin-top:10px}
.ac-board{list-style:none;margin:6px 0 0;padding:0}
.ac-board li{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--line)}
.ac-board li.podium{font-size:17px}
.ac-board .rk{font:700 20px var(--f-mono);text-align:center}
.ac-board .nm small,.ac-board .pt small{display:block;color:var(--muted);font-size:13px}
.ac-board .pt{text-align:right}.ac-board .pt b{font:700 18px var(--f-mono)}
.ac-board .pam{font:700 11px var(--f-mono);font-style:normal;background:var(--wine);color:#fff;border-radius:6px;padding:2px 6px;vertical-align:2px}
.ac-steps{counter-reset:s;list-style:none;padding:0;margin:0}
.ac-steps li{counter-increment:s;position:relative;padding:0 0 12px 44px}
.ac-steps li:before{content:counter(s);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:var(--gold);color:var(--gold-ink);font:700 15px/30px var(--f-mono);text-align:center}
.ac-feat{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:10px 0 0}
.ac-feat div{border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--bg)}
.ac-feat b{display:block;margin-bottom:4px}
.ac .faq details{border-top:1px solid var(--line);padding:12px 0}.ac .faq summary{cursor:pointer;font-weight:600}.ac .faq p{margin:8px 0 0;color:var(--muted)}
.ac-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0 0}
@media(max-width:560px){.ac-stats{grid-template-columns:repeat(2,1fr)}}
.ac-stats div{border:1px solid var(--line);border-radius:12px;padding:12px;text-align:center;background:var(--bg)}
.ac-stats b{display:block;font:700 24px var(--f-mono)}.ac-stats span{font-size:13px;color:var(--muted)}
.ac-chart{position:relative;width:100%;height:380px;border:1px solid var(--line);border-radius:12px;background:var(--bg);overflow:hidden}
@media(max-width:560px){.ac-chart{height:300px}}
.ac-chart canvas{width:100%;height:100%;display:block}
.ac-side{display:flex;gap:10px;margin:14px 0 0}
.ac-side button{flex:1;font:800 18px var(--f-body);padding:14px;border-radius:10px;border:2px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}
.ac-side button.buy[aria-pressed=true]{background:#1f9d55;border-color:#1f9d55;color:#fff}
.ac-side button.sell[aria-pressed=true]{background:#d64545;border-color:#d64545;color:#fff}
.ac-rr{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:10px 0 0;font-size:15px;color:var(--muted)}
.ac-rr b{color:var(--ink);font-family:var(--f-mono)}
.ac-res{border-radius:14px;padding:16px 18px;margin:14px 0 0;border:1px solid var(--line)}
.ac-res.tp{background:rgba(34,165,107,.12);border-color:rgba(34,165,107,.5)}
.ac-res.sl{background:rgba(229,83,95,.10);border-color:rgba(229,83,95,.45)}
.ac-res h3{margin:0 0 6px;font-size:22px;text-transform:none}
.ac-hist{width:100%;border-collapse:collapse;font-size:15px}
.ac-hist th,.ac-hist td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line)}
.ac-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.ac-google{background:#fff;color:#1f1f1f;border:1px solid #dadce0!important;margin:10px 0 4px}.ac-google:hover{background:#f7f8f8}
.ac-or{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:13px;margin:14px 0 2px}.ac-or:before,.ac-or:after{content:"";flex:1;border-top:1px solid var(--line)}
.ac .chk{display:flex;gap:8px;align-items:center;font-weight:500}
</style>
"""

def page_head(title, desc, url, robots, ld):
    h = head
    h = re.sub(r"<title>.*?</title>", "<title>" + title + "</title>", h, flags=re.S)
    for k, v in (("description", desc),):
        h = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + v + '">', h)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="' + url + '">', h)
    h = re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="' + robots + '">', h)
    h = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + title, h)
    h = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + desc, h)
    h = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, h)
    h = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", h, count=1, flags=re.S)
    return h + CSS + '<style>@media (min-width:901px){.nav a.nav-m{display:none}}</style>\n' + SBJS + "</head>\n<body>\n\n" + hdr + "\n"

# ---------------- academy.html ----------------
URL1 = "https://qaziforextips.com/academy.html"
T1 = "Free Forex Practice: Daily Gold Chart Challenge | QFT Academy"
D1 = "Join QFT Academy free: answer one real Gold (XAUUSD) chart a day with Stop Loss and Take Profit, earn points, and get on the leaderboard. Urdu & Hindi."
FAQ1 = [
    ("Is QFT Academy free?", "Yes. Signing up and the daily Gold chart challenge are free. You only need an email address."),
    ("How does the daily chart challenge work?", "Every day one real Gold (XAUUSD) H1 chart is shown with the date hidden. You choose Buy or Sell and set your Stop Loss and Take Profit. Then the next 48 candles open and the portal shows whether your Take Profit or Stop Loss was hit first."),
    ("How are points counted?", "If Take Profit is hit first you get points equal to your risk to reward (1:2 gives +2). If Stop Loss is hit first you lose 1 point. If neither is hit in 48 candles you get 0. Good risk management wins, not luck."),
    ("Is this real trading or signals?", "No. It is practice on past charts for learning only. No money is used, no signals are given, and points are not profit."),
    ("Who appears on the leaderboard?", "Students who choose to be shown, with the display name and city they pick. You can hide yourself any time from your profile."),
    ("QFT Academy kya hai?", "Yeh Qazi Forex Tips ka muft practice portal hai. Roz Gold ka ek chart, Buy ya Sell, Stop Loss aur Take Profit lagayein, points kamaayein aur ranking mein aayein.")]
LD1 = [
    {"@context": "https://schema.org", "@type": "WebPage", "@id": URL1 + "#page", "url": URL1, "name": T1, "description": D1,
     "inLanguage": "en", "isPartOf": {"@id": "https://qaziforextips.com/#website"},
     "publisher": {"@type": "Organization", "@id": "https://qaziforextips.com/#org", "name": "Qazi Forex Tips", "url": "https://qaziforextips.com/"},
     "author": {"@type": "Person", "name": "Dr. Qazi Abdul Basit"}, "dateModified": "2026-12-06"},
    {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://qaziforextips.com/"},
        {"@type": "ListItem", "position": 2, "name": "QFT Academy", "item": URL1}]},
    {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ1]}]

MAIN1 = """<main id="top">
<section class="ac"><div class="wrap">
  <div class="crumb"><a href="index.html">Home</a> › QFT Academy</div>
  <h1>QFT Academy: Free Daily Gold Chart Challenge</h1>
  <p class="ur" lang="ur">روز سونے (XAUUSD) کا ایک اصلی چارٹ، بائے یا سیل، سٹاپ لاس اور ٹیک پرافٹ لگائیں، پوائنٹس کمائیں اور رینکنگ میں آئیں۔ بالکل فری۔</p>
  <p class="lead">One real Gold chart a day. Pick Buy or Sell, set your Stop Loss and Take Profit, then watch what the market really did next. Points reward good risk management, and the best students reach the leaderboard.</p>

  <div class="ac-grid">
    <div>
      <div class="ac-card">
        <div class="ac-head"><h2>Top students this month</h2><span class="ac-muted">Updated live</span></div>
        <div id="boardMonth"></div>
      </div>
      <div class="ac-card">
        <h2>Today's best</h2>
        <div id="boardToday"></div>
      </div>
      <div class="ac-card">
        <h2>How it works</h2>
        <ol class="ac-steps">
          <li><b>Sign up free</b> with your email. Choose the name and city shown on the board.</li>
          <li><b>Read today's chart.</b> 80 candles of Gold H1, the date is hidden so nobody can look it up.</li>
          <li><b>Take your trade:</b> Buy or Sell, Stop Loss and Take Profit (risk to reward 1:1 to 1:5).</li>
          <li><b>See the result.</b> The next 48 candles open: Take Profit first earns your reward (1:2 = +2 points), Stop Loss first costs 1 point.</li>
        </ol>
        <p class="ac-muted">Practice only: past charts, no money, no signals. Points are not profit.</p>
      </div>
    </div>
    <div>
      <div class="ac-card" id="authCard">
        <div class="ac-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="true" data-t="up">Sign up free</button>
          <button type="button" role="tab" aria-selected="false" data-t="in">Log in</button>
        </div>
        <button class="btn full ac-google" type="button" id="gBtn" hidden><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> Continue with Google</button>
        <p class="ac-or" id="gOr" hidden><span>or with email</span></p>
        <form id="fUp" autocomplete="on">
          <div class="g2">
            <div><label for="upName">Name on the board</label><input id="upName" type="text" maxlength="30" required placeholder="e.g. Ali Raza"></div>
            <div><label for="upCity">City</label><input id="upCity" type="text" maxlength="30" placeholder="e.g. Multan"></div>
          </div>
          <label for="upEmail">Email</label><input id="upEmail" type="email" autocomplete="email" required>
          <label for="upPass">Password (8+ characters)</label><input id="upPass" type="password" minlength="8" autocomplete="new-password" required>
          <button class="btn gold full" type="submit">Create free account</button>
          <p class="ac-muted" style="margin-top:10px">By signing up you agree to our <a href="terms.html">Terms</a> and <a href="privacy.html">Privacy Policy</a>.</p>
        </form>
        <form id="fIn" hidden autocomplete="on">
          <label for="inEmail">Email</label><input id="inEmail" type="email" autocomplete="email" required>
          <label for="inPass">Password</label><input id="inPass" type="password" autocomplete="current-password" required>
          <button class="btn gold full" type="submit">Log in</button>
          <button class="link" type="button" id="forgot">Forgot password?</button>
        </form>
        <div id="authMsg" class="ac-msg" hidden aria-live="polite"></div>
      </div>
      <div class="ac-card">
        <h2>What you get</h2>
        <div class="ac-feat">
          <div><b>Daily chart challenge</b><span class="ac-muted">A new Gold chart every day, scored automatically.</span></div>
          <div><b>Leaderboard</b><span class="ac-muted">Today, this month and all-time rankings.</span></div>
          <div><b>Your record</b><span class="ac-muted">Points, TP and SL count, and your last 30 charts.</span></div>
          <div><b>Coming next</b><span class="ac-muted">SMC and Price Action tests inside the portal.</span></div>
        </div>
      </div>
      <div class="ac-card">
        <h2>Learn first</h2>
        <p class="ac-muted">New to charts? Start with the free <a href="forex-basics-course.html">Forex Basics course</a>, the <a href="smc-course.html">SMC course</a> and the <a href="guide-risk-reward-ratio.html">risk to reward guide</a>, or practise more candles in the <a href="simulator.html">Replay Simulator</a>.</p>
      </div>
    </div>
  </div>

  <div class="ac-card faq">
    <h2>Questions</h2>
""" + "".join('    <details><summary>%s</summary><p>%s</p></details>\n' % (q, a) for q, a in FAQ1) + """  </div>
</div></section>
<script>
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var sb = QA.sb, DASH = "academy-dashboard.html";
  QA.board($("boardMonth"), "month", 3, {empty: "No scores yet this month. Sign up and take today's chart to be first!"});
  QA.board($("boardToday"), "today", 3, {empty: "Nobody has answered today's chart yet."});
  sb.auth.getSession().then(function(r){ if (r.data && r.data.session) { $("authCard").innerHTML = '<h2>Welcome back</h2><p class="ac-muted">You are logged in.</p><a class="btn gold full" href="' + DASH + '">Open today\\'s chart</a>'; } });
  var tabs = document.querySelectorAll(".ac-tabs button");
  tabs.forEach(function(b){ b.addEventListener("click", function(){
    tabs.forEach(function(x){ x.setAttribute("aria-selected", x === b); });
    $("fUp").hidden = b.dataset.t !== "up"; $("fIn").hidden = b.dataset.t !== "in"; $("authMsg").hidden = true; }); });
  function msg(t, ok){ var m = $("authMsg"); m.hidden = false; m.className = "ac-msg " + (ok ? "ok" : "no"); m.textContent = t; }
  function busy(f, on){ var b = f.querySelector("button[type=submit]"); b.disabled = on; b.style.opacity = on ? .6 : 1; }
  if (QA.google) { $("gBtn").hidden = false; $("gOr").hidden = false; }
  $("gBtn").addEventListener("click", function(){
    sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: "https://qaziforextips.com/" + DASH } })
    .then(function(r){ if (r.error) msg(QA.err(r.error)); });
  });
  $("fUp").addEventListener("submit", function(e){
    e.preventDefault(); var f = this; busy(f, true);
    sb.auth.signUp({ email: $("upEmail").value.trim(), password: $("upPass").value,
      options: { data: { display_name: $("upName").value.trim(), city: $("upCity").value.trim() }, emailRedirectTo: "https://qaziforextips.com/" + DASH } })
    .then(function(r){ busy(f, false);
      if (r.error) return msg(QA.err(r.error));
      if (r.data && r.data.session) { location.href = DASH; return; }
      msg("Almost done! We sent a confirmation link to your email. Open it to start (check Spam too). ای میل میں آیا ہوا لنک کھولیں۔", true); });
  });
  $("fIn").addEventListener("submit", function(e){
    e.preventDefault(); var f = this; busy(f, true);
    sb.auth.signInWithPassword({ email: $("inEmail").value.trim(), password: $("inPass").value })
    .then(function(r){ busy(f, false); if (r.error) return msg(QA.err(r.error)); location.href = DASH; });
  });
  $("forgot").addEventListener("click", function(){
    var em = $("inEmail").value.trim(); if (!em) { msg("Type your email above first, then press Forgot password."); return; }
    sb.auth.resetPasswordForEmail(em, { redirectTo: "https://qaziforextips.com/" + DASH + "#reset" })
    .then(function(r){ if (r.error) return msg(QA.err(r.error)); msg("If this email has an account, a reset link is on its way. Check Spam too.", true); });
  });
})();
</script>
</main>

"""

# ---------------- academy-dashboard.html ----------------
URL2 = "https://qaziforextips.com/academy-dashboard.html"
T2 = "My Dashboard | QFT Academy"
D2 = "Your QFT Academy dashboard: today's Gold chart challenge, points, history and leaderboard."
LD2 = {"@context": "https://schema.org", "@type": "WebPage", "@id": URL2 + "#page", "url": URL2, "name": T2, "description": D2}

MAIN2 = """<main id="top">
<section class="ac"><div class="wrap">
  <div class="crumb"><a href="index.html">Home</a> › <a href="academy.html">QFT Academy</a> › My dashboard</div>
  <div id="gate" class="ac-card"><p class="ac-muted">Loading your account…</p></div>
  <div id="app" hidden>
    <div class="ac-head"><h1 id="hello">Assalam o Alaikum</h1><button class="btn sm" type="button" id="logout">Log out</button></div>
    <div class="ac-stats" id="stats"></div>

    <div class="ac-grid" style="margin-top:20px">
      <div>
        <div class="ac-card">
          <div class="ac-head"><h2>Today's chart: Gold (XAUUSD) H1</h2><span class="ac-muted" id="cday"></span></div>
          <p class="ur" lang="ur">چارٹ غور سے پڑھیں، پھر بائے یا سیل چنیں اور سٹاپ لاس اور ٹیک پرافٹ لگائیں۔ ایک دن میں ایک ہی جواب۔</p>
          <div class="ac-chart"><canvas id="cv"></canvas></div>
          <div id="trade">
            <div class="ac-side"><button class="buy" type="button" aria-pressed="false" data-s="buy">▲ BUY</button><button class="sell" type="button" aria-pressed="false" data-s="sell">▼ SELL</button></div>
            <div class="g2">
              <div><label for="sl">Stop Loss distance ($)</label><input id="sl" type="number" step="0.1" min="0" inputmode="decimal"></div>
              <div><label for="tp">Take Profit distance ($)</label><input id="tp" type="number" step="0.1" min="0" inputmode="decimal"></div>
            </div>
            <div class="ac-rr"><span>Entry <b id="vEntry">-</b></span><span>SL <b id="vSl">-</b></span><span>TP <b id="vTp">-</b></span><span>Risk : Reward <b id="vRr">-</b></span></div>
            <button class="btn gold full" type="button" id="go">Submit my trade</button>
            <p class="ac-muted" style="margin-top:8px">$1 move in Gold = 10 pips on most brokers. Allowed: SL 0.1% to 3% of price, risk to reward 1:1 to 1:5.</p>
          </div>
          <div id="res"></div>
          <div id="cmsg" class="ac-msg" hidden></div>
        </div>
        <div class="ac-card">
          <h2>My last charts</h2>
          <div id="hist"></div>
        </div>
      </div>
      <div>
        <div class="ac-card">
          <div class="ac-tabs" role="tablist" id="btabs">
            <button type="button" aria-selected="false" data-p="today">Today</button>
            <button type="button" aria-selected="true" data-p="month">This month</button>
            <button type="button" aria-selected="false" data-p="all">All time</button>
          </div>
          <div id="board"></div>
        </div>
        <div class="ac-card">
          <h2>My profile</h2>
          <form id="fProf">
            <label for="pName">Name on the board</label><input id="pName" type="text" maxlength="30">
            <label for="pCity">City</label><input id="pCity" type="text" maxlength="30">
            <label class="chk"><input id="pShow" type="checkbox"> Show me on the leaderboard</label>
            <button class="btn gold full" type="submit">Save profile</button>
            <div id="pmsg" class="ac-msg" hidden></div>
          </form>
        </div>
        <div class="ac-card" id="resetCard" hidden>
          <h2>Set a new password</h2>
          <form id="fReset"><label for="np">New password (8+ characters)</label><input id="np" type="password" minlength="8" autocomplete="new-password" required>
          <button class="btn gold full" type="submit">Save new password</button><div id="rmsg" class="ac-msg" hidden></div></form>
        </div>
        <div class="ac-card"><h2>Points rules</h2>
          <p class="ac-muted">Take Profit hit first: + your risk to reward (1:2 = +2). Stop Loss hit first: −1. Neither in 48 candles: 0. If one candle touches both, Stop Loss counts first (like a real broker can). Practice on past charts only; no money and no signals.</p></div>
      </div>
    </div>
  </div>
</div></section>
<script>
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var sb = QA.sb, C = null, side = null, me = null, period = "month";
  var cv = $("cv"), ctx = cv.getContext("2d");

  function setMsg(el, t, ok){ el.hidden = false; el.className = "ac-msg " + (ok ? "ok" : "no"); el.textContent = t; }
  function css(v){ return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "#888"; }
  function atr(c, n){ var s = 0, k = 0; for (var i = Math.max(1, c.length - n); i < c.length; i++) { s += Math.max(c[i][1] - c[i][2], Math.abs(c[i][1] - c[i-1][3]), Math.abs(c[i][2] - c[i-1][3])); k++; } return k ? s / k : 1; }

  /* draw visible candles (+ revealed future up to 'shown') with entry / SL / TP lines */
  function draw(shown){
    if (!C) return;
    var dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var past = C.candles, fut = (C.future || []).slice(0, shown || 0), all = past.concat(fut);
    var total = past.length + 48, e = Number(C.entry), sl = Number($("sl").value) || 0, tp = Number($("tp").value) || 0;
    var a = C.attempt; if (a) { side = a.side; sl = Number(a.sl); tp = Number(a.tp); }
    var hi = -1e9, lo = 1e9; all.forEach(function(k){ hi = Math.max(hi, k[1]); lo = Math.min(lo, k[2]); });
    if (side && sl && tp) { var up = side === "buy"; hi = Math.max(hi, up ? e + tp : e + sl); lo = Math.min(lo, up ? e - sl : e - tp); }
    var pad = (hi - lo) * .06; hi += pad; lo -= pad;
    var R = 86, cw = (W - R - 8) / total, y = function(p){ return 8 + (hi - p) / (hi - lo) * (H - 16); };
    ctx.clearRect(0, 0, W, H);
    ctx.font = "11px ui-monospace,Consolas,monospace"; ctx.fillStyle = css("--muted"); ctx.strokeStyle = css("--line"); ctx.lineWidth = 1;
    for (var g = 0; g <= 5; g++) { var p = lo + (hi - lo) * g / 5, yy = Math.round(y(p)) + .5; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W - R, yy); ctx.stroke(); ctx.fillText(p.toFixed(1), W - R + 6, yy + 4); }
    var xs = (past.length) * cw; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(xs + .5, 0); ctx.lineTo(xs + .5, H); ctx.stroke(); ctx.setLineDash([]);
    all.forEach(function(k, i){
      var x = i * cw + cw / 2, upc = k[3] >= k[0], col = upc ? "#1f9d55" : "#d64545";
      if (i >= past.length) col = upc ? "#2fbf71" : "#ef6262";
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y(k[1])); ctx.lineTo(x, y(k[2])); ctx.stroke();
      var t = y(Math.max(k[0], k[3])), b = y(Math.min(k[0], k[3])); ctx.fillRect(x - cw * .35, t, cw * .7, Math.max(1, b - t));
    });
    function line(p, col, label){ var yy = Math.round(y(p)) + .5; ctx.strokeStyle = col; ctx.setLineDash(label === "Entry" ? [] : [6, 4]); ctx.beginPath(); ctx.moveTo(xs - cw * 6, yy); ctx.lineTo(W - R, yy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.fillRect(W - R, yy - 9, R, 18); ctx.fillStyle = "#fff"; ctx.fillText(label + " " + p.toFixed(1), W - R + 3, yy + 4); }
    line(e, css("--gold") || "#c4911f", "Entry");
    if (side && sl) line(side === "buy" ? e - sl : e + sl, "#d64545", "SL");
    if (side && tp) line(side === "buy" ? e + tp : e - tp, "#1f9d55", "TP");
    if (!shown) { ctx.fillStyle = css("--muted"); ctx.fillText("next 48 candles hidden →", xs + 8, 20); }
  }

  function levels(){
    if (!C) return; var e = Number(C.entry), sl = Number($("sl").value), tp = Number($("tp").value);
    $("vEntry").textContent = e.toFixed(2);
    $("vSl").textContent = side && sl ? (side === "buy" ? e - sl : e + sl).toFixed(2) : "-";
    $("vTp").textContent = side && tp ? (side === "buy" ? e + tp : e - tp).toFixed(2) : "-";
    $("vRr").textContent = sl && tp ? "1:" + (tp / sl).toFixed(1) : "-";
    draw(0);
  }

  function showResult(animate){
    var a = C.attempt; $("trade").hidden = true;
    var n = a.bars || 48, i = animate ? 0 : n;
    var box = $("res"), cls = a.outcome, head = a.outcome === "tp" ? "✅ Take Profit hit! " + QA.pts(a.points) + " points" : a.outcome === "sl" ? "❌ Stop Loss hit: −1 point" : "⏸ Neither SL nor TP hit in 48 candles: 0 points";
    var body = (a.side === "buy" ? "You bought" : "You sold") + " at " + Number(C.entry).toFixed(2) + " with SL $" + QA.fmt(a.sl, 1) + " and TP $" + QA.fmt(a.tp, 1) + (a.bars ? ". Result came after " + a.bars + " candle" + (a.bars == 1 ? "" : "s") + "." : ".") + " Come back tomorrow for a new chart.";
    function step(){ draw(Math.max(i, 1)); if (i < n) { i++; requestAnimationFrame(function(){ setTimeout(step, 45); }); } else { draw(48); box.innerHTML = '<div class="ac-res ' + cls + '"><h3>' + head + '</h3><p>' + QA.esc(body) + '</p></div>'; } }
    step();
  }

  function loadChart(){
    sb.rpc("get_today_challenge").then(function(r){
      if (r.error) return setMsg($("cmsg"), QA.err(r.error));
      C = r.data;
      if (!C || C.none) { $("trade").hidden = true; setMsg($("cmsg"), "No chart today. Please check back tomorrow."); return; }
      $("cday").textContent = "Chart of " + C.day;
      var a1 = atr(C.candles, 14); $("sl").value = (Math.max(a1 * 1.5, C.entry * .0012)).toFixed(1); $("tp").value = (Number($("sl").value) * 2).toFixed(1);
      if (C.attempt) showResult(false); else levels();
    });
  }

  function loadStats(){
    return sb.rpc("get_my_stats").then(function(r){
      if (r.error) return; me = r.data; var p = me.profile || {};
      $("hello").textContent = "Assalam o Alaikum, " + (p.display_name || "Trader");
      $("stats").innerHTML = [["Points", QA.pts(me.points)], ["Charts", me.charts], ["TP hit", me.wins], ["SL hit", me.losses]]
        .map(function(s){ return "<div><b>" + s[1] + "</b><span>" + s[0] + "</span></div>"; }).join("");
      $("pName").value = p.display_name || ""; $("pCity").value = p.city || ""; $("pShow").checked = p.show_on_board !== false;
      var h = me.history || [];
      $("hist").innerHTML = h.length ? '<table class="ac-hist"><thead><tr><th>Chart</th><th>Trade</th><th>Result</th><th>Points</th></tr></thead><tbody>' +
        h.map(function(x){ return "<tr><td>" + x.day + "</td><td>" + x.side.toUpperCase() + " · 1:" + (x.tp / x.sl).toFixed(1) + "</td><td>" + ({tp: "TP ✅", sl: "SL ❌", open: "Open"})[x.outcome] + "</td><td>" + QA.pts(x.points) + "</td></tr>"; }).join("") + "</tbody></table>"
        : '<p class="ac-muted">No charts yet. Take today\\'s chart above!</p>';
    });
  }
  function loadBoard(){ QA.board($("board"), period, 10); }

  document.querySelectorAll(".ac-side button").forEach(function(b){ b.addEventListener("click", function(){
    side = b.dataset.s; document.querySelectorAll(".ac-side button").forEach(function(x){ x.setAttribute("aria-pressed", x === b); }); levels(); }); });
  $("sl").addEventListener("input", levels); $("tp").addEventListener("input", levels);
  $("go").addEventListener("click", function(){
    if (!side) return setMsg($("cmsg"), "First choose BUY or SELL. پہلے بائے یا سیل چنیں۔");
    var sl = Number($("sl").value), tp = Number($("tp").value);
    if (!(sl > 0 && tp > 0)) return setMsg($("cmsg"), "Enter both Stop Loss and Take Profit.");
    if (!confirm("Submit " + side.toUpperCase() + " with SL $" + sl + " and TP $" + tp + "? Only one answer per day.")) return;
    var b = this; b.disabled = true; $("cmsg").hidden = true;
    sb.rpc("submit_attempt", { p_side: side, p_sl: sl, p_tp: tp }).then(function(r){
      b.disabled = false;
      if (r.error) return setMsg($("cmsg"), QA.err(r.error));
      C = r.data; showResult(true); loadStats(); loadBoard();
    });
  });
  document.querySelectorAll("#btabs button").forEach(function(b){ b.addEventListener("click", function(){
    period = b.dataset.p; document.querySelectorAll("#btabs button").forEach(function(x){ x.setAttribute("aria-selected", x === b); }); loadBoard(); }); });
  $("fProf").addEventListener("submit", function(e){ e.preventDefault();
    sb.rpc("update_profile", { p_name: $("pName").value, p_city: $("pCity").value, p_show: $("pShow").checked }).then(function(r){
      if (r.error) return setMsg($("pmsg"), QA.err(r.error)); setMsg($("pmsg"), "Saved.", true); loadStats(); loadBoard(); }); });
  $("fReset").addEventListener("submit", function(e){ e.preventDefault();
    sb.auth.updateUser({ password: $("np").value }).then(function(r){ if (r.error) return setMsg($("rmsg"), QA.err(r.error)); setMsg($("rmsg"), "Password changed.", true); }); });
  $("logout").addEventListener("click", function(){ sb.auth.signOut().then(function(){ location.href = "academy.html"; }); });
  window.addEventListener("resize", function(){ if (C) draw(C.attempt ? 48 : 0); });

  var started = false;
  function start(){ if (started) return; started = true; $("gate").hidden = true; $("app").hidden = false; loadStats(); loadChart(); loadBoard(); }
  sb.auth.onAuthStateChange(function(ev, s){ if (ev === "PASSWORD_RECOVERY") { $("resetCard").hidden = false; } if (s) start(); });
  sb.auth.getSession().then(function(r){
    if (r.data && r.data.session) { start(); if (/reset/.test(location.hash)) $("resetCard").hidden = false; }
    else setTimeout(function(){ if (!started) $("gate").innerHTML = '<h2>Please log in</h2><p class="ac-muted">Your dashboard opens after you log in or sign up free.</p><a class="btn gold full" href="academy.html">Go to QFT Academy</a>'; }, 1200);
  });
})();
</script>
</main>

"""

open("academy.html", "w", encoding="utf-8").write(page_head(T1, D1, URL1, "index, follow, max-image-preview:large", LD1) + MAIN1 + foot + FOOTJS)
open("academy-dashboard.html", "w", encoding="utf-8").write(page_head(T2, D2, URL2, "noindex, nofollow", LD2) + MAIN2 + foot + FOOTJS)
print("ok")
