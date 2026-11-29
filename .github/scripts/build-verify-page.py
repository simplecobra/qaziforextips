#!/usr/bin/env python3
"""Builds verify-certificate.html (public SMC certificate checker) from about.html's head/header/footer,
and adds the slim "Verify certificate" bar at the very top of every page (idempotent, marker id="qft-vbar").

Run from the repo root:  python3 .github/scripts/build-verify-page.py
"""
import glob, json, re

SITE = "https://qaziforextips.com"
URL = SITE + "/verify-certificate.html"
TITLE = "Verify SMC Certificate | Qazi Forex Tips Certificate Check"
DESC = ("Check if a Qazi Forex Tips SMC course certificate is genuine. Paste the verification link or enter the "
        "name, date, score and certificate ID to verify it in seconds.")

LD = [
    {"@context": "https://schema.org", "@type": "WebPage", "@id": URL + "#page", "url": URL, "name": TITLE,
     "description": DESC, "inLanguage": "en",
     "isPartOf": {"@type": "WebSite", "name": "Qazi Forex Tips", "url": SITE + "/"},
     "about": {"@type": "Course", "name": "SMC Course (Smart Money Concepts) in Urdu & English",
               "url": SITE + "/smc-course.html",
               "provider": {"@type": "Organization", "name": "Qazi Forex Tips", "url": SITE + "/"}}},
    {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
        {"@type": "ListItem", "position": 2, "name": "SMC Course", "item": SITE + "/smc-course.html"},
        {"@type": "ListItem", "position": 3, "name": "Verify certificate", "item": URL}]},
    {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": "How do I verify a Qazi Forex Tips certificate?",
         "acceptedAnswer": {"@type": "Answer", "text": "Ask the student for the verification link printed with the certificate and paste it on this page, or type the name, date, final exam score and certificate ID exactly as written on the certificate. The page shows Valid if the details match the ID."}},
        {"@type": "Question", "name": "What does Invalid mean?",
         "acceptedAnswer": {"@type": "Answer", "text": "The name, date, score or ID was changed or typed wrongly. Check the spelling and the date first; if it is still Invalid, the certificate details have been altered."}},
        {"@type": "Question", "name": "Is the SMC certificate a licence?",
         "acceptedAnswer": {"@type": "Answer", "text": "No. It is a free educational certificate of completion from Qazi Forex Tips, given after all 38 lesson quizzes and an 80% score in the 40-question final exam. It is not a degree, licence or regulatory qualification."}}]}]

