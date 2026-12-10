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

SBJS = '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"></script>\n<script src="academy-core.js?v=6"></script>\n'

LWJS = '<script src="https://cdn.jsdelivr.net/npm/lightweight-charts@4.2.0/dist/lightweight-charts.standalone.production.js"></script>\n<script src="academy-chart.js?v=6"></script>\n'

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
/* language: Urdu default, English on request */
html:not([data-ql=en]) .L-en,html[data-ql=en] .L-ur{display:none!important}
.ac-topbar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px}.ac-topbar .crumb{margin:0!important}
.qa-lang{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;direction:ltr}
.qa-lang button{font:700 15px var(--f-body);padding:8px 16px;border:0;background:transparent;color:var(--ink);cursor:pointer}
.qa-lang button[lang=ur]{font-family:var(--f-ur);font-size:16px;line-height:1.2;padding:5px 16px 9px}
.qa-lang button[aria-pressed=true]{background:var(--gold);color:var(--gold-ink)}
html:not([data-ql=en]) .ac{direction:rtl;font-family:var(--f-ur);line-height:2}
html:not([data-ql=en]) .ac :is(h1,h2,h3,summary,label,button,.btn,input,.ac-muted,.lead,small,td,th,li,p){font-family:var(--f-ur)}
html:not([data-ql=en]) .ac h1{font-size:clamp(26px,4vw,40px);line-height:1.9;font-weight:700}
html:not([data-ql=en]) .ac h2{font-size:clamp(20px,2.6vw,26px);line-height:1.9;font-weight:700}
html:not([data-ql=en]) .ac h3{line-height:1.9}
html:not([data-ql=en]) .ac :is(b,strong){font-weight:600}
html:not([data-ql=en]) .ac :is(input[type=email],input[type=password],input[type=number],code,.ltr,.ac-pane,.qc-tb .sw){direction:ltr}
html:not([data-ql=en]) .ac :is(.ac-board .rk,.ac-board .pt b,.qs-fire b,.lv-row b,.qs-meta b,.ac-stats b,#vEntry,#vSl,#vTp,#vRr){font-family:var(--f-mono)}
html:not([data-ql=en]) .ac .ac-pane{direction:ltr;font-family:var(--f-body)}
html:not([data-ql=en]) .ac .qc-cert,html:not([data-ql=en]) .ac .qc-cert :is(p,b,span,div){direction:ltr;font-family:var(--f-body);line-height:1.5}
html:not([data-ql=en]) .ac .qc-cert h1{font:800 clamp(26px,4.4vw,44px)/1.1 var(--f-display)}
html:not([data-ql=en]) .ac :is(.ac-stats b,.ac-board .pt b,.lv-row b,#lvXp,#vRr,.lg-t td:last-child,.qc-meta b){direction:ltr;unicode-bidi:isolate}
html:not([data-ql=en]) .ac .lg-t td:last-child{text-align:left}
html:not([data-ql=en]) .ac .qc-tb{direction:ltr}html:not([data-ql=en]) .ac .qc-tb button:not(.sw){line-height:1.3;padding-top:3px;padding-bottom:5px}
html:not([data-ql=en]) .ac .qz-o button{text-align:right}
html:not([data-ql=en]) .ac .ac-hist th,html:not([data-ql=en]) .ac .ac-hist td{text-align:right}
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

def L(html):
    """⟦English‖اردو⟧ -> both spans (CSS shows the chosen language); left alone inside <script>."""
    parts = re.split(r"(<script\b.*?</script>)", html, flags=re.S)
    f = lambda m: '<span class="L-en">' + m.group(1) + '</span><span class="L-ur" lang="ur">' + m.group(2) + "</span>"
    return "".join(x if x.startswith("<script") else re.sub(r"⟦(.*?)‖(.*?)⟧", f, x, flags=re.S) for x in parts)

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
    return h + CSS + '<style>@media (min-width:901px){.nav a.nav-m{display:none}}</style>\n<link rel="manifest" href="academy.webmanifest">\n<link rel="apple-touch-icon" href="img/pwa-192.png">\n' + SBJS + "</head>\n<body>\n\n" + hdr + "\n"

# ---------------- academy.html ----------------
URL1 = "https://qaziforextips.com/academy.html"
T1 = "Free Forex Practice: Daily Gold Chart Challenge | QFT Academy"
D1 = "Join QFT Academy free: answer one real Gold (XAUUSD) chart a day with Stop Loss and Take Profit, earn points, and get on the leaderboard. Urdu & Hindi."
FAQ1 = [
    ("Is QFT Academy free?", "Yes. Signing up and the daily Gold chart challenge are free. You only need an email address."),
    ("How does the daily chart challenge work?", "Every day three real Gold (XAUUSD) charts open, each on H4, H1 and M15 with the date hidden. You zoom and scroll like TradingView, choose Buy or Sell and drag your Stop Loss and Take Profit lines. Then the market plays out candle by candle until your Take Profit or Stop Loss is hit, with no time limit."),
    ("How are points counted?", "If Take Profit is hit first you get points equal to your risk to reward (1:2 gives +2). If Stop Loss is hit first you lose 1 point. There is no time limit: the trade stays open until one of them is hit. Good risk management wins, not luck."),
    ("Is this real trading or signals?", "No. It is practice on past charts for learning only. No money is used, no signals are given, and points are not profit."),
    ("Who appears on the leaderboard?", "Students who choose to be shown, with the display name and city they pick. You can hide yourself any time from your profile."),
    ("What are the Daily 5 questions and weekly leagues?", "Every day you also get 5 short Smart Money Concepts questions from the free SMC course. Wrong answers come back the next day and right ones after 3, 7, 14, 30 and 60 days, so you remember them. Charts and questions give XP, and each week you compete with up to 30 students in your league: the top 7 move up on Monday. XP is never money."),
    ("Do I get a certificate?", "Yes, free. Reach Level 10 (2,250 XP) and practise at least 40 charts to claim the QFT Academy Chart Practice Certificate with your name and a link anyone can use to verify it. It records practice, not a licence or profit."),
    ("QFT Academy kya hai?", "Yeh Qazi Forex Tips ka muft practice portal hai. Roz Gold ke 3 charts (H4, H1, M15), Buy ya Sell, Stop Loss aur Take Profit lagayein, points kamaayein aur ranking mein aayein.")]
FAQ1_UR = [
    ("کیا کیو ایف ٹی اکیڈمی فری ہے؟", "جی ہاں۔ سائن اپ اور روز کا گولڈ چارٹ چیلنج بالکل فری ہے، صرف ای میل چاہیے۔"),
    ("ڈیلی چارٹ چیلنج کیسے کام کرتا ہے؟", "روز گولڈ (XAUUSD) کے تین اصلی چارٹ کھلتے ہیں، ہر ایک H4، H1 اور M15 پر اور تاریخ چھپی ہوتی ہے۔ ٹریڈنگ ویو کی طرح زوم اور سکرول کریں، بائے یا سیل چنیں اور سٹاپ لاس اور ٹیک پرافٹ کی لائنیں کھینچیں۔ پھر مارکیٹ کینڈل بہ کینڈل چلتی ہے جب تک آپ کا ٹیک پرافٹ یا سٹاپ لاس نہ لگ جائے، وقت کی کوئی حد نہیں۔"),
    ("پوائنٹس کیسے گنے جاتے ہیں؟", "پہلے ٹیک پرافٹ لگے تو آپ کے رسک ٹو ریوارڈ جتنے پوائنٹ ملتے ہیں (1:2 پر +2)۔ پہلے سٹاپ لاس لگے تو 1 پوائنٹ کٹتا ہے۔ ٹریڈ تب تک کھلی رہتی ہے جب تک ان میں سے ایک نہ لگ جائے۔ یہاں قسمت نہیں، اچھا رسک مینجمنٹ جیتتا ہے۔"),
    ("کیا یہ اصلی ٹریڈنگ یا سگنل ہیں؟", "نہیں۔ یہ صرف سیکھنے کے لیے پرانے چارٹس پر پریکٹس ہے۔ نہ پیسہ لگتا ہے، نہ سگنل دیے جاتے ہیں، اور پوائنٹس پرافٹ نہیں ہیں۔"),
    ("لیڈر بورڈ پر کون آتا ہے؟", "وہ سٹوڈنٹس جو خود دکھنا چاہیں، اپنے چنے ہوئے نام اور شہر کے ساتھ۔ پروفائل سے کسی بھی وقت خود کو چھپا سکتے ہیں۔"),
    ("ڈیلی 5 سوال اور ہفتہ وار لیگ کیا ہیں؟", "روز فری ایس ایم سی کورس سے 5 چھوٹے سوال بھی ملتے ہیں۔ غلط جواب والا سوال اگلے دن دوبارہ آتا ہے اور صحیح والا 3، 7، 14، 30 اور 60 دن بعد، تاکہ بات یاد رہے۔ چارٹ اور سوالوں سے XP ملتے ہیں، اور ہر ہفتے آپ اپنی لیگ کے 30 تک سٹوڈنٹس سے مقابلہ کرتے ہیں: پیر کو ٹاپ 7 اگلی لیگ میں جاتے ہیں۔ XP کبھی پیسہ نہیں۔"),
    ("کیا سرٹیفکیٹ ملتا ہے؟", "جی ہاں، فری۔ لیول 10 (2,250 XP) تک پہنچیں اور کم از کم 40 چارٹ کریں تو اپنے نام کا کیو ایف ٹی اکیڈمی چارٹ پریکٹس سرٹیفکیٹ لیں، جسے کوئی بھی لنک سے ویریفائی کر سکتا ہے۔ یہ پریکٹس کا سرٹیفکیٹ ہے، لائسنس یا پرافٹ کا ثبوت نہیں۔")]
LD1 = [
    {"@context": "https://schema.org", "@type": "WebPage", "@id": URL1 + "#page", "url": URL1, "name": T1, "description": D1,
     "inLanguage": "en", "isPartOf": {"@id": "https://qaziforextips.com/#website"},
     "publisher": {"@type": "Organization", "@id": "https://qaziforextips.com/#org", "name": "Qazi Forex Tips", "url": "https://qaziforextips.com/"},
     "author": {"@type": "Person", "name": "Dr. Qazi Abdul Basit"}, "dateModified": "2026-12-09"},
    {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://qaziforextips.com/"},
        {"@type": "ListItem", "position": 2, "name": "QFT Academy", "item": URL1}]},
    {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ1]}]

