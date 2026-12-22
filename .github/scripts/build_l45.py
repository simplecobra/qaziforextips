"""Build Lesson 4.5 page (is forex legal in Pakistan and India) from the Lesson 4.4 page.
Run from the repo root: python3 .github/scripts/build_l45.py VID LEN DATE "DATE HUMAN"
"""
import re, json, html, sys
SRC = 'lesson-forex-deposit-withdrawal-same-method-rule.html'
OLDURL = 'https://qaziforextips.com/' + SRC
OUT = 'lesson-is-forex-legal-in-pakistan-and-india.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]; DATEH = sys.argv[4]
m_, s_ = LEN.split(':'); DUR = f'PT{int(m_)}M{int(s_)}S'
TS = DATE + 'T19:00:00+05:00'
YT_TITLE = 'Is Forex Trading Legal in Pakistan & India? | Trading Laws Explained in Urdu/Hindi | Lesson 4.5'
TITLE_T = 'Is Forex Legal in Pakistan and India? SBP, SECP, RBI Rules'
TITLE = TITLE_T
DESC = 'Is forex legal in Pakistan and India? What SBP, SECP, RBI and SEBI actually say, the legal route (PMEX, NSE, BSE), penalties and 4 steps to check any app.'
H1 = 'Is forex legal in Pakistan and India? What SBP, SECP, RBI and SEBI say (Lesson 4.5)'
HERO = 'img/forex-basics/is-forex-legal-in-pakistan-and-india-3d-lesson-4-5'
HERO_ALT = '3D gold balance scale with a judge gavel: is forex legal in Pakistan (PMEX, SBP, SECP) and India (NSE, BSE, RBI, SEBI), Lesson 4.5'
NAME = 'Lesson 4.5: Is forex legal in Pakistan and India?'
KEYWORDS = 'is forex legal in pakistan, is forex legal in india, is forex trading legal in pakistan, is forex trading legal in india, forex trading legal or illegal, sbp forex circular, secp warning forex, pmex legal forex pakistan, rbi alert list forex, fema penalty forex, nse currency derivatives, forex pakistan mein legal hai, forex india mein legal hai ya nahi'
CH = [("0:00","Is forex legal? The real question"),("0:24","Lesson 4.5 intro"),("0:48","Market vs local exchange vs offshore broker"),("1:16","Who regulates forex in Pakistan"),("1:34","SBP circular 2022 on offshore forex"),("2:00","Sending money abroad: the real issue"),("2:27","SECP warnings about fake trading apps"),("2:56","Legal route in Pakistan: PMEX"),("3:28","Crypto law (PVARA) does not change forex"),("3:51","Quiz 1"),("4:15","Quiz 1 answer"),("4:24","Who regulates forex in India"),("4:46","LRS and margin money abroad"),("5:09","RBI Alert List"),("5:32","FEMA Section 13 penalty"),("5:55","Legal route in India: NSE and BSE"),("6:26","Quiz 2"),("6:52","Quiz 2 answer"),("7:01","4 steps to check any trading app"),("7:35","Final word"),("7:58","Summary and next module (MT4/MT5)")]
COVERS = ["Three different things people mix up: the forex market, a local exchange, an offshore broker",
 "Pakistan: the State Bank circular of May 2022 (FERA 1947) and what it tells banks",
 "SECP warnings about fake trading apps, and the legal route: PMEX and the Sahulat Account",
 "Why Pakistan's Virtual Assets Act 2026 (PVARA) does not make offshore forex legal",
 "India: FEMA 1999, the LRS rule on margin money, and the RBI Alert List",
 "FEMA Section 13: how big the penalty can be",
 "The legal route in India: NSE and BSE currency derivatives, including EURUSD",
 "4 steps to check any trading app or WhatsApp group yourself (free checker below)"]
