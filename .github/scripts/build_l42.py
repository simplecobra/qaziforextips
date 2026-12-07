import re, json, html, sys
SRC = 'lesson-types-of-forex-brokers-ecn-stp-market-maker.html'
OLDURL = 'https://qaziforextips.com/' + SRC
OUT = 'lesson-how-to-check-forex-broker-regulated-safe.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]; DATEH = sys.argv[4]
m_,s_ = LEN.split(':'); DUR = f'PT{int(m_)}M{int(s_)}S'
YT_TITLE = 'How to Check if a Forex Broker is Legit & Regulated (Urdu/Hindi) | Lesson 4.2'
TITLE = 'How to Check if a Forex Broker is Regulated or Fake: 10-Point Report Card | Lesson 4.2'
DESC = 'How to check if a forex broker is regulated: licence on the regulator register, clone firm check, permission for forex, warning lists, SECP and RBI, Trustpilot, Forex Peace Army, WikiFX, withdrawal test and a free 10-point broker report card.'
H1 = 'How to check if a forex broker is regulated or fake: 3-level check and 10-point report card (Lesson 4.2)'
HERO = 'img/forex-basics/how-to-check-forex-broker-regulated-report-card-3d-lesson-4-2'
HERO_ALT = '3D forex broker safety check: regulator register, review sites and withdrawal test leading to a green, yellow or red broker report card (Lesson 4.2)'
CH = [("0:00","Ahmed vs Bilal: the fake broker story"),("1:23","What a regulator does (and doesn't)"),("2:02","3 tiers of forex regulators"),("2:30","One brand, many companies"),("3:03","Level 1: the regulator's register"),("3:56","Registered, but not for forex"),("4:45","Warning lists, SECP and RBI Alert List"),("5:22","Level 2: review sites are not regulators"),("5:45","How to read Trustpilot reviews"),("6:16","Forex Peace Army"),("6:44","WikiFX"),("7:10","ForexBrokers.com and BrokerChooser"),("7:54","Level 3: support and spread test"),("8:33","The withdrawal test"),("8:55","10-point Broker Report Card"),("10:27","Red flags of a forex scam"),("10:52","Shield 1: 2FA"),("11:23","Quiz: MT5 master vs investor password"),("12:15","Shields 3 and 4"),("12:41","Task and summary")]
COVERS = ["What a forex regulator does, and why regulation is a complaint path, not a money-back guarantee","Three tiers of regulators: FCA / ASIC, CySEC, offshore (Seychelles, Mauritius)","One brand, many companies: find your real entity in the client agreement","Level 1: check the licence on the regulator's own register and catch clone firms","Registered, but not permitted for forex (the grocery shop selling petrol example)","Warning lists, SECP (Pakistan) and the RBI Alert List (India)","Level 2: how to read Trustpilot, Forex Peace Army, WikiFX, ForexBrokers.com and BrokerChooser","Level 3: support test, spread test and the small withdrawal test","Free interactive 10-point Broker Report Card (green / yellow / red)","Red flags of forex scams and 4 shields to protect your account"]
NOTES = """<h2>The story: Ahmed vs Bilal</h2><p>Ahmed saw a WhatsApp ad: <i>FCA regulated, 4.9 on Trustpilot</i>. He deposited $500, the account showed $1,200 in two weeks, and when he asked to withdraw he was told to first pay a <b>20% "tax"</b>. Bilal spent 15 minutes on a three-level check before depositing and found that the same broker was a <b>clone firm</b>. This lesson gives you Bilal's check.</p>
<h2>What does a forex regulator do?</h2><p>A regulator is a government body that supervises brokers, like the State Bank supervises banks. It checks capital, whether <b>client money is kept separate</b> from company money, and audits. With a regulated broker you have a <b>path to complain</b>; with an unregulated one there is no door. But regulation is not a guarantee that you get your money back: that depends on the regulator and on which company your account is with.</p>
<table><tr><th>Tier (trader view, not official)</th><th>Examples</th><th>What it means</th></tr><tr><td>Strict</td><td>FCA (UK), ASIC (Australia)</td><td>Strong rules and complaint systems</td></tr><tr><td>Mid</td><td>CySEC (Cyprus)</td><td>Moderate</td></tr><tr><td>Offshore</td><td>Seychelles, Mauritius</td><td>Soft rules, weak complaint system</td></tr></table>
<p><b>One brand, many companies:</b> the website may show FCA or ASIC, but accounts opened from Pakistan or India often go to the same brand's offshore company. The first page of your <b>client agreement</b> shows the company's full name and regulator.</p>
<h2>Level 1: the regulator's register (the record)</h2><ul><li>Note the company's full name and licence number from the bottom of the broker's website.</li><li>Check that number on the <b>regulator's own website</b>. Type the regulator's address into Google yourself; never use the broker's link (fake brokers make fake regulator sites too).</li><li><b>Clone check:</b> match the website, phone and email on the register with the site you are on. Clone firms copy a real firm's name and number and change one word, a dash, the email or the phone.</li><li><b>Permission check:</b> some firms are registered for consultancy or software but take forex money. Like a grocery shop selling petrol and gas without a petrol licence, being registered is not enough: the register must show permission for forex / CFD dealing.</li><li>If the broker says "the register details are outdated", stop and confirm using the regulator's own phone number.</li><li>Search the regulator's <b>warning list</b>; not being listed is not proof of safety. Check your own country's lists: SECP in Pakistan, the RBI Alert List in India (which the RBI says is not exhaustive).</li></ul>
<h2>Level 2: reputation (opinion, not a regulator)</h2><table><tr><th>Website</th><th>Use it for</th><th>Careful</th></tr><tr><td>Trustpilot</td><td>Read 1-2 star reviews first, check dates, look for many same-day, same-wording reviews</td><td>Which? research found fake reviews can be bought</td></tr><tr><td>Forex Peace Army</td><td>Type of complaint: withdrawals refused, accounts closed</td><td>Ratings are low even for good brokers</td></tr><tr><td>WikiFX</td><td>Quick view of licences and complaints; take the licence number</td><td>Pay-for-score allegations, which WikiFX denies</td></tr><tr><td>ForexBrokers.com, BrokerChooser</td><td>Fee, platform and licence comparison (Trust Score 1-99)</td><td>Most earn commission when you open through their link</td></tr></table>
<p>Golden rule: check at least three places, and keep the regulator's register above all of them.</p>
<h2>Level 3: your own test</h2><ol><li><b>Support test:</b> ask "Which company will my account open in?" and "Are you the counterparty to my trades?" Vague answers or deposit pressure are answers too.</li><li><b>Spread test:</b> compare normal hours with big news. Demo and real spreads can differ, so test on a small real account.</li><li><b>Withdrawal test:</b> deposit a small amount, withdraw part of it after a few days. Note the days, any new fee, any new excuse.</li></ol>
<h2 id="report-card">Free 10-point Broker Report Card</h2><p>Tick each "yes". Questions 1-3 are mandatory: if any of them is "no", the result is red.</p>
<div id="qft-rc" style="border:2px solid #e8b74a;border-radius:14px;padding:16px 18px;margin:12px 0;background:rgba(232,183,74,.06)">
<label style="display:block;margin:6px 0"><input type="checkbox" data-m="1"> 1. Licence found on the regulator's own website (mandatory)</label>
<label style="display:block;margin:6px 0"><input type="checkbox" data-m="1"> 2. Domain and phone match the register (mandatory)</label>
<label style="display:block;margin:6px 0"><input type="checkbox" data-m="1"> 3. Company is permitted for forex / CFD services (mandatory)</label>
<label style="display:block;margin:6px 0"><input type="checkbox"> 4. I know which company (entity) my account is with</label>
<label style="display:block;margin:6px 0"><input type="checkbox"> 5. Nothing negative on the warning list or my country's list</label>
<label style="display:block;margin:6px 0"><input type="checkbox"> 6. No repeated recent withdrawal complaints (Trustpilot, Forex Peace Army)</label>
<label style="display:block;margin:6px 0"><input type="checkbox"> 7. Support answered both questions clearly</label>
<label style="display:block;margin:6px 0"><input type="checkbox"> 8. Spread and commission suit my trading style</label>
<label style="display:block;margin:6px 0"><input type="checkbox"> 9. Deposit / withdrawal methods are easy and in my own name</label>
<label style="display:block;margin:6px 0"><input type="checkbox"> 10. Small withdrawal test was successful</label>
<p id="qft-rc-out" style="font-weight:700;font-size:1.15em;margin:12px 0 0">Score: 0/10</p></div>
<script>(function(){var b=document.getElementById('qft-rc');if(!b)return;var o=document.getElementById('qft-rc-out');function u(){var c=b.querySelectorAll('input'),n=0,m=true;c.forEach(function(x){if(x.checked)n++;if(x.dataset.m&&!x.checked)m=false});var col,t;if(!m||n<5){col='#e04848';t='RED: stay away'}else if(n<8){col='#d99a1f';t='YELLOW: small amounts only'}else{col='#2fbf7f';t='GREEN: trustworthy'}o.textContent='Score: '+n+'/10 – '+t+(m?'':' (a mandatory point is missing)');o.style.color=col}b.addEventListener('change',u);u()})();</script>
<table><tr><th>Score</th><th>Colour</th><th>Meaning</th></tr><tr><td>8-10</td><td>Green</td><td>Trustworthy; choose by fees and style</td></tr><tr><td>5-7</td><td>Yellow</td><td>Small amounts only</td></tr><tr><td>0-4, or any of Q1-Q3 = no</td><td>Red</td><td>Stay away</td></tr></table>
<p>There is no single best broker for everyone; among green brokers pick the one whose costs suit your style (see <a href="lesson-types-of-forex-brokers-ecn-stp-market-maker.html">Lesson 4.1: types of forex brokers</a>).</p>
<h2>Red flags of a forex scam</h2><ul><li>Guaranteed profit</li><li>An "account manager" who contacts you on WhatsApp himself</li><li>Pressure to deposit today</li><li>A tax or fee demanded before withdrawal</li><li>Money sent to a person's personal account</li><li>A brand-new domain</li></ul>
<h2>4 shields for your trading account</h2><ol><li><b>2FA</b> on email and broker account; prefer an authenticator app to SMS (SIM swap fraud); save recovery codes.</li><li><b>MT5 passwords:</b> the master password can trade; the investor password can only view. If someone asks for your password, the investor password is less dangerous, but it still shows your balance and history. Anyone asking for the master password: end the conversation.</li><li><b>Withdrawals only to an account in your own name;</b> re-check details before sending.</li><li><b>No fake links or apps:</b> type the broker's address or use a bookmark; download the app only from the official store under the broker's own name.</li></ol>
<h2>Practical task</h2><p>Fill in the report card for your broker and comment your score and colour under the video. Never post your account number, email or phone number.</p>"""
def sec(t):
    m,s=t.split(':');return int(m)*60+int(s)