MAIN = r"""<main id="top">
<style>
.vc{padding:46px 0 70px}
.vc .wrap{max-width:820px}
.vc .crumb{font-size:14px;color:var(--muted);margin-bottom:14px}
.vc .crumb a{color:inherit}
.vc h1{font:800 clamp(30px,5vw,46px)/1.08 var(--f-head,inherit);margin:0 0 10px}
.vc .ur{font-family:'Noto Nastaliq Urdu',serif;direction:rtl;font-size:20px;line-height:2.1;margin:0 0 6px;color:var(--muted)}
.vc .lead{font-size:18px;color:var(--muted);margin:0 0 26px}
.vc-card{background:var(--surface,#fff);border:1px solid var(--line);border-radius:18px;padding:22px;margin:0 0 18px;box-shadow:0 10px 30px rgba(122,20,38,.07)}
.vc-card h2{font-size:21px;margin:0 0 6px}
.vc-card p.s{margin:0 0 14px;color:var(--muted);font-size:15px}
.vc label{display:block;font-weight:600;font-size:14px;margin:12px 0 5px}
.vc input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg,#fff);color:var(--ink);font:inherit;font-size:16px}
.vc .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
@media(max-width:600px){.vc .g2{grid-template-columns:1fr}}
.vc .go{margin-top:16px;border:0;cursor:pointer}
.vc-res{border-radius:16px;padding:18px 20px;margin:0 0 18px;border:1px solid var(--line)}
.vc-res.ok{background:rgba(34,165,107,.10);border-color:rgba(34,165,107,.5)}
.vc-res.no{background:rgba(229,83,95,.09);border-color:rgba(229,83,95,.45)}
.vc-res h2{margin:0 0 8px;font-size:22px}
.vc-res dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 16px;margin:10px 0 0}
.vc-res dt{color:var(--muted)}
.vc-res dd{margin:0;font-weight:600;word-break:break-word}
.vc .steps{margin:0;padding-left:20px;color:var(--muted)}
.vc .steps li{margin:6px 0}
.vc .note{font-size:14px;color:var(--muted)}
.vc .faq details{border-top:1px solid var(--line);padding:12px 0}
.vc .faq summary{cursor:pointer;font-weight:600}
</style>
<section class="vc"><div class="wrap">
  <div class="crumb"><a href="index.html">Home</a> › <a href="smc-course.html">SMC Course</a> › Verify certificate</div>
  <h1>Verify a Qazi Forex Tips Certificate</h1>
  <p class="ur" lang="ur">سرٹیفکیٹ اصلی ہے یا نہیں؟ یہاں چیک کریں۔ ویری فکیشن لنک پیسٹ کریں یا سرٹیفکیٹ کی تفصیل لکھیں۔</p>
  <p class="lead">Anyone can check here whether an SMC course certificate is genuine: a student, an employer, a prop firm or a group member. No sign-up needed.</p>

  <div class="vc-res" id="vcRes" hidden aria-live="polite"></div>

  <div class="vc-card">
    <h2>Option 1: paste the verification link</h2>
    <p class="s">Every certificate comes with a verification link. Ask the student for it and paste it below.</p>
    <label for="vcLink">Verification link</label>
    <input id="vcLink" type="url" inputmode="url" autocomplete="off" placeholder="https://qaziforextips.com/smc-certificate-en.html?v=...">
    <button class="btn gold go" id="vcLinkBtn" type="button">Verify link</button>
  </div>

  <div class="vc-card">
    <h2>Option 2: type the certificate details</h2>
    <p class="s">Only have the certificate image? Type the details exactly as they appear on it.</p>
    <div class="g2">
      <div><label for="vcName">Name on certificate</label><input id="vcName" autocomplete="off" placeholder="e.g. Ali Raza"></div>
      <div><label for="vcId">Certificate ID</label><input id="vcId" autocomplete="off" placeholder="QFT-SMC-XXXXXXXXXXXX" style="text-transform:uppercase"></div>
      <div><label for="vcDate">Date on certificate</label><input id="vcDate" type="date"></div>
      <div><label for="vcScore">Final exam score (%)</label><input id="vcScore" type="number" min="0" max="100" inputmode="numeric" placeholder="e.g. 85"></div>
    </div>
    <button class="btn gold go" id="vcFormBtn" type="button">Verify details</button>
  </div>

  <div class="vc-card">
    <h2>How the check works</h2>
    <ol class="steps">
      <li>The certificate ID is made from the student's name, the date and the final exam score.</li>
      <li><b>Valid</b> means the name, date and score match the ID: nothing on the certificate was changed.</li>
      <li><b>Invalid</b> means a detail was changed or typed wrongly. Check the spelling and date first.</li>
      <li>To earn a certificate, a student passes all 38 lesson quizzes (70%+) and the 40-question final exam (80%+).</li>
    </ol>
    <p class="note">This is a free educational certificate of completion from Qazi Forex Tips, not a degree, licence or regulatory qualification. Want one yourself? <a href="smc-course.html">Start the free SMC course</a> or go to the <a href="smc-certificate-en.html">final exam and certificate page</a> (<a href="smc-certificate.html">اردو</a>).</p>
  </div>

  <div class="vc-card faq">
    <h2>Questions</h2>
    <details><summary>How do I verify a Qazi Forex Tips certificate?</summary><p>Paste the verification link, or type the name, date, score and ID exactly as written on the certificate, then press Verify.</p></details>
    <details><summary>What does Invalid mean?</summary><p>One of the details was changed or typed wrongly. Names are not case-sensitive, but spelling, the date and the score must match.</p></details>
    <details><summary>Is the certificate a licence?</summary><p>No. It shows the student studied all 38 SMC lessons and passed the final exam. It is not a licence or regulatory qualification.</p></details>
    <details><summary>Something looks wrong?</summary><p>Send the certificate to Dr. Qazi's team on WhatsApp +92-323-6700010 and we will check it.</p></details>
  </div>
</div></section>
<script>
(function(){
function h32(str,seed){var h=seed>>>0;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function cid(n,d,sc){var k=String(n).trim().toLowerCase()+'|'+d+'|'+sc+'|qft-smc-2026';var a=h32(k,2166136261).toString(36),b=h32(k,3735928559).toString(36);return ('QFT-SMC-'+(a+b).toUpperCase()).slice(0,20)}
function b64d(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';return JSON.parse(decodeURIComponent(escape(atob(t))))}
function nice(d){var p=String(d).split('-');if(p.length!==3)return d;return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}
var R=document.getElementById('vcRes');
function show(ok,o,msg){R.hidden=false;R.className='vc-res '+(ok?'ok':'no');R.innerHTML='';
 var h=document.createElement('h2');h.textContent=ok?'✓ Valid certificate':'✗ Not valid';R.appendChild(h);
 var p=document.createElement('p');p.textContent=msg;R.appendChild(p);
 if(o){var dl=document.createElement('dl');[['Name',o.n],['Date',nice(o.d)],['Final exam',o.s+'%'],['Certificate ID',o.i]].forEach(function(r){var dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=r[0];dd.textContent=r[1];dl.appendChild(dt);dl.appendChild(dd)});R.appendChild(dl)}
 R.scrollIntoView({behavior:'smooth',block:'start'})}
var OK='These details match the certificate ID. The certificate was issued by the Qazi Forex Tips SMC course page and nothing on it was changed.';
var BAD='The details and the certificate ID do not match. A detail may have been changed or typed wrongly.';
function checkToken(t){try{var o=b64d(t);if(!o||!o.n||!o.d||o.s==null||!o.i)throw 0;show(o.i===cid(o.n,o.d,o.s),o,o.i===cid(o.n,o.d,o.s)?OK:BAD)}catch(e){show(false,null,'This is not a valid verification link. Copy the full link again from the student.')}}
function tokenFrom(s){s=String(s||'').trim();var m=s.match(/[?&]v=([A-Za-z0-9_\-]+)/);if(m)return m[1];if(/^[A-Za-z0-9_\-]{20,}$/.test(s))return s;return null}
document.getElementById('vcLinkBtn').addEventListener('click',function(){var t=tokenFrom(document.getElementById('vcLink').value);if(!t){show(false,null,'Paste the full verification link (it contains "?v=").');return}checkToken(t)});
document.getElementById('vcFormBtn').addEventListener('click',function(){
 var n=document.getElementById('vcName').value.replace(/\s+/g,' ').trim(),i=document.getElementById('vcId').value.trim().toUpperCase(),d=document.getElementById('vcDate').value,s=document.getElementById('vcScore').value.trim();
 if(n.length<2||!i||!d||s===''){show(false,null,'Fill in all four fields: name, certificate ID, date and score.');return}
 var sc=parseInt(s,10),o={n:n,d:d,s:sc,i:i},ok=cid(n,d,sc)===i;show(ok,o,ok?OK:BAD)});
var q=new URLSearchParams(location.search).get('v');if(q){document.getElementById('vcLink').value=location.href;checkToken(q)}
})();
</script>
</main>"""