TAKES = ["The forex market is legitimate; the law looks at where you send your money.", "Pakistan: PMEX. India: NSE and BSE.", "Anyone who promises guaranteed profit is not legitimate in any country."]
NOTES = """<p><b>Short answer:</b> the forex market itself is legitimate. In <b>Pakistan</b>, the State Bank says sending money to offshore forex, margin and CFD platforms is prohibited; the regulated route is <b>PMEX</b>. In <b>India</b>, the RBI does not allow margin money to go to overseas brokers; the legal route is currency derivatives on <b>NSE and BSE</b> through a SEBI-registered broker.</p><p><small>This page is general information as of December 2026, not legal advice. Laws change: check the official websites linked below, and ask a lawyer before a big decision.</small></p>
<h2>Three things people mix up</h2><table><tr><th></th><th>What it is</th><th>How the law sees it</th></tr><tr><td>The forex market</td><td>The global market where banks, companies and governments exchange currencies every day</td><td>Legitimate</td></tr><tr><td>A local exchange</td><td>An exchange approved in your own country (PMEX, NSE, BSE)</td><td>Regulated and allowed, through a registered broker</td></tr><tr><td>An offshore online broker</td><td>A company abroad you send money to from Pakistan or India</td><td>This is where both central banks say no</td></tr></table>
<h2 id="pakistan">Is forex legal in Pakistan?</h2><p>Foreign exchange in Pakistan is controlled by the <b>State Bank of Pakistan (SBP)</b> under the <b>Foreign Exchange Regulation Act (FERA) 1947</b>. Shares, commodities and brokers are regulated by the <b>SECP</b>.</p>
<h3>What the State Bank said in 2022</h3><p>In <a href="https://www.sbp.org.pk/epd/2022/FECL8.htm" target="_blank" rel="noopener">EPD Circular Letter No. 08 of 2022</a> the State Bank wrote to all banks about offshore forex, margin and CFD trading websites and apps that attract Pakistanis through social media ads. For residents of Pakistan, using these platforms is prohibited, and banks were told to stop payments going to them. That is why many Pakistani bank cards simply do not work on broker websites.</p><p>The key point is <b>sending money abroad</b>: FERA does not let a resident send foreign exchange to anyone abroad without the State Bank's permission.</p>
<h3>SECP warnings about fake trading apps</h3><p>The SECP warned the public several times in 2025 (see its <a href="https://www.secp.gov.pk/media-center/press-releases/" target="_blank" rel="noopener">press releases</a>). The pattern is the same: guaranteed profit, fake profit on a dashboard, a real broker's name stolen, and people pulled in through WhatsApp groups and AI-made ads. Learn the red flags in <a href="lesson-forex-scams-signal-groups.html">Lesson 0.3: forex scams and signal groups</a>.</p>
<h3>The legal route in Pakistan: PMEX</h3><p>The <b>Pakistan Mercantile Exchange (PMEX)</b> is the futures exchange licensed by the SECP. Gold, currencies and other commodities trade there. You open an account only through a broker on the official <a href="https://www.pmex.com.pk/pmex-broker/" target="_blank" rel="noopener">PMEX registered broker list</a>. Since April 2026 there is also a <b>Sahulat Account</b> that opens online with a CNIC.</p>
<h3>Does the new crypto law change this?</h3><p>No. The <b>Virtual Assets Act 2026</b> created PVARA, which licenses crypto companies. It is a crypto law: it did not cancel the State Bank's forex circular, so sending money through crypto does not solve the offshore-broker problem.</p>
<h2 id="india">Is forex legal in India?</h2><p>India's law is the <b>Foreign Exchange Management Act (FEMA) 1999</b>, run by the <b>Reserve Bank of India (RBI)</b>. Exchanges and brokers are regulated by <b>SEBI</b>.</p>
<h3>LRS does not cover margin money</h3><p>Under the <b>Liberalised Remittance Scheme (LRS)</b> people can send money abroad for things like education, medical treatment or travel. Sending it as <b>margin to an overseas exchange or broker is not allowed</b>. So the real issue is the same as in Pakistan: sending money abroad to trade.</p>
<h3>The RBI Alert List</h3><p>The <a href="https://rbi.org.in/Scripts/Bs_viewcontent.aspx?Id=4235" target="_blank" rel="noopener">RBI Alert List</a> names platforms that are not authorised to deal in forex or run electronic trading platforms in India. Seven names were added in November 2025 and it now has more than 90. The RBI says the list is not complete, so <b>a name missing from the list is not automatically legal</b>.</p>
<h3>FEMA Section 13 penalty</h3><p>The penalty can be up to <b>three times the amount</b> involved, or up to <b>Rs 2 lakh</b> when the amount cannot be quantified.</p>
<h3>The legal route in India: NSE and BSE</h3><p>Through a SEBI-registered broker you can trade currency derivatives on NSE and BSE: four rupee pairs (<b>USDINR, EURINR, GBPINR, JPYINR</b>) and three <a href="https://www.nseindia.com/products-services/currency-derivatives-contact-specification-cross-currency" target="_blank" rel="noopener">cross-currency pairs</a> (<b>EURUSD, GBPUSD, USDJPY</b>). So EURUSD can be traded legally on an exchange inside India.</p>
<h2>Pakistan vs India at a glance</h2><table><tr><th></th><th>Pakistan</th><th>India</th></tr><tr><td>Main law</td><td>FERA 1947</td><td>FEMA 1999</td></tr><tr><td>Central bank</td><td>State Bank (SBP)</td><td>RBI</td></tr><tr><td>Market regulator</td><td>SECP</td><td>SEBI</td></tr><tr><td>Sending margin to an offshore broker</td><td>Prohibited</td><td>Not allowed</td></tr><tr><td>Regulated route</td><td>PMEX, registered broker</td><td>NSE / BSE, SEBI-registered broker</td></tr><tr><td>What to check</td><td>SECP warnings, PMEX broker list</td><td>RBI Alert List, SEBI registration number</td></tr></table>
<h2 id="app-checker">Free checker: 4 questions before you trust a trading app</h2><p>Think of the app, broker or group you use and answer honestly. Nothing is sent or saved.</p>
<div id="qft-lg" style="border:2px solid #2fbf71;border-radius:14px;padding:16px 18px;margin:12px 0;background:rgba(47,191,113,.06)">
<label style="display:block;margin:8px 0">I live in <select id="lg-c"><option value="pk">Pakistan</option><option value="in">India</option></select></label>
<label style="display:block;margin:8px 0"><input type="checkbox" id="lg-a"> <span id="lg-at"></span></label>
<label style="display:block;margin:8px 0"><input type="checkbox" id="lg-b"> I have to send the money outside my country</label>
<label style="display:block;margin:8px 0"><input type="checkbox" id="lg-g"> It promises guaranteed or fixed profit</label>
<label style="display:block;margin:8px 0"><input type="checkbox" id="lg-w"> A WhatsApp/Telegram group or an agent told me to pay</label>
<p id="lg-out" style="font-weight:700;margin:12px 0 0;line-height:1.6"></p></div>
<script>(function(){function e(i){return document.getElementById(i)}function u(){var pk=e('lg-c').value=='pk';e('lg-at').textContent=pk?"I found the broker's name on the official PMEX broker list":"I found the broker's SEBI registration number on the SEBI website";var r=[];if(e('lg-g').checked)r.push('guaranteed profit is a scam sign in every country');if(e('lg-w').checked)r.push('never pay because a group or agent told you to');if(e('lg-b').checked)r.push(pk?'the State Bank prohibits sending money to offshore forex platforms':'the RBI does not allow margin money to be sent to overseas brokers');if(!e('lg-a').checked)r.push(pk?'the broker is not confirmed on the PMEX list':'the SEBI registration is not confirmed');e('lg-out').textContent=r.length?'Stop and check first: '+r.join('; ')+'.':'No red flag in these 4 questions. Still read the latest notice on the '+(pk?'SBP, SECP and PMEX':'RBI and SEBI')+' website before you deposit.'}['lg-c','lg-a','lg-b','lg-g','lg-w'].forEach(function(i){e(i).addEventListener('change',u)});u()})();</script>
<h2>4 steps to check any app or group yourself</h2><ol><li><b>Pakistan:</b> look for the broker on the SECP and PMEX websites.</li><li><b>India:</b> check the RBI Alert List and the SEBI registration number.</li><li><b>Guaranteed profit?</b> Anyone who promises it is not legitimate in any country.</li><li><b>Never send money</b> because a WhatsApp group or an agent told you to.</li></ol>
<h2>Quiz from the video</h2><p><b>1.</b> Which is the SECP-licensed futures exchange in Pakistan where gold and currencies trade: PSX, PMEX or the State Bank? <b>Answer: PMEX.</b> PSX is a stock exchange, and the State Bank is a regulator.</p><p><b>2.</b> Someone in India wants to trade EURUSD legally. What should he do? <b>Answer:</b> take an NSE cross-currency contract through a SEBI-registered broker.</p>
<h2>What this means for learning</h2><p>Learning charts, risk management and backtesting does not need money sent anywhere: a demo account or a replay simulator is enough. See also the longer guide on <a href="guide-forex-trading-in-pakistan-and-india.html">forex trading in Pakistan and India: how to start</a> and <a href="lesson-binary-options-vs-forex.html">Lesson 0.4: binary trading vs forex</a>.</p>
<h2>Today's summary</h2><ul><li>The forex market itself is legitimate.</li><li>Pakistan: the regulated route is PMEX. India: NSE and BSE.</li><li>The State Bank and the RBI both object to offshore platforms, because money is being sent abroad.</li><li>Check every app with the 4 steps.</li></ul><p>Module 4 is complete. Next, Module 5 starts from zero with MT4 and MT5: download, install and your first demo login.</p>
<h2>Practical task</h2><p>Check the app you use today with the 4 steps and write the result in the comments under the video. Never post your account number or password.</p>"""
KHULASA = ["Forex market khud jaiz karobar hai; qanoon yeh dekhta hai ke aap paisa kahan bhej rahe hain.",
 "Pakistan: State Bank ke 2022 ke circular ke mutabiq offshore forex, margin aur CFD platforms par paisa bhejna mana hai (FERA 1947).",
 "Pakistan ka regulated raasta PMEX hai, SECP ke tehat, registered broker ke zariye.",
 "Virtual Assets Act 2026 crypto ka qanoon hai, is se State Bank ka forex circular khatam nahi hua.",
 "India: FEMA 1999 aur LRS ke tehat overseas broker ko margin bhejne ki ijazat nahi.",
 "RBI Alert List mukammal nahi; naam na hona legal hone ka saboot nahi.",
 "India ka legal raasta NSE aur BSE ke currency derivatives hain, EURUSD samet, SEBI-registered broker ke zariye.",
 "Guaranteed profit ka waada karne wala kisi mulk mein sahi nahi."]
