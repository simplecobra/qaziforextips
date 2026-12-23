"""Build Lesson 5.1 page (install MT5, demo, login) from the Lesson 4.5 page.
Run from the repo root: python3 .github/scripts/build_l51.py VID LEN DATE "DATE HUMAN"
"""
import re, json, html, sys
SRC = 'lesson-is-forex-legal-in-pakistan-and-india.html'
OLDURL = 'https://qaziforextips.com/' + SRC
OUT = 'lesson-how-to-install-mt5-demo-account-login.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]; DATEH = sys.argv[4]
m_, s_ = LEN.split(':'); DUR = f'PT{int(m_)}M{int(s_)}S'
TS = DATE + 'T19:00:00+05:00'
YT_TITLE = 'How to Download & Install MT5 on PC + Create Demo Account & Login | Lesson 5.1 Urdu/Hindi'
TITLE_T = 'How to Download & Install MT5 on PC: Demo & Login'
TITLE = TITLE_T
DESC = 'How to download and install MT5 on PC, open a free demo account and log in, step by step. Plus a free finder for MT5 login errors like Invalid account.'
H1 = 'How to download and install MT5 on PC, open a demo account and log in (Lesson 5.1)'
HERO = 'img/forex-basics/how-to-install-mt5-demo-account-login-3d-lesson-5-1'
HERO_ALT = '3D laptop running MetaTrader 5 with a download arrow and a gold key: how to install MT5 on PC, open a demo account and log in, Lesson 5.1'
NAME = 'Lesson 5.1: Install MT5, open a demo account and log in'
KEYWORDS = 'how to download mt5 on pc, how to install mt5, mt5 download, metatrader 5 download for pc, mt5 demo account, how to create demo account in mt5, how to login mt5, mt5 login problem, mt5 invalid account, mt5 no connection, mt4 vs mt5 for beginners, mt5 kaise download kare, mt5 demo account kaise banaye'
CH = [('0:00', 'What you will set up today'), ('0:34', 'Module 5 intro'), ('1:01', 'What is MetaTrader? (not a broker)'), ('1:41', 'MT4 vs MT5 difference'), ('2:27', 'Which one should beginners choose?'), ('2:57', 'Download MT5 from your broker'), ('3:38', 'Download MT5 from metatrader5.com'), ('4:04', 'Never download MT5 from here'), ('4:36', 'How to install MT5 on Windows'), ('5:14', 'Check your MT5 is genuine'), ('5:37', 'Installation stuck? Fix it'), ('5:58', 'Open a free MT5 demo account'), ('6:31', 'How to fill the demo form'), ('7:17', 'Save these 4 login details'), ('7:52', "Open your broker's demo account"), ('8:38', '3 things you need to log in'), ('9:05', 'Choose the correct server'), ('9:38', 'How to log in to MT5'), ('10:07', 'Check your connection'), ('10:29', 'Login failed? Open the Journal'), ('11:15', 'Fix "Invalid account"'), ('12:01', 'Fix "No connection"'), ('12:23', 'Authorized, and getting support'), ('12:46', 'Summary, task and next lesson')]
COVERS = ['What MetaTrader is, and why it is not your broker', 'MT4 vs MT5: which one a beginner should install', 'Two safe ways to download MT5, and three places never to download it from', 'Installing MT5 on Windows in 5 steps, and checking it is genuine', "Opening a free demo account: MetaQuotes demo or your own broker's demo", 'The 3 things every login needs: account number, password and the exact server name', 'Reading the Journal to fix Invalid account and No connection (free finder below)']
TAKES = ['MT5 is software, not a broker. Your account and money are with the broker.', 'Real 3 means Real 3: the number is part of the server name.', 'Login failed? Do not guess. Open the Journal and read the last line.']
NOTES = """<p><b>Short answer:</b> download MT5 only from your own broker's website or from <a href="https://www.metatrader5.com/en/download" target="_blank" rel="noopener">metatrader5.com</a>, run the file, allow it only if Windows shows <b>MetaQuotes Ltd</b> as the publisher, then open a free demo account from <b>File &gt; Open an Account</b>. To log in you need three things: account number, password and the exact server name.</p>
<h2>What is MetaTrader 5?</h2><p>MT5 is trading software made by a company called MetaQuotes. It is <b>not a broker</b>. Think of a mobile phone: one company makes the phone, but you need a SIM from a network to make a call. In the same way MT5 is the screen where you see charts and place trades, while your account and your money are with the broker. If you delete MT5 from your computer, your account is not deleted: install it again and log in.</p>
<h2>MT4 or MT5: which one should a beginner install?</h2><table><tr><th></th><th>MT4</th><th>MT5</th></tr><tr><td>Released</td><td>2005</td><td>2010</td></tr><tr><td>Timeframes</td><td>9</td><td>21</td></tr><tr><td>Built-in indicators</td><td>30</td><td>38</td></tr><tr><td>Economic calendar inside</td><td>No</td><td>Yes</td></tr></table><p>For a beginner: <b>start with MT5</b>. Choose MT4 only if your broker offers nothing else, or you depend on an indicator or robot made for MT4. An MT4 robot does not run on MT5, and an MT5 account does not log in on MT4. Full comparison: <a href="guide-mt4-vs-mt5.html">MT4 vs MT5, the real differences</a>.</p><p>Gold may be called <b>XAUUSD</b> at one broker and XAUUSD.r or XAUUSD.m at another. The ending is the broker's own mark; the instrument is the same gold.</p>
<h2 id="download">How to download MT5 on PC</h2><h3>Way 1: your broker's website</h3><ol><li>Type the broker's address yourself.</li><li>In the top menu open <b>Platforms</b>, <b>Trading Platforms</b> or <b>Download</b>.</li><li>Choose <b>MetaTrader 5</b>, then <b>Windows</b>. The file goes to your Downloads folder.</li></ol><p>The advantage: your broker's server is usually already inside, so login is easier.</p><h3>Way 2: metatrader5.com</h3><p>Type <b>metatrader5.com</b> and press Download. It is the official website of the company that makes MT5, and it is free. If you need MT4, take it from your broker's website.</p>
<h3>Never download MT5 from here</h3><ul><li>A file sent on WhatsApp or Telegram, even by a friend.</li><li>A link in a Facebook or Google advert.</li><li>Any site selling a "special" or "premium" MT5. There is no premium version. Fake software can send the password you type straight to a scammer.</li></ul>
<h2 id="install">How to install MT5 on Windows: 5 steps</h2><ol><li>Open the Downloads folder and double-click the file.</li><li>Windows asks for permission. Read the publisher name: <b>MetaQuotes Ltd</b> = Yes. Any other name = No.</li><li>Press <b>Next</b>.</li><li>Wait for the bar to finish and keep the internet on, because the remaining files are downloaded now.</li><li>Press <b>Finish</b>. MT5 opens by itself.</li></ol><p><b>Is it genuine?</b> In MT5 open <b>Help &gt; About</b>. The company must be MetaQuotes Ltd. If another name appears, delete the software and download it again from the official site.</p><p><b>Installation stuck?</b> Check the internet, close the file and run it again, then restart the computer and download a fresh file.</p>
<h2 id="demo">How to open a free MT5 demo account</h2><h3>Option 1: MetaQuotes demo (no broker needed)</h3><ol><li>Open <b>File &gt; Open an Account</b> and select <b>MetaQuotes Ltd</b>, then Next.</li><li>Choose the demo account option, then Next.</li><li>Fill in name, email and phone with your country code. A red box means something in it is wrong.</li><li>Keep <b>hedge</b> on if you see it. Set the deposit to the amount you would really start with, not $100,000. Leverage 1:100 is enough for learning.</li><li>Tick the terms box and press Next.</li></ol><h3>Option 2: your own broker's demo</h3><p>Type the broker's name in the same window and press <b>Find your company</b>. Often three or four similar names appear, because a broker's companies are registered in different countries. Pick the exact name from the broker's email. Many brokers open demos only on their website and send the login by email. More help: <a href="guide-forex-demo-account-in-pakistan.html">forex demo account in Pakistan</a> and <a href="lesson-forex-account-types-demo-account-kyc.html">Lesson 4.3: account types, demo and KYC</a>.</p>
<h3>Save these 4 details before you close the window</h3><table><tr><th>Detail</th><th>What it is for</th></tr><tr><td>Login</td><td>Your account number</td></tr><tr><td>Password (master)</td><td>Places trades. Never give it to anyone.</td></tr><tr><td>Investor password</td><td>View only, cannot trade</td></tr><tr><td>Server</td><td>The full name, including the number at the end</td></tr></table>
<h2 id="login">How to log in to MT5</h2><p>Open <b>File &gt; Login to Trade Account</b> and fill in the account number, password and server. If your server is not in the list, type its full name exactly as in the email. Save the password only on your own computer.</p><p><b>The server number matters.</b> A broker may have Demo, Real 1, Real 2 and Real 3. If your email says Real 3, your account will not open on Real 1 or Real 2, even with the right password.</p><p>Connected? Look at the bottom right corner for the connection bars, and at the prices moving on the left. On Saturday and Sunday the forex market is closed, so prices do not move.</p>
<h2 id="login-fixer">Free MT5 login error finder</h2><p>Open <b>View &gt; Toolbox &gt; Journal</b> (in MT4 the window is called Terminal), read the newest line, then choose it here. Nothing you select is sent or saved.</p>
<div id="qft-jr" style="border:2px solid #4f8cff;border-radius:14px;padding:16px 18px;margin:12px 0;background:rgba(79,140,255,.07)">
<label style="display:block;margin:8px 0">The Journal says <select id="jr-m" style="max-width:100%"><option value="inv">... failed (Invalid account)</option><option value="noc">no connection to ...</option><option value="auth">authorized on ...</option><option value="none">I cannot find the Journal</option></select></label>
<p id="jr-h" style="font-weight:700;margin:12px 0 4px"></p><ol id="jr-l" style="margin:0 0 0 20px;line-height:1.7"></ol></div>
<script>(function(){var d={inv:['One of three things is wrong: account number, password or server.',['Compare the account number and server in the Journal line with your email, including the number at the end of the server name.','Demo account = demo server. Real account = real server.','Type the password again: capital and small letters matter, and copying can add a space.','Check whether the account was made for MT4 or MT5.','A very old demo may have expired. Open a new one, it is free.']],noc:['MT5 cannot reach the server. Changing the password will not help.',['Check your internet.','Check that you selected the right server.','Close MT5 and open it again.','When the internet returns, MT5 usually reconnects by itself.']],auth:['You are logged in.',['Check the connection bars in the bottom right corner.','If prices do not move, check the day: forex is closed on Saturday and Sunday.']],none:['Open it like this:',['Click View in the top menu and choose Toolbox (MT4: Terminal).','A window opens at the bottom of MT5.','Click the Journal tab at the very bottom and read the newest line.']]};function u(){var x=d[document.getElementById('jr-m').value];document.getElementById('jr-h').textContent=x[0];var l=document.getElementById('jr-l');l.innerHTML='';x[1].forEach(function(t){var i=document.createElement('li');i.textContent=t;l.appendChild(i)})}document.getElementById('jr-m').addEventListener('change',u);u()})();</script>
<h2>Still not working?</h2><p>Take a screenshot of the Journal line and send it to your broker's support. Do not send your password. Anyone who asks for money or your password to "fix" a login is a scammer: see <a href="lesson-forex-scams-signal-groups.html">Lesson 0.3: forex scams</a>.</p>
<h2>Today's summary</h2><ul><li>MT5 is software, not a broker, and it suits beginners better than MT4.</li><li>Download only from your broker or metatrader5.com.</li><li>Login needs an account number, a password and the right server with its number.</li><li>If login fails, read the Journal.</li></ul>
<h2>Practical task</h2><p>Install MT5, open a demo account and write "ho gaya" under the video. Stuck? Write which step and what the Journal says. Never post your account number or password.</p>"""
KHULASA = ['MT5 sirf software hai, broker nahi. Account aur paisa broker ke paas hota hai.', 'Naye bande ke liye MT5 behtar hai; MT4 sirf tab jab broker ya robot ki majboori ho.', 'Download sirf broker ki website ya metatrader5.com se. WhatsApp, Telegram aur ads se kabhi nahi.', 'Install ke waqt company ka naam MetaQuotes Ltd parh kar Yes dabayein.', 'Demo account: File > Open an Account > MetaQuotes Ltd, bilkul free.', 'Login ke liye 3 cheezein: account number, password, aur number samet sahi server (Real 3 ka matlab Real 3).', 'Login na ho to View > Toolbox > Journal kholein aur aakhri line parhein.', 'Invalid account = number, password ya server ghalat. No connection = internet ya server ka masla.', 'Password kisi ko na dein, support ko bhi nahi.']
FAQ = [('How do I download MT5 on PC?', "Open your broker's website, go to Platforms or Download, choose MetaTrader 5 and then Windows. You can also download it free from metatrader5.com, the official website."), ('Is MetaTrader 5 free?', 'Yes. MT5 is free to download and use, and a demo account is free too. There is no paid or premium version of MT5.'), ('How do I open a demo account in MT5?', 'In MT5 open File > Open an Account, select MetaQuotes Ltd or your broker, choose the demo option, fill in the form and save the login, password and server shown at the end.'), ('What do I need to log in to MT5?', 'Three things: account number, password and the exact server name, including any number at the end of it.'), ('Why does MT5 say Invalid account?', "The account number, password or server is wrong. Compare the number and server in the Journal with your broker's email, retype the password, and check that the account is for MT5 and not MT4."), ('Why does MT5 say No connection?', 'MT5 cannot reach the server. Check your internet and the selected server, then restart MT5. Changing the password does not help.'), ('Can I use an MT4 account in MT5?', 'No. An MT4 account logs in on MT4 only, and an MT5 account on MT5 only.'), ('ایم ٹی فائیو کمپیوٹر میں کیسے انسٹال کریں؟', 'اپنے بروکر کی ویب سائٹ یا metatrader5.com سے ونڈوز والی فائل ڈاؤن لوڈ کریں، فائل چلائیں، کمپنی کا نام MetaQuotes Ltd دیکھ کر اجازت دیں، پھر Next اور Finish دبائیں۔'), ('MT5 demo account kaise banayein?', 'MT5 mein File > Open an Account kholein, MetaQuotes Ltd chunein, demo option par Next dabayein, form bharein aur aakhir mein login, password aur server likh lein. Yeh free hai.')]
REL = '<div class="rel"><a href="lesson-forex-account-types-demo-account-kyc.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/YRJ6z9-uS_8/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.3: Forex account types, demo and KYC</span></a><a href="lesson-how-to-check-forex-broker-regulated-safe.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/Dp_UJqjSHxw/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.2: How to check if a forex broker is regulated</span></a><a href="lesson-is-forex-legal-in-pakistan-and-india.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/CpLaq_TtwbQ/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.5: Is forex legal in Pakistan and India?</span></a></div>'
RELX = '<!--RELX--><h3 class="relx-h" style="margin:18px 0 8px;font-size:17px">More on this topic</h3><div class="rel"><a href="guide-mt4-vs-mt5.html"><small>Guide</small><span>MT4 vs MT5: the real differences</span></a><a href="guide-forex-demo-account-in-pakistan.html"><small>Guide</small><span>Forex demo account in Pakistan: open one and practise</span></a><a href="chart.html"><small>Free tool</small><span>QFT Live Chart: free charts in your browser</span></a></div><!--/RELX-->'
PN = '<nav class="pn" aria-label="Lessons"><a href="lesson-is-forex-legal-in-pakistan-and-india.html"><small>‹ Previous lesson</small><b>Is forex legal in Pakistan and India? (Lesson 4.5)</b></a><a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>MT5 platform tour: windows, charts and timeframes (Lesson 5.2)</b></a></nav>'
LEAD = 'Start from zero: download the genuine MT5 on your PC, install it, open a free demo account and log in. Lesson 5.1 of Forex Basics: Zero to Hero shows every click on a real MT5 screen, and teaches you to read the Journal when login fails, so you never have to guess.'
def sec(t):
    m, s = t.split(':'); return int(m)*60 + int(s)

s = open(SRC, encoding='utf-8').read()
old_vid = 'CpLaq_TtwbQ'
s = re.sub(r'<title>.*?</title>', f'<title>{html.escape(TITLE)}</title>', s, 1)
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
s = re.sub(r'<span>Lesson 4\.5</span>', '<span>Lesson 5.1</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 5 · Lesson 5.1 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
s = re.sub(r'<p class="ls-lead">.*?</p>', lambda _: f'<p class="ls-lead">{html.escape(LEAD, quote=False)}</p>', s, 1, flags=re.S)
s = re.sub(r'Updated \d+ \w+ 2026', 'Updated '+DATEH, s)
s = s.replace('img/forex-basics/is-forex-legal-in-pakistan-and-india-3d-lesson-4-5', HERO)
s = re.sub(r'(<figure class="fb-art ls-art3d">.*?width="1200" height=")1200(")', r'\g<1>1200\g<2>', s, 1, flags=re.S)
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
assert 'PMEX' not in s.split('</head>')[0]
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid), 'sidebar', len(order))