KHULASA = ["Regulator = sarkari nigran; shikayat ka rasta milta hai, paisa wapsi ki guarantee nahi.","Level 1: regulator ki apni website par licence, clone check (domain/phone), forex ki ijazat.","Kiryana dukaan mein petrol: sirf register hona kafi nahi, forex permission chahiye.","Level 2: Trustpilot, Forex Peace Army, WikiFX, ForexBrokers.com: koi bhi website regulator nahi.","Level 3: support test, spread test, chhota withdrawal test.","Report card: 8-10 sabz, 5-7 peela, 0-4 laal; pehle 3 mein ek bhi 'nahi' = laal.","4 dhaalein: 2FA (authenticator app), investor vs master password, apne naam par withdrawal, nakli link/app se bachein."]
FAQ = [("How do I check if a forex broker is regulated?","Note the company name and licence number from the bottom of the broker's website, then search that number on the regulator's own website (typed by you, not linked by the broker). Match the website, phone and email on the register, and confirm the firm is permitted for forex or CFD dealing."),
("What is a clone firm in forex?","A clone firm copies the name and licence number of a real regulated company and changes small details such as one word or a dash in the domain, the email or the phone number. Always match those details with the regulator's register."),
("Is Trustpilot or WikiFX enough to judge a broker?","No. Review sites are not regulators. Trustpilot reviews can be faked, Forex Peace Army ratings are low even for good brokers, and WikiFX faces pay-for-score allegations that it denies. Use them as hints and always verify on the regulator's register."),
("Which MT5 password is safe to share?","The investor password can only view the account, while the master password can trade. If you must share, the investor password is less dangerous, but it still shows your balance and history, so share it only with someone you fully trust. Never share the master password."),
("Does regulation guarantee my money back?","No. Regulation gives you a complaint path and rules such as segregated client money, but recovery depends on the regulator and on which company your account is with."),
("بروکر ریگولیٹڈ ہے یا نہیں، کیسے چیک کریں؟","بروکر کی ویب سائٹ کے نیچے سے کمپنی کا نام اور لائسنس نمبر لیں، پھر ریگولیٹر کی اپنی ویب سائٹ پر خود ٹائپ کر کے چیک کریں۔ ڈومین، فون اور ای میل رجسٹر سے ملائیں اور دیکھیں کہ فاریکس کی اجازت ہے یا نہیں۔"),
("کلون فرم کیا ہوتی ہے؟","کلون فرم کسی اصلی ریگولیٹڈ کمپنی کا نام اور نمبر چرا لیتی ہے اور صرف ڈومین، ای میل یا فون نمبر بدل دیتی ہے۔"),
("Forex broker check kaise karein?","Regulator ke register par licence, clone check, forex permission, phir review sites aur akhir mein chhota withdrawal test. Phir 10-point report card bharein.")]