FAQ = [("Is forex trading legal in Pakistan?","Trading on the Pakistan Mercantile Exchange (PMEX) through a registered broker is legal and regulated by the SECP. Sending money from Pakistan to offshore forex, margin or CFD platforms is prohibited according to the State Bank's EPD Circular Letter 08 of 2022 under FERA 1947."),
 ("Is forex trading legal in India?","Yes, on recognised exchanges: currency derivatives on NSE and BSE through a SEBI-registered broker. The RBI does not allow residents to send margin money to overseas forex brokers."),
 ("Can I trade EURUSD legally in India?","Yes. NSE and BSE list cross-currency contracts on EURUSD, GBPUSD and USDJPY, along with rupee pairs such as USDINR."),
 ("What is the penalty for illegal forex trading in India?","Under FEMA Section 13 the penalty can be up to three times the sum involved, or up to Rs 2 lakh when the amount cannot be quantified."),
 ("My broker is not on the RBI Alert List. Is it legal?","Not automatically. The RBI says the list is not exhaustive. Check for an RBI authorisation or a SEBI registration instead."),
 ("Why does my Pakistani bank card not work on forex broker websites?","In 2022 the State Bank told banks to stop payments going to offshore forex, margin and CFD trading platforms, so many cards are declined there."),
 ("Did Pakistan's Virtual Assets Act make forex legal?","No. The Virtual Assets Act 2026 and PVARA cover crypto companies. The State Bank's forex circular is still in place."),
 ("کیا پاکستان میں فاریکس لیگل ہے؟","پی میکس پر رجسٹرڈ بروکر کے ذریعے ٹریڈنگ لیگل ہے۔ اسٹیٹ بینک کے مطابق پاکستان سے باہر کے آن لائن فاریکس پلیٹ فارمز پر پیسہ بھیجنا منع ہے۔"),
 ("Forex India mein legal hai ya nahi?","NSE aur BSE par SEBI-registered broker ke zariye currency derivatives legal hain. Overseas broker ko margin bhejne ki RBI ijazat nahi deta.")]