MAIN1 = """<main id="top">
<section class="ac"><div class="wrap">
  <div class="ac-topbar"><div class="crumb"><a href="index.html">⟦Home‖ہوم⟧</a> › ⟦QFT Academy‖کیو ایف ٹی اکیڈمی⟧</div><div class="qa-lang" role="group" aria-label="Language / زبان"></div></div>
  <h1>⟦QFT Academy: Free Daily Gold Chart Challenge‖کیو ایف ٹی اکیڈمی: روز کا فری گولڈ چارٹ چیلنج⟧</h1>
  <p class="lead">⟦Three real Gold charts a day, each on H4, H1 and M15. Pick Buy or Sell, set your Stop Loss and Take Profit, then watch what the market really did next. Points reward good risk management, plus 5 daily SMC questions, weekly leagues and a free certificate at Level 10.‖روز گولڈ (XAUUSD) کے تین اصلی چارٹ، H4، H1 اور M15 پر۔ بائے یا سیل چنیں، سٹاپ لاس اور ٹیک پرافٹ لگائیں اور دیکھیں کہ مارکیٹ نے اصل میں آگے کیا کیا۔ پوائنٹس اچھے رسک مینجمنٹ پر ملتے ہیں، ساتھ میں روز ایس ایم سی کے 5 سوال، ہفتہ وار لیگ اور لیول 10 پر فری سرٹیفکیٹ۔⟧</p>

  <div class="ac-grid">
    <div>
      <div class="ac-card">
        <div class="ac-head"><h2>⟦Top students this month‖اس مہینے کے ٹاپ سٹوڈنٹس⟧</h2><span class="ac-muted">⟦Updated live‖لائیو اپ ڈیٹ⟧</span></div>
        <div id="boardMonth"></div>
      </div>
      <div class="ac-card">
        <h2>⟦Today's best‖آج کے بہترین⟧</h2>
        <div id="boardToday"></div>
      </div>
      <div class="ac-card">
        <h2>⟦How it works‖یہ کیسے کام کرتا ہے؟⟧</h2>
        <ol class="ac-steps L-en">
          <li><b>Sign up free</b> with your email. Choose the name and city shown on the board.</li>
          <li><b>Read today's 3 charts.</b> Each one on H4, H1 and M15, with zoom and scroll like TradingView. The date is hidden so nobody can look it up.</li>
          <li><b>Take your trade:</b> Buy or Sell, then drag the Stop Loss and Take Profit lines on the chart (risk to reward 1:1 to 1:5).</li>
          <li><b>See the result.</b> The market plays out candle by candle until SL or TP is hit: Take Profit first earns your reward (1:2 = +2 points), Stop Loss first costs 1 point.</li>
        </ol>
        <ol class="ac-steps L-ur" lang="ur">
          <li>اپنی ای میل سے <b>فری سائن اپ کریں</b> اور بورڈ پر دکھنے والا نام اور شہر چنیں۔</li>
          <li>آج کے <b>3 چارٹ پڑھیں</b>: ہر ایک H4، H1 اور M15 پر، ٹریڈنگ ویو کی طرح زوم اور سکرول کے ساتھ۔ تاریخ چھپی ہوتی ہے تاکہ کوئی دیکھ نہ سکے۔</li>
          <li>اپنی <b>ٹریڈ لیں</b>: بائے یا سیل، پھر چارٹ پر سٹاپ لاس اور ٹیک پرافٹ کی لائنیں کھینچیں (رسک ٹو ریوارڈ 1:1 سے 1:5)۔</li>
          <li><b>رزلٹ دیکھیں</b>: مارکیٹ کینڈل بہ کینڈل چلتی ہے جب تک SL یا TP نہ لگ جائے۔ پہلے ٹیک پرافٹ لگے تو ریوارڈ ملتا ہے (1:2 = +2 پوائنٹ)، پہلے سٹاپ لاس لگے تو 1 پوائنٹ کٹتا ہے۔</li>
        </ol>
        <p class="ac-muted">⟦Practice only: past charts, no money, no signals. Points are not profit.‖یہ صرف پریکٹس ہے: پرانے چارٹ، نہ پیسہ، نہ سگنل۔ پوائنٹس پرافٹ نہیں ہیں۔⟧</p>
      </div>
    </div>
    <div>
      <div class="ac-card" id="authCard">
        <div class="ac-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="true" data-t="up">⟦Sign up free‖فری سائن اپ⟧</button>
          <button type="button" role="tab" aria-selected="false" data-t="in">⟦Log in‖لاگ ان⟧</button>
        </div>
        <button class="btn full ac-google" type="button" id="gBtn" hidden><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> ⟦Continue with Google‖گوگل سے جاری رکھیں⟧</button>
        <p class="ac-or" id="gOr" hidden><span>⟦or with email‖یا ای میل سے⟧</span></p>
        <form id="fUp" autocomplete="on">
          <div class="g2">
            <div><label for="upName">⟦Name on the board‖بورڈ پر نام⟧</label><input id="upName" type="text" maxlength="30" required data-i18n-placeholder="e.g. Ali Raza‖مثلاً علی رضا"></div>
            <div><label for="upCity">⟦City‖شہر⟧</label><input id="upCity" type="text" maxlength="30" data-i18n-placeholder="e.g. Multan‖مثلاً ملتان"></div>
          </div>
          <label for="upEmail">⟦Email‖ای میل⟧</label><input id="upEmail" type="email" autocomplete="email" required>
          <label for="upPass">⟦Password (8+ characters)‖پاس ورڈ (کم از کم 8 حروف)⟧</label><input id="upPass" type="password" minlength="8" autocomplete="new-password" required>
          <button class="btn gold full" type="submit">⟦Create free account‖فری اکاؤنٹ بنائیں⟧</button>
          <p class="ac-muted" style="margin-top:10px">⟦By signing up you agree to our <a href="terms.html">Terms</a> and <a href="privacy.html">Privacy Policy</a>.‖سائن اپ کر کے آپ ہماری <a href="terms.html">شرائط</a> اور <a href="privacy.html">پرائیویسی پالیسی</a> سے اتفاق کرتے ہیں۔⟧</p>
        </form>
        <form id="fIn" hidden autocomplete="on">
          <label for="inEmail">⟦Email (PAM students: broker account number)‖ای میل (پی اے ایم سٹوڈنٹس: بروکر اکاؤنٹ نمبر)⟧</label><input id="inEmail" type="text" inputmode="email" autocomplete="username" required>
          <label for="inPass">⟦Password‖پاس ورڈ⟧</label><input id="inPass" type="password" autocomplete="current-password" required>
          <button class="btn gold full" type="submit">⟦Log in‖لاگ ان⟧</button>
          <button class="link" type="button" id="forgot">⟦Forgot password?‖پاس ورڈ بھول گئے؟⟧</button>
        </form>
        <div id="authMsg" class="ac-msg" hidden aria-live="polite"></div>
      </div>
      <div class="ac-card">
        <h2>⟦What you get‖آپ کو کیا ملے گا؟⟧</h2>
        <div class="ac-feat">
          <div><b>⟦3 charts a day‖روز 3 چارٹ⟧</b><span class="ac-muted">⟦Gold on H4, H1 and M15 with a TradingView-style chart, scored automatically.‖گولڈ کے چارٹ H4، H1 اور M15 پر، ٹریڈنگ ویو جیسے چارٹ کے ساتھ، رزلٹ خود بخود۔⟧</span></div>
          <div><b>⟦Daily 5 SMC questions‖روز ایس ایم سی کے 5 سوال⟧</b><span class="ac-muted">⟦Short questions from the free SMC course that come back until you remember them.‖فری ایس ایم سی کورس کے چھوٹے سوال، جو یاد ہونے تک دوبارہ آتے رہتے ہیں۔⟧</span></div>
          <div><b>⟦Streak, leagues and levels‖سٹریک، لیگ اور لیول⟧</b><span class="ac-muted">⟦Keep your daily streak, climb the weekly league and level up with XP.‖روز کی سٹریک بنائیں، ہفتہ وار لیگ میں اوپر جائیں اور XP سے لیول بڑھائیں۔⟧</span></div>
          <div><b>⟦Free certificate‖فری سرٹیفکیٹ⟧</b><span class="ac-muted">⟦At Level 10 with 40 charts: a certificate with your name and a verify link.‖لیول 10 اور 40 چارٹ پر آپ کے نام کا سرٹیفکیٹ، ویریفائی لنک کے ساتھ۔⟧</span></div>
        </div>
      </div>
      <div class="ac-card">
        <h2>⟦Learn first‖پہلے سیکھیں⟧</h2>
        <p class="ac-muted">⟦New to charts? Start with the free <a href="forex-basics-course.html">Forex Basics course</a>, the <a href="smc-course.html">SMC course</a> and the <a href="guide-risk-reward-ratio.html">risk to reward guide</a>, or practise more candles in the <a href="simulator.html">Replay Simulator</a>.‖چارٹ میں نئے ہیں؟ فری <a href="forex-basics-course.html">فاریکس بیسکس کورس</a>، <a href="smc-course.html">ایس ایم سی کورس</a> اور <a href="guide-risk-reward-ratio.html">رسک ٹو ریوارڈ گائیڈ</a> سے شروع کریں، یا <a href="simulator.html">ری پلے سمیولیٹر</a> میں مزید پریکٹس کریں۔⟧</p>
      </div>
    </div>
  </div>

  <div class="ac-card faq">
    <h2>⟦Questions‖سوال جواب⟧</h2>
    <div class="L-en">
""" + "".join('    <details><summary>%s</summary><p>%s</p></details>\n' % (q, a) for q, a in FAQ1) + """    </div>
    <div class="L-ur" lang="ur">
""" + "".join('    <details><summary>%s</summary><p>%s</p></details>\n' % (q, a) for q, a in FAQ1_UR) + """    </div>
  </div>
</div></section>
<script>
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var sb = QA.sb, DASH = "academy-dashboard.html", T = QA.t;
  function boards(){
    QA.board($("boardMonth"), "month", 3, {empty: T("No scores yet this month. Sign up and take today's chart to be first!", "اس مہینے ابھی کوئی سکور نہیں۔ سائن اپ کریں اور آج کا چارٹ کر کے پہلے نمبر پر آئیں!")});
    QA.board($("boardToday"), "today", 3, {empty: T("Nobody has answered today's chart yet.", "آج کا چارٹ ابھی کسی نے نہیں کیا۔")});
  }
  boards(); window.addEventListener("qa-lang", function(){ boards(); welcome(); });
  var NX = ""; try { NX = new URLSearchParams(location.search).get("next") || ""; } catch (e) {}
  if (!/^\\/[A-Za-z0-9._~\\-\\/?=&%]*$/.test(NX) || NX.indexOf("//") === 0) NX = ""; try { if (NX) localStorage.setItem("qa-next", JSON.stringify({ u: NX, t: Date.now() })); } catch (e) {}
  var IN = false;
  function welcome(){ if (IN) $("authCard").innerHTML = "<h2>" + T("Welcome back", "خوش آمدید") + '</h2><p class="ac-muted">' + T("You are logged in.", "آپ لاگ ان ہیں۔") + '</p><a class="btn gold full" href="' + DASH + '">' + T("Open today's chart", "آج کا چارٹ کھولیں") + "</a>"; }
  sb.auth.getSession().then(function(r){ if (r.data && r.data.session) { IN = true; if (NX) { try { localStorage.removeItem("qa-next"); } catch (e) {} location.href = NX; return; } welcome(); } });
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
      if (r.data && r.data.session) { location.href = NX || DASH; return; }
      msg(T("Almost done! We sent a confirmation link to your email. Open it to start (check Spam too).", "بس تھوڑا سا رہ گیا! آپ کی ای میل پر کنفرمیشن لنک بھیجا ہے، اسے کھول کر شروع کریں (سپیم فولڈر بھی دیکھیں)۔"), true); });
  });
  $("fIn").addEventListener("submit", function(e){
    e.preventDefault(); var f = this; busy(f, true);
    var em = $("inEmail").value.trim(); if (em.indexOf("@") < 0) em = em.replace(/\\s/g, "").toLowerCase() + "@pam.qaziforextips.com";
    sb.auth.signInWithPassword({ email: em, password: $("inPass").value })
    .then(function(r){ busy(f, false); if (r.error) return msg(QA.err(r.error)); location.href = NX || DASH; });
  });
  $("forgot").addEventListener("click", function(){
    var em = $("inEmail").value.trim(); if (!em) { msg(T("Type your email above first, then press Forgot password.", "پہلے اوپر اپنی ای میل لکھیں، پھر پاس ورڈ بھول گئے دبائیں۔")); return; }
    sb.auth.resetPasswordForEmail(em, { redirectTo: "https://qaziforextips.com/" + DASH + "#reset" })
    .then(function(r){ if (r.error) return msg(QA.err(r.error)); msg(T("If this email has an account, a reset link is on its way. Check Spam too.", "اگر اس ای میل سے اکاؤنٹ ہے تو پاس ورڈ بدلنے کا لنک آ رہا ہے۔ سپیم فولڈر بھی دیکھیں۔"), true); });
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

MAIN2 = L(open(".github/academy/dashboard_main.html", encoding="utf-8").read())

open("academy.html", "w", encoding="utf-8").write(page_head(T1, D1, URL1, "index, follow, max-image-preview:large", LD1) + L(MAIN1) + foot + FOOTJS)
open("academy-dashboard.html", "w", encoding="utf-8").write(page_head(T2, D2, URL2, "noindex, nofollow", LD2).replace(SBJS, SBJS + LWJS) + MAIN2 + foot + FOOTJS)
# ---------------- academy-certificate.html ----------------
URL3 = "https://qaziforextips.com/academy-certificate.html"
T3 = "QFT Academy Certificate | Verify Chart Practice Certificate"
D3 = "View and verify a QFT Academy Chart Practice Certificate by its QFTA number: name, date, level and charts practised."
LD3 = {"@context": "https://schema.org", "@type": "WebPage", "@id": URL3 + "#page", "url": URL3, "name": T3, "description": D3}
MAIN3 = """<main id="top">
<style>
.qc-wrap{max-width:1100px;margin:0 auto}
.qc-canvas{display:block;width:100%;height:auto;border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,.25)}
#qcPrint{display:none}#qcPrint img{width:100%;height:auto}
.qc-cert{position:relative;background:#fffdf6;color:#1b1b1b;border:10px solid #7a1426;outline:3px solid #c4911f;outline-offset:-22px;border-radius:6px;padding:56px 48px 40px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.25)}
.qc-cert img{width:84px;height:84px;display:block;margin:0 auto}
.qc-cert .k{font:700 13px/1 var(--f-body);letter-spacing:.08em;color:#7a1426;margin:14px 0 6px}
.qc-cert h1{font:800 clamp(26px,4.4vw,44px)/1.1 var(--f-display);color:#1b1b1b;margin:0 0 18px;text-transform:none}
.qc-cert .to{font:400 17px var(--f-body);color:#555;margin:0}
.qc-cert .nm{font:700 clamp(28px,5vw,48px)/1.2 Georgia,"Times New Roman",serif;color:#7a1426;margin:10px auto 12px;border-bottom:2px solid #c4911f;display:inline-block;padding:0 24px 6px}
.qc-cert .tx{font:400 17px/1.6 var(--f-body);max-width:640px;margin:0 auto 22px;color:#333}
.qc-meta{display:flex;justify-content:center;gap:34px;flex-wrap:wrap;font:600 15px var(--f-body);color:#333;margin:0 0 26px}.qc-meta b{display:block;font:800 22px var(--f-mono);color:#1b1b1b}
.qc-sign{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;text-align:left;font-size:14px;color:#444}
.qc-sign .s{font:italic 700 24px Georgia,serif;color:#1b1b1b;border-bottom:1px solid #999;padding:0 10px 2px}
.qc-note{font-size:12px;color:#666;margin:22px 0 0}
.qc-bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:18px 0}
@media print{body>*:not(main),main>*:not(.ac),.ac-topbar,#qcBox,.qc-faq{display:none!important}#qcPrint{display:block!important}body{background:#fff!important}.ac{padding:0!important}.qc-cert{box-shadow:none}@page{size:A4 landscape;margin:10mm}}
@media(max-width:600px){.qc-cert{padding:40px 20px 28px;border-width:6px}.qc-meta{gap:18px}}
</style>
<section class="ac"><div class="wrap qc-wrap">
  <div class="ac-topbar"><div class="crumb"><a href="index.html">⟦Home‖ہوم⟧</a> › <a href="academy.html">⟦QFT Academy‖کیو ایف ٹی اکیڈمی⟧</a> › ⟦Certificate‖سرٹیفکیٹ⟧</div><div class="qa-lang" role="group" aria-label="Language / زبان"></div></div>
  <div id="qcPrint"></div>
  <div id="qcBox"><div class="ac-card"><p class="ac-muted">⟦Checking the certificate…‖سرٹیفکیٹ چیک ہو رہا ہے…⟧</p></div></div>
  <div class="ac-card qc-faq" style="margin-top:18px"><h2>⟦About this certificate‖اس سرٹیفکیٹ کے بارے میں⟧</h2>
    <p class="ac-muted">⟦The QFT Academy Chart Practice Certificate is given free to students who reach Level 10 in the QFT Academy and practise at least 40 real Gold (XAUUSD) charts with Stop Loss and Take Profit. It records practice and learning effort. It is not a trading licence, not a degree, and not a claim of profit or trading skill.‖کیو ایف ٹی اکیڈمی چارٹ پریکٹس سرٹیفکیٹ اُن سٹوڈنٹس کو فری ملتا ہے جو اکیڈمی میں لیول 10 تک پہنچیں اور سٹاپ لاس اور ٹیک پرافٹ کے ساتھ گولڈ (XAUUSD) کے کم از کم 40 اصلی چارٹ کریں۔ یہ پریکٹس اور محنت کا ریکارڈ ہے۔ یہ نہ ٹریڈنگ لائسنس ہے، نہ ڈگری، اور نہ پرافٹ یا ٹریڈنگ مہارت کا دعویٰ۔⟧</p>
    <p class="ac-muted">⟦Any certificate can be checked here by its number, for example <code>QFTA-1A2B-3C4D</code>. <a href="academy.html">Join QFT Academy free</a> to earn your own.‖کوئی بھی سرٹیفکیٹ اس کے نمبر سے یہاں چیک ہو سکتا ہے، مثلاً <code>QFTA-1A2B-3C4D</code>۔ اپنا سرٹیفکیٹ لینے کے لیے <a href="academy.html">کیو ایف ٹی اکیڈمی میں فری شامل ہوں</a>۔⟧</p></div>
</div></section>
<script>
(function(){
  var T = QA.t, box = document.getElementById("qcBox"), id = (new URLSearchParams(location.search).get("id") || "").trim().toUpperCase(), DATA = null, ERR = "";
  function fail(t){ ERR = t; box.innerHTML = '<div class="ac-card"><h2>' + T("Certificate not found", "سرٹیفکیٹ نہیں ملا") + '</h2><p class="ac-muted">' + t() + '</p><form id="qf" style="display:flex;gap:8px;flex-wrap:wrap"><input id="qi" type="text" dir="ltr" placeholder="QFTA-XXXX-XXXX" style="flex:1;min-width:200px" value="' + QA.esc(id) + '"><button class="btn gold">' + T("Check", "چیک کریں") + "</button></form></div>";
    document.getElementById("qf").addEventListener("submit", function(e){ e.preventDefault(); location.search = "?id=" + encodeURIComponent(document.getElementById("qi").value.trim()); }); }
  function E(en){ return en; }
  function show(){
    var c = DATA, ur = QA.lang() === "ur", d = new Date(c.issued + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), link = "https://qaziforextips.com/academy-certificate.html?id=" + c.id;
    document.title = c.name + " | " + T("QFT Academy Certificate ", "کیو ایف ٹی اکیڈمی سرٹیفکیٹ ") + c.id;
    box.innerHTML = '<p class="ac-msg ok" style="text-align:center">' + T("✅ Genuine certificate, issued by Qazi Forex Tips.", "✅ یہ اصلی سرٹیفکیٹ ہے، قاضی فاریکس ٹپس کی طرف سے جاری کیا گیا۔") + '</p><canvas class="qc-canvas" id="qcCv" width="2000" height="1414" role="img" aria-label="QFT Academy certificate of ' + QA.esc(c.name) + '"></canvas>' +
      '<div class="qc-bar"><button class="btn gold" type="button" id="png">⬇️ ' + T("Download image (PNG)", "تصویر ڈاؤن لوڈ کریں (PNG)") + '</button><button class="btn" type="button" id="pr">🖨️ ' + T("Print or save as PDF", "پرنٹ کریں یا PDF بنائیں") + '</button><button class="btn" type="button" id="cp">🔗 ' + T("Copy verify link", "ویریفائی لنک کاپی کریں") + '</button><a class="btn" target="_blank" rel="noopener" href="https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=' + encodeURIComponent("QFT Academy Chart Practice Certificate") + "&organizationName=" + encodeURIComponent("Qazi Forex Tips") + "&issueYear=" + c.issued.slice(0, 4) + "&issueMonth=" + (+c.issued.slice(5, 7)) + "&certId=" + c.id + "&certUrl=" + encodeURIComponent(link) + '">' + T("Add to LinkedIn", "لنکڈ اِن پر لگائیں") + "</a></div>";
    var cv = document.getElementById("qcCv"), done = QCERT.render(cv, c.type === "pam" ? { title: "Certificate of Completion", name: c.name, text: "has completed the Price Action Mastery course (Batch " + c.batch + ") at Qazi Forex Tips" + (c.total ? " and passed the Final Exam with " + (Math.round(c.score * 10) / 10) + " out of " + c.total + " marks" : "") + ", and is recognised as a", program: "Price Action Mastery Graduate", detail: "Price Action Mastery \u00b7 Basic, Advance & Profitable Strategies" + (c.total ? " \u00b7 Final Exam " + (Math.round(c.score * 10) / 10) + "/" + c.total : ""), date: c.issued, id: c.id, url: link, note: "Educational course certificate. Not a licence, degree or proof of trading profit." } : { title: "Certificate of Achievement", name: c.name, text: "has reached Level " + c.level + " in the QFT Academy by practising " + c.charts + " real Gold (XAUUSD) charts with a planned Stop Loss and Take Profit, and is recognised as a", program: "Certified Chart Analyst", detail: "QFT Academy \u00b7 Chart Practice Program \u00b7 Level " + c.level + " \u00b7 " + c.charts + " charts practised", date: c.issued, id: c.id, url: link, note: "Educational practice certificate. Not a licence, degree or proof of trading profit." });
    document.getElementById("png").addEventListener("click", function(){ done.then(function(){ var a = document.createElement("a"); a.download = "QFT-Academy-Certificate-" + c.name.replace(/\\W+/g, "-") + ".png"; a.href = cv.toDataURL("image/png"); a.click(); }); });
    document.getElementById("pr").addEventListener("click", function(){ done.then(function(){ document.getElementById("qcPrint").innerHTML = '<img src="' + cv.toDataURL("image/png") + '" alt="">'; setTimeout(function(){ print(); }, 150); }); });
    document.getElementById("cp").addEventListener("click", function(){ var b = this; (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function(){ b.textContent = T("✅ Link copied", "✅ لنک کاپی ہو گیا"); }).catch(function(){ prompt(T("Copy this link:", "یہ لنک کاپی کریں:"), link); }); });
  }
  window.addEventListener("qa-lang", function(){ if (DATA) show(); else if (ERR) fail(ERR); });
  if (!/^QF(TA|PA)-[0-9A-F]{4}-[0-9A-F]{4}$/.test(id)) return fail(function(){ return id ? T("This number is not in the right format. It looks like QFTA-1A2B-3C4D.", "یہ نمبر درست شکل میں نہیں۔ صحیح نمبر QFTA-1A2B-3C4D جیسا ہوتا ہے۔") : T("Type the certificate number to check it.", "چیک کرنے کے لیے سرٹیفکیٹ نمبر لکھیں۔"); });
  QA.sb.rpc("get_academy_cert", { p_id: id }).then(function(r){
    if (r.error || !r.data) return fail(function(){ return T("No certificate has the number " + QA.esc(id) + ". Check it was typed correctly.", "نمبر " + QA.esc(id) + " کا کوئی سرٹیفکیٹ نہیں ملا۔ دیکھیں کہ نمبر صحیح لکھا ہے۔"); });
    DATA = r.data; show();
  });
})();
</script>
</main>

"""
open("academy-certificate.html", "w", encoding="utf-8").write(page_head(T3, D3, URL3, "noindex, follow", LD3).replace(SBJS, SBJS + '<script src="qrcode.js"></script>\n<script src="qft-certificate.js?v=1"></script>\n') + L(MAIN3) + foot + FOOTJS)

# ---------------- academy-lectures.html (PAM lecture quizzes) + academy-admin.html (teacher) ----------------
LQCSS = """<style>
.lq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.lq-tile{display:flex;flex-direction:column;gap:4px;text-align:start;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card,transparent);color:var(--ink);font:inherit;cursor:pointer;min-height:96px}
.lq-tile .no{font:700 12px var(--f-mono,monospace);letter-spacing:.5px;color:var(--muted)}.lq-tile .tt{font-weight:700;line-height:1.35}.lq-tile .sb{font-size:13px;color:var(--muted);display:flex;flex-direction:column;gap:2px;margin-top:auto}
.lq-tile.open{border-color:var(--gold);box-shadow:0 0 0 2px color-mix(in srgb,var(--gold) 35%,transparent)}.lq-tile.open .no{color:var(--gold)}
.lq-tile.off{opacity:.55;filter:grayscale(1);cursor:default}.lq-tile.off.done[data-code]{cursor:pointer}
.lq-tile b.ok,.lq-ok{color:#1f9d55}.lq-tile b.no,b.no,.lq-warn{color:#d23c3c}.lq-warn{font-weight:600;margin-top:8px}
.lq-rules{margin-top:8px}.lq-gate{display:flex;gap:18px;align-items:flex-start;padding:22px;margin:14px 0;border-radius:18px;border:1px solid color-mix(in srgb,var(--gold) 45%,var(--line));background:linear-gradient(135deg,color-mix(in srgb,var(--gold) 14%,var(--surface)),var(--surface));box-shadow:0 14px 34px rgba(0,0,0,.06)}
.lq-gate.no{border-color:color-mix(in srgb,#dc2626 45%,var(--line));background:linear-gradient(135deg,color-mix(in srgb,#dc2626 10%,var(--surface)),var(--surface))}
.lq-gi{display:grid;place-items:center;width:56px;height:56px;border-radius:16px;flex:none;background:var(--gold);color:#2a1a00}.lq-gate.no .lq-gi{background:#dc2626;color:#fff}.lq-gi .lq-ic{width:28px;height:28px}
.lq-gate h3{font-family:var(--f-display);font-size:24px;margin:2px 0 6px}.lq-gate p{margin:0 0 12px;line-height:1.75;color:var(--ink)}
.lq-steps{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0 0 14px}.lq-steps li{display:inline-flex;gap:6px;align-items:center;padding:6px 12px;border-radius:99px;background:var(--sf2,rgba(0,0,0,.04));color:var(--muted);font-size:14px;border:1px solid var(--line)}
.lq-steps li .lq-ic{width:15px;height:15px}.lq-steps li.ok{background:color-mix(in srgb,#16a34a 14%,var(--surface));color:#15803d;border-color:transparent}.lq-steps li.cur{background:color-mix(in srgb,var(--gold) 22%,var(--surface));color:var(--ink);border-color:var(--gold);font-weight:700}
.lq-locked{position:relative;opacity:.42;filter:grayscale(.7) blur(1.2px);pointer-events:none;user-select:none}
@media (max-width:560px){.lq-gate{flex-direction:column;padding:18px}}
.lq-grp>summary{cursor:pointer;list-style:none;margin-bottom:0}.lq-grp>summary::-webkit-details-marker{display:none}.lq-grp[open]>summary{margin-bottom:14px}.lq-chev{transition:transform .2s;font-size:14px}.lq-grp[open] .lq-chev{transform:rotate(180deg)}
.lq-rules summary{cursor:pointer;font-weight:600}.lq-rules li{margin:6px 0}
.lq-note{font-size:13px;color:#b36b00;margin:8px 0}
.lq-dots{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.lq-dots .d{width:34px;height:34px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--ink);font:600 13px inherit;cursor:pointer}
.lq-dots .d.g{background:#1f9d55;color:#fff;border-color:#1f9d55}.lq-dots .d.h{background:#d9a400;color:#111;border-color:#d9a400}.lq-dots .d.z{background:#888;color:#fff}.lq-dots .d.r{border-color:#d23c3c;color:#d23c3c}.lq-dots .d.cur{outline:2px solid var(--gold);outline-offset:1px}
.lq-qn{color:var(--muted);font-size:13px;margin:6px 0 2px}.lq-q{font-size:20px;line-height:1.6;margin:0 0 12px}
.lq-opts{display:grid;gap:8px}.lq-o{display:flex;gap:10px;align-items:flex-start;text-align:start;padding:12px 14px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-size:16px;line-height:1.55;cursor:pointer}
.lq-o span{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 12px sans-serif;border:1px solid var(--line)}
.lq-o:hover:not([disabled]){border-color:var(--gold)}.lq-o.x{border-color:#d23c3c;opacity:.6;text-decoration:line-through}.lq-o[disabled]{cursor:default}
.lq-hint{margin:12px 0;padding:12px 14px;border-radius:10px;border:1px solid #d23c3c;background:color-mix(in srgb,#d23c3c 8%,transparent);display:flex;flex-wrap:wrap;gap:8px;align-items:center;line-height:1.7}
.lq-hint.ok{border-color:#1f9d55;background:color-mix(in srgb,#1f9d55 10%,transparent);font-weight:600}.lq-hint small{width:100%;color:var(--muted)}
.lq-nav{display:flex;justify-content:space-between;gap:8px;margin:12px 0}
.lq-score{text-align:end}.lq-score b{font-size:28px}.lq-score small{display:block;color:var(--muted)}
.lq-res{text-align:center}.lq-big{font:800 64px/1 var(--f-display,inherit);margin:6px 0}.lq-big small{font-size:28px;color:var(--muted)}.lq-big.ok{color:#1f9d55}.lq-big.no{color:#d23c3c}.lq-wa{margin-top:12px;background:#25d366!important;border-color:#25d366!important;color:#06311a!important}
.ad-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.ad-row input,.ad-row select{padding:7px 10px}
.ad-scroll{overflow-x:auto}.ad-t{border-collapse:collapse;width:100%;font-size:14px}.ad-t th,.ad-t td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:start;white-space:nowrap}
.ad-t td.c{text-align:center;font-weight:700}.ad-t td.pass{background:color-mix(in srgb,#1f9d55 18%,transparent)}.ad-t td.fail,.ad-t td.missed{background:color-mix(in srgb,#d23c3c 18%,transparent);color:#d23c3c}.ad-t td.working{color:#b36b00}
.ad-t tr.blk{opacity:.45}.ad-pend{color:#b36b00}.ad-open{background:color-mix(in srgb,var(--gold) 14%,transparent);padding:8px 12px;border-radius:8px}
.ad-att{margin:8px 0}.ad-att li{margin:4px 0}.ad-att li.ok{color:#1f9d55}.ad-att li.no{color:#d23c3c}.ad-att li.half{color:#b36b00}.ad-x{float:right}
.lq-login{display:grid;grid-template-columns:minmax(260px,380px) 1fr;border-radius:22px;overflow:hidden;border:1px solid var(--line);background:var(--surface);box-shadow:0 24px 60px rgba(122,20,38,.12);max-width:1040px;margin:8px auto 30px}
.lq-side{position:relative;padding:34px 30px;color:#fff;background:radial-gradient(120% 80% at 0 0,#a51c35 0,transparent 60%),linear-gradient(160deg,#3d0a14,#7a1426 60%,#4a0c18)}
.lq-side img{border-radius:50%;background:#fff;padding:3px;box-shadow:0 8px 24px rgba(0,0,0,.3)}
.lq-kick{margin:18px 0 4px;font:600 12px var(--f-mono,monospace);letter-spacing:1.6px;text-transform:uppercase;color:var(--gold)}
.lq-side h2{color:#fff;font-size:30px;margin:0 0 18px}.lq-side ul{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.lq-side li{display:flex;gap:12px;align-items:flex-start;line-height:1.6;font-size:15px;color:rgba(255,255,255,.92)}
.lq-side li svg{flex:none;width:30px;height:30px;padding:6px;border-radius:9px;background:rgba(255,255,255,.12);color:var(--gold)}
.lq-box{padding:30px 34px}
.lq-seg{display:flex;gap:4px;padding:4px;border-radius:12px;background:color-mix(in srgb,var(--ink) 5%,var(--surface));border:1px solid var(--line);margin-bottom:22px}
.lq-seg button{flex:1;padding:10px;border:0;border-radius:9px;background:transparent;color:var(--muted);font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.lq-seg button[aria-selected=true]{background:var(--surface);color:var(--ink);box-shadow:0 2px 10px rgba(0,0,0,.08)}
.lq-box h3{font-size:24px;margin:0 0 4px}.lq-sub{color:var(--muted);margin:0 0 18px;line-height:1.7}
.lq-f{margin-bottom:14px}.lq-f label{display:block;font-weight:700;font-size:15px;margin-bottom:6px}
.lq-in{display:flex;align-items:center;gap:10px;padding:0 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--bg);transition:border-color .15s,box-shadow .15s}
.lq-in:focus-within{border-color:var(--gold);box-shadow:0 0 0 3px color-mix(in srgb,var(--gold) 22%,transparent)}
.lq-in>svg{width:20px;height:20px;flex:none;color:var(--muted)}
.lq-in input{flex:1;min-width:0;border:0!important;outline:0!important;background:transparent!important;color:var(--ink);font:inherit;font-size:16px;padding:13px 0!important;box-shadow:none!important}
.lq-in input::placeholder{color:color-mix(in srgb,var(--muted) 70%,transparent)}
.lq-eye{border:0;background:transparent;color:var(--muted);cursor:pointer;padding:4px;display:grid}.lq-eye svg{width:20px;height:20px}
.lq-hintx{display:block;margin-top:5px;color:var(--muted);font-size:13px}
.lq-2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.lq-go{width:100%;min-height:52px;margin-top:6px;border:0;border-radius:12px;background:linear-gradient(135deg,#e0b13a,#c4911f);color:#1a1206;font:inherit;font-weight:800;font-size:18px;cursor:pointer;box-shadow:0 10px 24px rgba(196,145,31,.35);transition:transform .1s,filter .15s}
.lq-go:hover{filter:brightness(1.05)}.lq-go:active{transform:translateY(1px)}.lq-go[disabled]{opacity:.6;cursor:wait}
.lq-small{color:var(--muted);font-size:14px;line-height:1.7;margin:12px 0 0}.lq-alt{padding-top:14px;border-top:1px solid var(--line);margin-top:18px}
@media (max-width:820px){.lq-login{grid-template-columns:1fr}.lq-box{order:-1}.lq-side{padding:22px}.lq-side ul{grid-template-columns:1fr 1fr;gap:10px}.lq-side li{font-size:13px}.lq-side h2{font-size:24px;margin-bottom:12px}.lq-box{padding:22px 18px}}
@media (max-width:520px){.lq-2{grid-template-columns:1fr;gap:0}.lq-side ul{grid-template-columns:1fr}}
.lq-dash{--ok:#15803d;--okb:color-mix(in srgb,#16a34a 13%,var(--surface));--no:#c62828;--nob:color-mix(in srgb,#dc2626 12%,var(--surface));--wa:#b45309;--wab:color-mix(in srgb,#f59e0b 15%,var(--surface));--bl:#1d4ed8;--blb:color-mix(in srgb,#3b82f6 12%,var(--surface));--sf2:color-mix(in srgb,var(--ink) 4%,var(--surface));display:flex;flex-direction:column;gap:16px;margin:6px 0 30px}
.lq-ic{width:18px;height:18px;flex:none;vertical-align:-3px}
.lq-hero{display:flex;flex-wrap:wrap;gap:18px;justify-content:space-between;align-items:center;padding:22px 26px;border-radius:22px;color:#fff;background:radial-gradient(120% 140% at 100% 0,#a51c35 0,transparent 55%),linear-gradient(120deg,#3d0a14,#7a1426 60%,#561020);box-shadow:0 20px 44px rgba(122,20,38,.25)}
.lq-hl{display:flex;gap:16px;align-items:center;min-width:0}
.lq-av{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;flex:none;background:linear-gradient(135deg,#e7b94f,#c4911f);color:#2a1a00;font:800 22px var(--f-display);box-shadow:0 0 0 4px rgba(255,255,255,.15)}
.lq-hero h2{color:#fff;font-size:28px;margin:2px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.lq-hm{margin:0;color:rgba(255,255,255,.78);font:500 14px var(--f-mono)}
.lq-kick{margin:0;font:600 12px var(--f-mono);letter-spacing:1.4px;text-transform:uppercase;color:var(--gold)}
.lq-vf{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#16a34a}.lq-vf .lq-ic{width:13px;height:13px;stroke-width:3}
.lq-hr{display:flex;gap:12px;align-items:center}
.lq-ring{position:relative;flex:none}.lq-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.lq-ring circle{fill:none;stroke-width:9}.lq-ring .tr{stroke:rgba(255,255,255,.18)}.lq-ring .fg{stroke:var(--gold);stroke-linecap:round;transition:stroke-dashoffset .8s}
.lq-ring>div{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.lq-ring b{font:800 24px var(--f-display);color:#fff}.lq-ring small{font-size:11px;color:rgba(255,255,255,.8)}
.lq-out{width:42px;height:42px;display:grid;place-items:center;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;cursor:pointer;align-self:flex-start}
.lq-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.lq-st{position:relative;padding:16px 16px 14px;border-radius:16px;background:var(--surface);border:1px solid var(--line);box-shadow:0 6px 18px rgba(0,0,0,.04)}
.lq-st .i{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:color-mix(in srgb,var(--gold) 16%,var(--surface));color:color-mix(in srgb,var(--gold) 75%,var(--ink));margin-bottom:10px}
.lq-st p{margin:0;color:var(--muted);font-size:14px}.lq-st b{display:block;font:800 28px/1.15 var(--f-display);margin-top:2px}.lq-st b small{font-size:16px;color:var(--muted)}
.lq-st .s{font-size:13px;color:var(--muted)}
.lq-st.ok .i{background:var(--okb);color:var(--ok)}.lq-st.ok b{color:var(--ok)}.lq-st.warn .i{background:var(--wab);color:var(--wa)}.lq-st.warn b{color:var(--wa)}.lq-st.no .i{background:var(--nob);color:var(--no)}.lq-st.no b{color:var(--no)}
.lq-act{display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:center;padding:20px 22px;border-radius:18px;background:var(--surface);border:1px solid var(--line);box-shadow:0 6px 18px rgba(0,0,0,.04)}
.lq-act.on{border:1.5px solid var(--gold);background:linear-gradient(120deg,color-mix(in srgb,var(--gold) 14%,var(--surface)),var(--surface) 70%);box-shadow:0 14px 34px rgba(196,145,31,.18)}
.lq-act h3{font-size:24px;margin:4px 0}.lq-am{margin:0;color:var(--muted);display:flex;flex-wrap:wrap;gap:6px;align-items:center}.lq-am b{color:var(--ink)}
.lq-ab{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.lq-go.sm{width:auto;min-height:48px;padding:10px 22px;margin:0;display:inline-flex;gap:8px;align-items:center;font-size:17px;text-decoration:none}
.lq-ghost{display:inline-flex;gap:8px;align-items:center;min-height:48px;padding:10px 18px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-weight:700;text-decoration:none}.lq-ghost:hover{border-color:var(--gold)}.lq-ghost .lq-ic{color:#dc2626}
.lq-cols{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:16px;align-items:start}.lq-cols>div,.lq-cols>aside{display:flex;flex-direction:column;gap:16px;min-width:0}
.lq-card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:18px 20px;box-shadow:0 6px 18px rgba(0,0,0,.04)}
.lq-ch{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-bottom:14px}.lq-ch h3{font-size:21px;margin:0}
.lq-cp{display:flex;gap:8px;align-items:center;font:700 13px var(--f-mono);color:var(--muted)}.lq-pb{width:110px;height:8px;border-radius:99px;background:var(--sf2);overflow:hidden}.lq-pb i{display:block;height:100%;background:linear-gradient(90deg,#16a34a,#22c55e);border-radius:99px}
.lq-mut{color:var(--muted);font-size:13px}
.lq-path{display:flex;flex-direction:column;position:relative}
.lq-node{position:relative;display:flex;gap:14px;align-items:flex-start;text-align:start;width:100%;padding:12px 10px;border:0;border-radius:14px;background:transparent;color:var(--ink);font:inherit;cursor:pointer;transition:background .15s}
.lq-node[disabled]{cursor:default}.lq-node:not([disabled]):hover{background:var(--sf2)}
.lq-node:not(:last-child)::after{content:"";position:absolute;inset-inline-start:29px;top:52px;bottom:-12px;width:2px;background:var(--line)}
.lq-node.pass:not(:last-child)::after{background:#16a34a}
.lq-dot{position:relative;z-index:1;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;flex:none;background:var(--sf2);color:var(--muted);border:2px solid var(--line)}
.lq-node.pass .lq-dot{background:#16a34a;border-color:#16a34a;color:#fff}.lq-node.fail .lq-dot,.lq-node.missed .lq-dot{background:#dc2626;border-color:#dc2626;color:#fff}
.lq-node.open .lq-dot,.lq-node.doing .lq-dot{background:var(--gold);border-color:var(--gold);color:#2a1a00;box-shadow:0 0 0 0 rgba(196,145,31,.5);animation:lqp 2s infinite}
@keyframes lqp{70%{box-shadow:0 0 0 12px rgba(196,145,31,0)}100%{box-shadow:0 0 0 0 rgba(196,145,31,0)}}@media (prefers-reduced-motion:reduce){.lq-node .lq-dot{animation:none!important}}
.lq-node.open,.lq-node.doing{background:color-mix(in srgb,var(--gold) 10%,var(--surface));box-shadow:inset 0 0 0 1.5px var(--gold)}
.lq-nb{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.lq-nt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.lq-nt em{font:600 12px var(--f-mono);font-style:normal;letter-spacing:.6px;text-transform:uppercase;color:var(--muted)}
.lq-nb>b{font-size:16px;line-height:1.5}.lq-node.soon .lq-nb>b,.lq-node.unset .lq-nb>b{color:var(--muted)}
.lq-tag{display:inline-flex;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:700;background:var(--sf2);color:var(--muted)}
.lq-tag.pass{background:var(--okb);color:var(--ok)}.lq-tag.fail,.lq-tag.missed{background:var(--nob);color:var(--no)}.lq-tag.open,.lq-tag.doing{background:color-mix(in srgb,var(--gold) 22%,var(--surface));color:color-mix(in srgb,var(--gold) 60%,var(--ink))}.lq-tag.soon{background:var(--blb);color:var(--bl)}
.lq-mbar{height:6px;border-radius:99px;background:var(--sf2);overflow:hidden;max-width:260px}.lq-mbar i{display:block;height:100%;background:#16a34a}.lq-node.fail .lq-mbar i{background:#dc2626}
.lq-nm{display:flex;flex-wrap:wrap;gap:12px;align-items:center;font-size:13px;color:var(--muted)}.lq-nm .lq-ic{width:14px;height:14px}
.lq-sc{font:800 18px var(--f-display);color:var(--ink)}.lq-sc small{font-size:13px;color:var(--muted)}
.lq-ft,.lq-cd,.lq-when{display:inline-flex;gap:4px;align-items:center}.lq-node .lq-cd{color:var(--wa);font-weight:700}
.lq-fin{display:flex;flex-direction:column;gap:12px;padding:22px;border-radius:18px;color:#fff;background:linear-gradient(150deg,#1f2a44,#0f172a);border:1px solid #2b3a5c;box-shadow:0 14px 34px rgba(15,23,42,.3)}
.lq-fin.won{background:linear-gradient(150deg,#7a5a0f,#c4911f 60%,#e7b94f);color:#1a1206;border-color:#e7b94f}
.lq-fi{display:grid;place-items:center;width:54px;height:54px;border-radius:16px;background:rgba(231,185,79,.18);color:var(--gold)}.lq-fi .lq-ic{width:30px;height:30px}.lq-fin.won .lq-fi{background:rgba(255,255,255,.3);color:#1a1206}
.lq-fin h3{font-size:22px;margin:4px 0;color:inherit}.lq-fin p{margin:0;line-height:1.7;opacity:.92}.lq-fin .lq-am{color:inherit;opacity:1;margin-top:8px}.lq-fin .lq-am b{color:inherit}
.lq-fin .lq-kick{color:var(--gold)}.lq-fin.won .lq-kick{color:#3d2a00}
.lq-rev{display:flex;flex-direction:column;gap:8px;max-height:520px;overflow:auto}
.lq-rv{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:12px;border:1px solid var(--line);text-decoration:none;color:var(--ink);transition:border-color .15s}.lq-rv:hover{border-color:var(--gold)}
.lq-rv b{display:block;font-weight:600;font-size:14px;line-height:1.55}.lq-rv small{color:var(--muted);font-size:12px}.lq-rv>span:nth-child(2){flex:1;min-width:0}.lq-rv>.lq-ic{color:#dc2626}
.lq-rt{flex:none;padding:4px 8px;border-radius:8px;background:var(--nob);color:var(--no);font:700 12px var(--f-mono)}
.lq-tw{overflow-x:auto}.lq-tb{width:100%;border-collapse:collapse;font-size:14px}.lq-tb th{text-align:start;padding:8px 10px;color:var(--muted);font:600 12px var(--f-mono);text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid var(--line);white-space:nowrap}
.lq-tb td{padding:10px;border-bottom:1px solid var(--line);vertical-align:middle}.lq-tb td b{display:block}.lq-tb td small{color:var(--muted)}.lq-tb td.n{font:700 14px var(--f-mono);white-space:nowrap}
.lq-grp>summary{cursor:pointer;list-style:none;margin-bottom:0}.lq-grp>summary::-webkit-details-marker{display:none}.lq-grp[open]>summary{margin-bottom:14px}.lq-chev{transition:transform .2s;font-size:14px}.lq-grp[open] .lq-chev{transform:rotate(180deg)}
.lq-rules summary{cursor:pointer;font-weight:700;font-size:17px;display:flex;gap:8px;align-items:center;list-style:none}.lq-rules summary::-webkit-details-marker{display:none}.lq-rules ul{margin:12px 0 0;line-height:1.9}
@media (max-width:1000px){.lq-cols{grid-template-columns:1fr}.lq-stats{grid-template-columns:repeat(2,1fr)}}
@media (max-width:560px){.lq-tb th:nth-child(4),.lq-tb td:nth-child(4),.lq-tb th:nth-child(5),.lq-tb td:nth-child(5){display:none}.lq-hero{padding:18px}.lq-hero h2{font-size:22px}.lq-av{width:52px;height:52px;font-size:18px}.lq-hr{width:100%;justify-content:space-between}.lq-st b{font-size:24px}.lq-act h3{font-size:20px}.lq-ab{width:100%}.lq-ab>*{flex:1;justify-content:center}.lq-card{padding:16px}}
</style>
"""
URL4 = "https://qaziforextips.com/academy-lectures.html"
T4 = "PAM Lecture Quizzes | QFT Academy"
D4 = "Price Action Mastery students: take each lecture's quiz, see where the answer is in the video, and send your result to your teacher."
LD4 = {"@context": "https://schema.org", "@type": "WebPage", "@id": URL4 + "#page", "url": URL4, "name": T4, "description": D4}
MAIN4 = """<main id="top"><section class="wrap ac">
  <div class="ac-topbar"><div class="crumb"><a href="index.html">⟦Home‖ہوم⟧</a> › <a href="academy.html">⟦QFT Academy‖کیو ایف ٹی اکیڈمی⟧</a> › ⟦PAM lecture quizzes‖پی اے ایم لیکچر کوئز⟧</div><div class="qa-lang" role="group" aria-label="Language / زبان"></div></div>
  <h1>⟦PAM Lecture Quizzes‖پی اے ایم لیکچر کوئز⟧</h1>
  <div id="lqApp"><div class="ac-card"><p class="ac-muted">⟦Loading…‖لوڈ ہو رہا ہے…⟧</p></div></div>
</section></main>
"""
open("academy-lectures.html", "w", encoding="utf-8").write(page_head(T4, D4, URL4, "noindex, nofollow", LD4).replace(SBJS, SBJS + LQCSS + '<script src="academy-lectures.js?v=6" defer></script>\n') + L(MAIN4) + foot + FOOTJS)
URL5 = "https://qaziforextips.com/academy-admin.html"
T5 = "Teacher Panel | QFT Academy"
D5 = "Teacher panel for PAM lecture quizzes."
LD5 = {"@context": "https://schema.org", "@type": "WebPage", "@id": URL5 + "#page", "url": URL5, "name": T5, "description": D5}
MAIN5 = """<main id="top"><section class="wrap" style="max-width:1440px;padding-top:6px" dir="ltr" lang="en">
  <div id="adApp"><div class="ac-card"><p class="ac-muted">Loading…</p></div></div>
</section></main>
"""
ADCSS = '<style>\n.adm{--br:#7a1426;--br2:#a51c35;--ok:#15803d;--okb:color-mix(in srgb,#16a34a 14%,var(--surface));--no:#c62828;--nob:color-mix(in srgb,#dc2626 13%,var(--surface));--wa:#b45309;--wab:color-mix(in srgb,#f59e0b 16%,var(--surface));--bl:#1d4ed8;--blb:color-mix(in srgb,#3b82f6 14%,var(--surface));--sf2:color-mix(in srgb,var(--ink) 4%,var(--surface));--r:14px;font-family:var(--f-body);color:var(--ink);padding:18px 0 40px}\n.adm *{box-sizing:border-box}.adm h1,.adm h2,.adm h3,.adm h4{font-family:var(--f-display);letter-spacing:.2px;margin:0}\n.ad-i{width:18px;height:18px;flex:none;vertical-align:-3px}.ad-i.big{width:44px;height:44px;opacity:.35}\n.ad-kicker{font:600 11px/1 var(--f-mono);letter-spacing:1.6px;text-transform:uppercase;color:var(--gold);margin:0 0 4px}\n.ad-mut{color:var(--muted);font-size:14px;margin:4px 0 0}.ad-mut .ad-i{width:14px;height:14px}\n.ad-top{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between;padding:16px 20px;border-radius:18px;background:linear-gradient(120deg,#3d0a14,var(--br) 55%,#5a0f1c);color:#fff;box-shadow:0 18px 40px rgba(122,20,38,.25);margin-bottom:18px}\n.ad-brand{display:flex;gap:12px;align-items:center}.ad-brand img{border-radius:50%;background:#fff;padding:2px}.ad-brand h1{font-size:26px;color:#fff}\n.ad-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}\n.ad-top .ad-sel,.ad-top .ad-code{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);color:#fff}\n.ad-sel{display:inline-flex;align-items:center;gap:8px;padding:6px 6px 6px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);font-size:13px;color:var(--muted)}\n.ad-sel span{font:600 11px var(--f-mono);letter-spacing:1px;text-transform:uppercase}.ad-top .ad-sel span{color:rgba(255,255,255,.75)}\n.ad-sel select{border:0;background:transparent;color:inherit;font:700 15px var(--f-body);padding:4px 6px;cursor:pointer}.ad-top .ad-sel select{color:#fff}.ad-top .ad-sel select option{color:#111}\n.ad-code{display:inline-flex;gap:6px;align-items:center;padding:8px 12px;border-radius:10px;font:600 13px var(--f-mono)}\n.ad-btn{display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:8px 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:600 14px var(--f-body);cursor:pointer;text-decoration:none;transition:background .15s,border-color .15s,transform .1s;white-space:nowrap}\n.ad-btn:hover{border-color:var(--gold)}.ad-btn:active{transform:translateY(1px)}\n.ad-btn.pri{background:var(--br);border-color:var(--br);color:#fff}.ad-btn.pri:hover{background:var(--br2)}\n.ad-btn.danger{color:var(--no);border-color:color-mix(in srgb,var(--no) 40%,var(--line))}.ad-btn.ghost{background:transparent;border-color:transparent}.ad-btn.ghost:hover{background:var(--sf2)}\n.ad-btn.sm{min-height:32px;padding:5px 10px;font-size:13px}.ad-btn.lg{min-height:46px;padding:10px 26px;font-size:16px}\n.ad-btn.wa{background:#25d366;border-color:#25d366;color:#06311a}\n.ad-top .ad-btn{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.25);color:#fff}.ad-top .ad-btn:hover{background:rgba(255,255,255,.22)}\n.ad-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:18px}\n.ad-kpi{display:flex;gap:12px;align-items:flex-start;padding:16px;border-radius:var(--r);background:var(--surface);border:1px solid var(--line);box-shadow:0 6px 18px rgba(0,0,0,.04)}\n.ad-kic{display:grid;place-items:center;width:40px;height:40px;border-radius:11px;background:color-mix(in srgb,var(--br) 12%,var(--surface));color:var(--br);flex:none}\n.ad-kpi.ok .ad-kic{background:var(--okb);color:var(--ok)}.ad-kpi.warn .ad-kic{background:var(--wab);color:var(--wa)}.ad-kpi.gold .ad-kic{background:color-mix(in srgb,var(--gold) 20%,var(--surface));color:var(--gold)}\n.ad-kl{margin:0;font-size:13px;color:var(--muted)}.ad-kv{margin:2px 0 0;font:700 28px/1.1 var(--f-display)}.ad-ks{margin:3px 0 0;font-size:12px;color:var(--muted)}\n.ad-open{display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:center;padding:16px 18px;border-radius:var(--r);border:1px solid color-mix(in srgb,var(--ok) 40%,var(--line));background:var(--okb);margin-bottom:18px}\n.ad-open-l{display:flex;gap:12px;align-items:flex-start}.ad-open h3{font-size:20px}\n.ad-live{width:12px;height:12px;border-radius:50%;background:#16a34a;margin-top:4px;box-shadow:0 0 0 0 rgba(22,163,74,.6);animation:adp 1.8s infinite}\n@keyframes adp{70%{box-shadow:0 0 0 10px rgba(22,163,74,0)}100%{box-shadow:0 0 0 0 rgba(22,163,74,0)}}\n@media (prefers-reduced-motion:reduce){.ad-live{animation:none}}\n.ad-open-r{display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:260px}.ad-open-r p{margin:0;font-size:14px}\n.ad-prog{flex:1 1 140px;height:10px;border-radius:99px;background:color-mix(in srgb,var(--ink) 10%,transparent);overflow:hidden}.ad-prog span{display:block;height:100%;background:var(--ok);border-radius:99px}\n.ad-tabs{display:flex;gap:4px;padding:4px;border-radius:12px;background:var(--sf2);border:1px solid var(--line);width:max-content;max-width:100%;overflow-x:auto;margin-bottom:14px}\n.ad-tabs button{display:inline-flex;gap:8px;align-items:center;padding:9px 16px;border-radius:9px;border:0;background:transparent;color:var(--muted);font:600 15px var(--f-body);cursor:pointer;white-space:nowrap}\n.ad-tabs button[aria-selected=true]{background:var(--surface);color:var(--ink);box-shadow:0 2px 8px rgba(0,0,0,.08)}.ad-tabs button[aria-selected=true] .ad-i{color:var(--br)}\n.ad-card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:18px;margin-bottom:14px;box-shadow:0 6px 18px rgba(0,0,0,.04)}\n.ad-card h3{font-size:19px;display:flex;gap:8px;align-items:center}.ad-card h4{font-size:17px;margin-top:18px}\n.ad-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}\n.ad-search{flex:1 1 260px;display:flex;align-items:center;gap:8px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--muted)}\n.ad-search input{flex:1;border:0;background:transparent;color:var(--ink);font:15px var(--f-body);padding:10px 0;outline:none;min-width:0}.ad-search:focus-within{border-color:var(--gold)}\n.ad-chips{display:flex;flex-wrap:wrap;gap:6px}.ad-chips button{padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--muted);font:600 13px var(--f-body);cursor:pointer}\n.ad-chips button span{display:inline-block;min-width:20px;padding:0 6px;margin-left:4px;border-radius:99px;background:var(--sf2);font-size:12px}\n.ad-chips button[aria-pressed=true]{background:var(--ink);color:var(--surface);border-color:var(--ink)}.ad-chips button[aria-pressed=true] span{background:rgba(255,255,255,.2)}\n.ad-tw{overflow:auto;border:1px solid var(--line);border-radius:12px;max-height:70vh}\n.ad-t{border-collapse:separate;border-spacing:0;width:100%;font-size:14px}\n.ad-t th{position:sticky;top:0;z-index:2;background:var(--sf2);color:var(--muted);font:600 12px var(--f-mono);text-transform:uppercase;letter-spacing:.6px;padding:8px 6px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}\n.ad-t tr.ad-gr+tr th{top:31px}.ad-t th.stk{text-align:start;padding-left:14px}\n.ad-t td{padding:6px;border-bottom:1px solid var(--line);text-align:center;vertical-align:middle;white-space:nowrap}.ad-t tbody tr:hover td{background:color-mix(in srgb,var(--gold) 6%,var(--surface))}\n.ad-t .stk{position:sticky;left:0;z-index:1;background:var(--surface);text-align:start;min-width:230px;box-shadow:1px 0 0 var(--line)}.ad-t thead .stk{z-index:3;background:var(--sf2)}\n.ad-gh{border-left:1px solid var(--line)}.ad-gh.basic{color:#2563eb}.ad-gh.advance{color:var(--br)}.ad-gh.strategy{color:#7c3aed}.ad-gh.final{color:var(--gold)}\n.ad-t tr.blk td{opacity:.5}\n.ad-who{display:flex;gap:10px;align-items:center;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:4px 8px;text-align:start;width:100%}\n.ad-who b{display:flex;gap:4px;align-items:center;font-size:15px}.ad-who small{display:block;color:var(--muted);font-size:12px}.ad-who:hover b{color:var(--br)}\n.ad-av{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;flex:none;font:700 13px var(--f-body);color:#fff;background:hsl(var(--h) 45% 42%)}.ad-av.lg{width:56px;height:56px;font-size:19px}\n.ad-vf{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:var(--ok);color:#fff}.ad-vf .ad-i{width:11px;height:11px;stroke-width:3}\n.ad-c span{display:inline-grid;place-items:center;min-width:36px;height:28px;padding:0 6px;border-radius:7px;font:700 13px var(--f-mono)}\n.ad-c.pass span{background:var(--okb);color:var(--ok)}.ad-c.fail span,.ad-c.missed span{background:var(--nob);color:var(--no)}.ad-c.working span{background:var(--wab);color:var(--wa)}.ad-c.pending span{background:var(--blb);color:var(--bl)}\n.ad-c.none span{background:repeating-linear-gradient(45deg,transparent 0 4px,color-mix(in srgb,var(--ink) 6%,transparent) 4px 8px);min-width:36px}\n.ad-pill{display:inline-flex;gap:5px;align-items:center;padding:4px 10px;border-radius:99px;font:600 12px var(--f-body);white-space:nowrap;text-decoration:none}.ad-pill .ad-i{width:13px;height:13px}\n.ad-pill.green{background:var(--okb);color:var(--ok)}.ad-pill.red{background:var(--nob);color:var(--no)}.ad-pill.gray{background:var(--sf2);color:var(--muted)}.ad-pill.blue{background:var(--blb);color:var(--bl)}.ad-pill.dark{background:color-mix(in srgb,var(--ink) 12%,var(--surface));color:var(--ink)}\n.ad-pill.gold{background:color-mix(in srgb,var(--gold) 22%,var(--surface));color:color-mix(in srgb,var(--gold) 70%,var(--ink))}\n.ad-fails{display:block;color:var(--no);font-size:11px;margin-top:3px}\n.ad-legend{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;font-size:12px;color:var(--muted)}.ad-legend i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:5px}\n.ad-legend .pass{background:var(--okb);border:1px solid var(--ok)}.ad-legend .fail{background:var(--nob);border:1px solid var(--no)}.ad-legend .missed{background:var(--nob)}.ad-legend .working{background:var(--wab);border:1px solid var(--wa)}.ad-legend .pending{background:var(--blb);border:1px solid var(--bl)}.ad-legend .none{border:1px dashed var(--line)}\n.ad-empty{text-align:center;padding:40px 16px;color:var(--muted)}.ad-empty h3{justify-content:center;color:var(--ink);margin:10px 0 6px}.ad-empty p{max-width:520px;margin:0 auto;line-height:1.6}\n.ad-qf{display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:flex-end;background:linear-gradient(135deg,color-mix(in srgb,var(--gold) 12%,var(--surface)),var(--surface))}\n.ad-qf-f{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.ad-qf-f label{display:flex;flex-direction:column;gap:4px;font:600 12px var(--f-mono);color:var(--muted);text-transform:uppercase;letter-spacing:.5px}\n.adm input[type=date],.adm input[type=time],.adm input[type=datetime-local],.adm input[type=number],.adm .ad-qf-f select{min-height:38px;padding:6px 10px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--ink);font:14px var(--f-body)}\n.ad-qf-f .ad-chk{flex-direction:row;align-items:center;gap:6px;text-transform:none;font:14px var(--f-body);padding-bottom:9px}\n.ad-sh{padding-left:10px;border-left:4px solid var(--line);margin-bottom:10px}.ad-sh.basic{border-color:#2563eb}.ad-sh.advance{border-color:var(--br)}.ad-sh.strategy{border-color:#7c3aed}.ad-sh.final{border-color:var(--gold)}.ad-sh .ad-mut{font:500 13px var(--f-body);margin:0 0 0 6px}\n.ad-sched{display:flex;flex-direction:column}\n.ad-row-s{display:grid;grid-template-columns:52px minmax(200px,1fr) 96px 200px 84px 96px;gap:10px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--line)}.ad-row-s:last-child{border-bottom:0}\n.ad-row-s.open{background:var(--okb);border-radius:10px;padding:10px}\n.ad-num{display:grid;place-items:center;height:34px;border-radius:9px;background:var(--sf2);font:700 13px var(--f-mono)}\n.ad-lt b{display:block;font-size:15px}.ad-lt small{color:var(--muted);font-size:12px}.ad-lt a{color:var(--br);text-decoration:none}.ad-lt .ad-i{width:11px;height:11px;vertical-align:-1px}\n.ad-h{display:flex;align-items:center;gap:4px;color:var(--muted);font-size:13px}.ad-h input{width:62px}\n.ad-acts{display:flex;gap:6px;align-items:center}.ad-acts.wrap{flex-wrap:wrap;margin:14px 0}\n.ad-split{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;margin:6px 0 12px}\n.ad-sp{padding:12px;border-radius:12px;background:var(--sf2);text-align:center}.ad-sp b{display:block;font:700 26px var(--f-display)}.ad-sp span{font-size:12px;color:var(--muted)}\n.ad-sp.pass b{color:var(--ok)}.ad-sp.fail b,.ad-sp.missed b{color:var(--no)}.ad-sp.working b{color:var(--wa)}.ad-sp.pending b{color:var(--bl)}.ad-sp.avg b{color:var(--br)}\n.ad-stack{display:flex;height:12px;border-radius:99px;overflow:hidden;background:var(--sf2)}.ad-stack span{height:100%}\n.ad-stack .pass{background:#16a34a}.ad-stack .fail{background:#dc2626}.ad-stack .missed{background:#f87171}.ad-stack .working{background:#f59e0b}.ad-stack .pending{background:#60a5fa}\n.ad-qs{display:flex;flex-direction:column;gap:10px;margin-top:10px}.ad-q{display:flex;gap:12px;padding:12px;border:1px solid var(--line);border-radius:12px}\n.ad-qn{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:var(--nob);color:var(--no);font:700 13px var(--f-mono);flex:none}\n.ad-q p{margin:0 0 8px;line-height:1.5}.ad-q small{color:var(--muted)}.ad-q>div{flex:1}\n.ad-qbar{height:8px;border-radius:99px;background:var(--sf2);overflow:hidden;margin-bottom:5px}.ad-qbar span{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#dc2626)}\n.ad-drawer{position:fixed;inset:0;z-index:1000}.ad-scrim{position:absolute;inset:0;background:rgba(10,12,20,.45);opacity:0;transition:opacity .2s}\n.ad-panel{position:absolute;top:0;right:0;bottom:0;width:min(560px,100%);background:var(--surface);color:var(--ink);overflow-y:auto;padding:24px;box-shadow:-20px 0 50px rgba(0,0,0,.2);transform:translateX(100%);transition:transform .22s ease-out}\n.ad-drawer.on .ad-scrim{opacity:1}.ad-drawer.on .ad-panel{transform:none}\n@media (prefers-reduced-motion:reduce){.ad-panel,.ad-scrim{transition:none}}\n.ad-x{position:absolute;top:14px;right:14px;width:38px;height:38px;display:grid;place-items:center;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}\n.ad-dh{display:flex;gap:14px;align-items:center;margin:4px 48px 16px 0}.ad-dh h2{font-size:24px;display:flex;gap:6px;align-items:center}\n.ad-dl{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}.ad-dl div{padding:10px 12px;border-radius:10px;background:var(--sf2)}.ad-dl dt{font:600 11px var(--f-mono);text-transform:uppercase;letter-spacing:.6px;color:var(--muted)}.ad-dl dd{margin:3px 0 0;font-weight:600;word-break:break-word}.ad-dl a{color:var(--br)}\n.ad-status{display:flex;flex-wrap:wrap;gap:6px}.ad-warn{color:var(--no);font-size:14px}\n.ad-panel h3{font-size:19px;margin:18px 0 10px}\n.ad-att{border:1px solid var(--line);border-radius:12px;margin-bottom:8px;overflow:hidden}.ad-att summary{display:flex;gap:12px;align-items:center;padding:10px 12px;cursor:pointer;list-style:none}.ad-att summary::-webkit-details-marker{display:none}\n.ad-at{flex:1;min-width:0}.ad-at b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ad-at small{color:var(--muted);font-size:12px}\n.ad-ring{--c:var(--ok);display:grid;place-items:center;width:44px;height:44px;border-radius:50%;flex:none;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--sf2) 0)}.ad-ring b{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--surface);font:700 12px var(--f-mono)}\n.ad-ring.no{--c:var(--no)}.ad-ring.wip{--c:var(--wa)}\n.ad-att ol{margin:0;padding:6px 16px 12px 36px;border-top:1px solid var(--line);font-size:13px}.ad-att li{padding:6px 0;border-bottom:1px dashed var(--line)}.ad-att li:last-child{border-bottom:0}\n.ad-att li span{display:block}.ad-att li small{color:var(--muted)}.ad-att li.ok::marker{color:var(--ok)}.ad-att li.no span{color:var(--no)}.ad-att li.half span{color:var(--wa)}\n.ad-rem{display:flex;flex-direction:column;gap:8px;margin-top:12px}.ad-rr{display:flex;gap:10px;align-items:center;padding:8px 10px;border:1px solid var(--line);border-radius:12px}.ad-rr>span:nth-child(2){flex:1}.ad-rr small{display:block;color:var(--muted)}\n.ad-gate{max-width:460px;margin:30px auto;text-align:center;padding:36px 28px;border-radius:22px;background:var(--surface);border:1px solid var(--line);box-shadow:0 24px 60px rgba(122,20,38,.12)}\n.ad-gate img{border-radius:50%;margin-bottom:12px}.ad-gate h1{font-size:32px;margin-bottom:8px}.ad-gate p{color:var(--muted);line-height:1.6;margin:0 0 20px}\n.ad-toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;z-index:1100;max-width:min(520px,calc(100% - 32px));padding:12px 18px;border-radius:12px;color:#fff;font:600 14px var(--f-body);box-shadow:0 12px 30px rgba(0,0,0,.25);transition:opacity .2s,transform .2s}\n.ad-toast.on{opacity:1;transform:translate(-50%,0)}.ad-toast.ok{background:#15803d}.ad-toast.no{background:#b91c1c}\n.adm.ad-busy,#adApp.ad-busy{cursor:progress}\n#qftBot,.qb-btn,.qb-panel,.wa-float,#waFloat{display:none!important}\n.ad-wait{padding:14px 16px;margin-bottom:14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--bl) 35%,var(--line));background:var(--blb)}.ad-wait h4{display:flex;gap:8px;align-items:center;margin:0}.ad-wait .ad-rr{background:var(--surface);margin-top:8px}\n.ad-ctl{display:flex;flex-direction:column;gap:6px}.ad-cr{display:flex;gap:10px;align-items:center;padding:8px;border:1px solid var(--line);border-radius:10px}.ad-cr .ad-num{width:52px;flex:none}.ad-ct{flex:1;min-width:0}.ad-ct b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ad-ct small{font-size:12px;color:var(--muted)}.ad-ct .ad-c span{min-width:0;height:auto;padding:1px 7px;font:600 11px var(--f-body)}.ad-cr .ad-btn.sm{min-height:30px;padding:4px 9px}\n.ad-c.ovr span{outline:2px solid currentColor;outline-offset:-2px}.ad-c.ext span:after{content:"⏱";font-size:10px;margin-left:2px}\n.ad-warn .ad-i{width:15px;height:15px}\n@media (max-width:900px){.ad-row-s{grid-template-columns:46px 1fr auto;grid-template-areas:"n t p" "d d d" "h a a"}.ad-row-s .ad-num{grid-area:n}.ad-row-s .ad-lt{grid-area:t}.ad-row-s .ad-pill{grid-area:p}.ad-row-s input[type=datetime-local]{grid-area:d;width:100%}.ad-row-s .ad-h{grid-area:h}.ad-row-s .ad-acts{grid-area:a;justify-content:flex-end}}\n@media (max-width:600px){.adm{padding-top:8px}.ad-kpis{grid-template-columns:1fr 1fr;gap:8px}.ad-kpi{padding:12px;gap:8px}.ad-kic{width:32px;height:32px}.ad-kpi:last-child{grid-column:1/-1}.ad-top{padding:14px}.ad-brand h1{font-size:22px}.ad-kv{font-size:24px}.ad-dl{grid-template-columns:1fr}.ad-t .stk{min-width:180px}.ad-panel{padding:18px}}\n</style>\n'
open("academy-admin.html", "w", encoding="utf-8").write(page_head(T5, D5, URL5, "noindex, nofollow", LD5).replace(SBJS, SBJS + ADCSS + '<script src="academy-admin.js?v=5" defer></script>\n') + MAIN5 + foot + FOOTJS)

print("ok")