TAKES = ["A review website is not a regulator.","Registered is not the same as permitted for forex.","A broker that won't return a small amount won't return a big one."]
_OLD_TAKES = ["A broker's website label is a claim, not proof.","Principal means the broker itself is your counterparty.","Regulation matters more than the broker model."]
s = open(SRC, encoding='utf-8').read()
old_vid = 'BVk3aoJqXtY'
# head
s = re.sub(r'<title>.*?</title>', f'<title>{TITLE}</title>', s, 1)
for k in ['description','twitter:title','twitter:description']:
    pass
s = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>'+DESC, s, 1)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>'+TITLE, s, 1)
s = re.sub(r'(<meta property="og:description" content=")[^"]*', r'\g<1>'+DESC, s, 1)
s = re.sub(r'(<meta name="twitter:title" content=")[^"]*', r'\g<1>'+TITLE, s, 1)
s = re.sub(r'(<meta name="twitter:description" content=")[^"]*', r'\g<1>'+DESC, s, 1)

# schema
m = re.search(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
g = json.loads(m.group(1))
L = len(CH); tot = sec(LEN)
for n in g['@graph']:
    t = n.get('@type')
    if t == 'VideoObject':
        n['name'] = YT_TITLE
        n['description'] = DESC; n['uploadDate'] = DATE+'T20:30:00+05:00'; n['duration'] = DUR
        n['hasPart'] = [{"@type":"Clip","name":c[1],"startOffset":sec(c[0]),"endOffset":(sec(CH[i+1][0]) if i+1<L else tot),"url":f"https://www.youtube.com/watch?v={VID}&t={sec(c[0])}s"} for i,c in enumerate(CH)]
    elif t == 'Article':
        n['headline'] = H1; n['description'] = DESC
        n['image'] = [{"@type":"ImageObject","url":"https://qaziforextips.com/"+HERO+".jpg","width":1200,"height":1200,"caption":HERO_ALT}, f"https://i.ytimg.com/vi/{VID}/maxresdefault.jpg"]
        n['datePublished'] = n['dateModified'] = DATE+'T20:30:00+05:00'
    elif t == 'FAQPage':
        n['mainEntity'] = [{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ]
    elif t == 'BreadcrumbList':
        n['itemListElement'][-1]['name'] = 'Lesson 4.2: How to check if a forex broker is regulated'
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID).replace(OLDURL, URL)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
# hero
s = re.sub(r'<span>Lesson 4\.1</span>', '<span>Lesson 4.2</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 4 · Lesson 4.2 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
LEAD = "Ahmed trusted an ad that said FCA regulated and 4.9 on Trustpilot; Bilal spent 15 minutes and found it was a clone firm. Lesson 4.2 of Forex Basics: Zero to Hero teaches how to check if a forex broker is regulated: the regulator register, clone and permission checks, warning lists, SECP and RBI, how to read Trustpilot, Forex Peace Army and WikiFX, the withdrawal test, a free interactive 10-point broker report card, scam red flags and four shields for your account."
s = re.sub(r'<p class="ls-lead">.*?</p>', f'<p class="ls-lead">{LEAD}</p>', s, 1, flags=re.S)
s = re.sub(r'Updated \d+ \w+ 2026', 'Updated '+DATEH, s)
s = re.sub(r'img/forex-basics/types-of-forex-brokers-ecn-stp-market-maker-3d-lesson-4-1', HERO, s)

s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', r'\g<1>'+HERO_ALT, s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+VID+r'\?rel=0" title=")[^"]*', r'\g<1>'+H1+' – video lesson', s, 1)
s = s.replace('Watch in Urdu / Hindi · 14:29', 'Watch in Urdu / Hindi · '+LEN)
# covers
s = re.sub(r'<div class="covers"><h2>In this lesson</h2><ul>.*?</ul>', '<div class="covers"><h2>In this lesson</h2><ul>'+''.join(f'<li>{html.escape(c)}</li>' for c in COVERS)+'</ul>', s, 1, flags=re.S)
# chapters
s = re.sub(r'<h2>Video chapters</h2><ul>.*?</ul>', '<h2>Video chapters</h2><ul>'+''.join(f'<li><a href="https://www.youtube.com/watch?v={VID}&amp;t={sec(a)}s" target="_blank" rel="noopener">{a}</a> {html.escape(b)}</li>' for a,b in CH)+'</ul>', s, 1, flags=re.S)
# notes: between "<h2>Lesson notes</h2>" and '<div class="urdu">'
i = s.index('<h2>Lesson notes</h2>')+len('<h2>Lesson notes</h2>'); j = s.index('    <div class="urdu">', i)
s = s[:i] + '\n' + NOTES + '\n' + s[j:]
# takes
s = re.sub(r'(<div class="take">.*?</div></div>)(<blockquote>.*?)(</div>)', lambda mm: mm.group(1)+''.join(f'<blockquote><p>{html.escape(t)}</p><cite>From this lesson</cite></blockquote>' for t in TAKES)+mm.group(3), s, 1, flags=re.S)
s = re.sub(r'<div class="urdu"><h2>Khulasa \(Roman Urdu / Hindi\)</h2><ul>.*?</ul>', '<div class="urdu"><h2>Khulasa (Roman Urdu / Hindi)</h2><ul>'+''.join(f'<li>{html.escape(k)}</li>' for k in KHULASA)+'</ul>', s, 1, flags=re.S)
s = re.sub(r'<div class="ls-faq"><h2>Questions</h2>.*?</div>', '<div class="ls-faq"><h2>Questions</h2>'+''.join(f'<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q,a in FAQ)+'</div>', s, 1, flags=re.S)
s = re.sub(r'<figure class="ls-summary".*?</figure>\n', '', s, 1, flags=re.S)
s = re.sub(r'<div class="rel">.*?</div>', '<div class="rel"><a href="lesson-types-of-forex-brokers-ecn-stp-market-maker.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/BVk3aoJqXtY/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.1: Types of forex brokers</span></a><a href="lesson-how-forex-brokers-work.html"><small>Forex Basics</small><span>Lesson 1.3: Where does your trade go?</span></a></div>', s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', '<nav class="pn" aria-label="Lessons"><a href="lesson-types-of-forex-brokers-ecn-stp-market-maker.html"><small>‹ Previous lesson</small><b>Types of forex brokers (Lesson 4.1)</b></a><a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Account types, demo and KYC (Lesson 4.3)</b></a></nav>', s, 1, flags=re.S)
s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>'+URL, s, count=1)
s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>'+URL, s, count=1)
assert f'<link rel="canonical" href="{URL}"' in s, 'canonical mismatch'
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid))