REL = ('<div class="rel"><a href="lesson-forex-deposit-withdrawal-same-method-rule.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/J5AKNtGME30/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.4: Forex deposit and withdrawal (Same Method Rule)</span></a>'
       '<a href="lesson-how-to-check-forex-broker-regulated-safe.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/Dp_UJqjSHxw/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.2: How to check if a forex broker is regulated</span></a>'
       '<a href="lesson-forex-scams-signal-groups.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/xZCN5HUZ_Mk/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 0.3: Forex scams and signal groups</span></a></div>')
RELX = ('<!--RELX--><h3 class="relx-h" style="margin:18px 0 8px;font-size:17px">More on this topic</h3><div class="rel"><a href="guide-forex-trading-in-pakistan-and-india.html"><small>Guide</small><span>Forex trading in Pakistan and India: how to start</span></a>'
        '<a href="guide-forex-brokers-in-pakistan.html"><small>Guide</small><span>Forex brokers in Pakistan: choose a regulated broker</span></a>'
        '<a href="lesson-binary-options-vs-forex.html"><small>Lesson 0.4</small><span>Binary trading vs forex: legal or scam?</span></a></div><!--/RELX-->')
PN = ('<nav class="pn" aria-label="Lessons"><a href="lesson-forex-deposit-withdrawal-same-method-rule.html"><small>‹ Previous lesson</small><b>Forex deposit and withdrawal: Same Method Rule (Lesson 4.4)</b></a>'
      '<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>MT4 vs MT5: download, install and demo login (Lesson 5.1)</b></a></nav>')