BAR_CSS = ('<style id="qft-vbar-css">.qft-vbar{background:#1a1214;color:#f3e6c4;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;'
           'text-align:center;padding:7px 12px;position:relative;z-index:60}.qft-vbar a{color:#ffd76a;text-decoration:none;'
           'border:1px solid rgba(255,215,106,.55);border-radius:999px;padding:3px 11px;margin-left:8px;display:inline-block}'
           '.qft-vbar a:hover{background:#ffd76a;color:#1a1214}@media(max-width:520px){.qft-vbar span{display:none}.qft-vbar a{margin-left:0}}'
           '@media print{.qft-vbar{display:none}}</style>')
BAR = ('<div class="qft-vbar" id="qft-vbar"><span>🎓 Got a Qazi Forex Tips certificate?</span>'
       '<a href="/verify-certificate.html">✓ Verify Certificate</a></div>')
SKIP = {"google7ace57b56453d67a.html"}


def build_page():
    s = open("about.html", encoding="utf-8").read()
    head_end = s.find("</head>")
    head = s[:head_end]
    head = re.sub(r"<title>.*?</title>", "<title>" + TITLE + "</title>", head, count=1, flags=re.S)
    for name in ("description",):
        head = re.sub(r'<meta name="%s" content="[^"]*">' % name, '<meta name="%s" content="%s">' % (name, DESC), head, count=1)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % URL, head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % TITLE, head, count=1)
    head = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % DESC, head, count=1)
    head = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="%s">' % URL, head, count=1)
    lds = re.findall(r'<script type="application/ld\+json">.*?</script>', head, flags=re.S)
    newld = '<script type="application/ld+json">' + json.dumps(LD, ensure_ascii=False) + '</script>'
    if lds:
        head = head.replace(lds[0], newld, 1)
        for x in lds[1:]:
            head = head.replace(x, "", 1)
    else:
        head = head.replace("</title>", "</title>\n" + newld, 1)
    rest = s[head_end:]
    i, j = rest.find("<main"), rest.find("</main>") + len("</main>")
    rest = rest[:i] + MAIN + rest[j:]
    # header brand links home on this page
    rest = rest.replace('<a class="brand" href="#top">', '<a class="brand" href="index.html">', 1)
    open("verify-certificate.html", "w", encoding="utf-8").write(head + rest)


def add_bar(h):
    if 'id="qft-vbar"' in h or "<body" not in h:
        return h
    if 'id="qft-vbar-css"' not in h and "</head>" in h:
        h = h.replace("</head>", BAR_CSS + "\n</head>", 1)
    return re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + BAR, h, count=1)


if __name__ == "__main__":
    build_page()
    n = 0
    for f in sorted(glob.glob("*.html")):
        if f in SKIP:
            continue
        s = open(f, encoding="utf-8").read()
        t = add_bar(s)
        if t != s:
            open(f, "w", encoding="utf-8").write(t); n += 1
    print("verify page built; bar added to", n, "pages")