LEAD = ("Is forex legal in Pakistan? Is forex legal in India? Lesson 4.5 of Forex Basics: Zero to Hero answers in the regulators' own words: the State Bank circular of 2022, SECP warnings and the PMEX route in Pakistan; "
        "FEMA, the RBI Alert List and the NSE/BSE route in India. Then check any trading app yourself with 4 steps and the free checker on this page.")

def sec(t):
    m, s = t.split(':'); return int(m)*60 + int(s)

s = open(SRC, encoding='utf-8').read()
old_vid = 'J5AKNtGME30'
s = re.sub(r'<title>.*?</title>', f'<title>{TITLE}</title>', s, 1)
D = html.escape(DESC, quote=True); T_ = html.escape(TITLE_T, quote=True)
s = re.sub(r'<meta name="description" content=".*?">\n', f'<meta name="description" content="{D}">\n', s, 1)
s = re.sub(r'<meta property="og:description" content=".*?">\n', f'<meta property="og:description" content="{D}">\n', s, 1)
s = re.sub(r'<meta name="twitter:description" content=".*?">\n', f'<meta name="twitter:description" content="{D}">\n', s, 1)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1)+T_, s, 1)
s = re.sub(r'(<meta name="twitter:title" content=")[^"]*', lambda m: m.group(1)+T_, s, 1)

m = re.search(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
g = json.loads(m.group(1)); L = len(CH); tot = sec(LEN)
for n in g['@graph']:
    t = n.get('@type')
    if t == 'VideoObject':
        n['name'] = YT_TITLE; n['description'] = DESC; n['uploadDate'] = TS; n['duration'] = DUR
        n['hasPart'] = [{"@type":"Clip","name":c[1],"startOffset":sec(c[0]),"endOffset":(sec(CH[i+1][0]) if i+1<L else tot),"url":f"https://www.youtube.com/watch?v={VID}&t={sec(c[0])}s"} for i,c in enumerate(CH)]
    elif t == 'Article':
        n['headline'] = H1; n['description'] = DESC; n['keywords'] = KEYWORDS
        n['image'] = [{"@type":"ImageObject","url":"https://qaziforextips.com/"+HERO+".jpg","width":1200,"height":1200,"caption":HERO_ALT}, f"https://i.ytimg.com/vi/{VID}/maxresdefault.jpg"]
        n['datePublished'] = n['dateModified'] = TS
    elif t == 'FAQPage':
        n['mainEntity'] = [{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ]
    elif t == 'BreadcrumbList':
        n['itemListElement'][-1]['name'] = NAME
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID).replace(OLDURL, URL)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
s = re.sub(r'<span>Lesson 4\.4</span>', '<span>Lesson 4.5</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 4 · Lesson 4.5 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
s = re.sub(r'<p class="ls-lead">.*?</p>', lambda _: f'<p class="ls-lead">{html.escape(LEAD, quote=False)}</p>', s, 1, flags=re.S)
s = re.sub(r'Updated \d+ \w+ 2026', 'Updated '+DATEH, s)
s = s.replace('img/forex-basics/forex-deposit-withdrawal-same-method-rule-3d-lesson-4-4', HERO)
s = re.sub(r'(<figure class="fb-art ls-art3d">.*?width="1200" height=")675(")', r'\g<1>1200\g<2>', s, 1, flags=re.S)
s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', lambda m: m.group(1)+html.escape(HERO_ALT, quote=True), s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+re.escape(VID)+r'\?rel=0" title=")[^"]*', lambda m: m.group(1)+H1+' – video lesson', s, 1)
s = re.sub(r'Watch in Urdu / Hindi · \d+:\d+', 'Watch in Urdu / Hindi · '+LEN, s)
s = re.sub(r'<div class="covers"><h2>In this lesson</h2><ul>.*?</ul>', lambda _: '<div class="covers"><h2>In this lesson</h2><ul>'+''.join(f'<li>{html.escape(c, quote=False)}</li>' for c in COVERS)+'</ul>', s, 1, flags=re.S)
s = re.sub(r'<h2>Video chapters</h2><ul>.*?</ul>', lambda _: '<h2>Video chapters</h2><ul>'+''.join(f'<li><a href="https://www.youtube.com/watch?v={VID}&amp;t={sec(a)}s" target="_blank" rel="noopener">{a}</a> {html.escape(b, quote=False)}</li>' for a,b in CH)+'</ul>', s, 1, flags=re.S)
i = s.index('<h2>Lesson notes</h2>')+len('<h2>Lesson notes</h2>'); j = s.index('    <div class="urdu">', i)
s = s[:i] + '\n' + NOTES + '\n' + s[j:]
s = re.sub(r'(<div class="take">.*?</div></div>)(<blockquote>.*?)(</div>)', lambda mm: mm.group(1)+''.join(f'<blockquote><p>{html.escape(t, quote=False)}</p><cite>From this lesson</cite></blockquote>' for t in TAKES)+mm.group(3), s, 1, flags=re.S)
s = re.sub(r'<div class="urdu"><h2>Khulasa \(Roman Urdu / Hindi\)</h2><ul>.*?</ul>', lambda _: '<div class="urdu"><h2>Khulasa (Roman Urdu / Hindi)</h2><ul>'+''.join(f'<li>{html.escape(k, quote=False)}</li>' for k in KHULASA)+'</ul>', s, 1, flags=re.S)
s = re.sub(r'<div class="ls-faq"><h2>Questions</h2>.*?</div>', lambda _: '<div class="ls-faq"><h2>Questions</h2>'+''.join(f'<details><summary>{html.escape(q, quote=False)}</summary><p>{html.escape(a, quote=False)}</p></details>' for q,a in FAQ)+'</div>', s, 1, flags=re.S)
# remove the old page's YouTube comments block (it belongs to Lesson 4.3; the comments bot adds this lesson's own)
s = re.sub(r'<!--YTC-->.*?<!--/YTC-->\n?', '', s, 1, flags=re.S)
s = re.sub(r'<h2>Related lessons</h2>\n    <div class="rel">.*?</div>', lambda _: '<h2>Related lessons</h2>\n    '+REL, s, 1, flags=re.S)
s = re.sub(r'<!--RELX-->.*?<!--/RELX-->', lambda _: RELX, s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', lambda _: PN, s, 1, flags=re.S)
# sidebar: full Forex Basics list up to this lesson
m2 = re.search(r'(<div class="box"><h3>Forex Basics: Zero to Hero</h3><p>.*?</p><ol>)(.*?)(</ol>)', s, re.S)
items = re.findall(r'<li><a href="([^"]+)"[^>]*>([^<]+)</a></li>', m2.group(2))
items = [x for x in items if x[0] != OUT]
hub = open('forex-basics-course.html', encoding='utf-8').read()
order = re.findall(r'"url": "https://qaziforextips.com/(lesson-[^"]+)", "name": "([^"]+)"', hub)
order = [x for x in order if x[0] != OUT] + [(OUT, NAME)]
ol = ''.join(f'<li><a href="{u}"' + (' aria-current="page"' if u == OUT else '') + f'>{html.escape(nm, quote=False)}</a></li>' for u, nm in order)
s = s[:m2.start(2)] + ol + s[m2.end(2):]
s = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1)+URL, s, count=1)
s = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1)+URL, s, count=1)
assert f'<link rel="canonical" href="{URL}"' in s
assert 'Not enough money' not in s.split('</head>')[0]
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid), 'sidebar', len(order))
