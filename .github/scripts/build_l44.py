"""Build Lesson 4.4 page (deposit & withdrawal, Same Method Rule, scams, account security) from the Lesson 4.3 page.
Run from the repo root: python3 .github/scripts/build_l44.py VID LEN DATE "DATE HUMAN"
"""
import re, json, html, sys
SRC = 'lesson-forex-account-types-demo-account-kyc.html'
OLDURL = 'https://qaziforextips.com/' + SRC
OUT = 'lesson-forex-deposit-withdrawal-same-method-rule.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]; DATEH = sys.argv[4]
m_, s_ = LEN.split(':'); DUR = f'PT{int(m_)}M{int(s_)}S'
TS = DATE + 'T18:30:00+05:00'
YT_TITLE = 'How to Deposit & Withdraw Money in Forex | Avoid These 3 Scams! Lesson 4.4 Urdu/Hindi'
TITLE = 'Forex Deposit and Withdrawal: Same Method Rule, Scams &amp; 2FA'
TITLE_T = 'Forex Deposit and Withdrawal: Same Method Rule, Scams & 2FA'
DESC = 'How to deposit and withdraw money in forex: why a withdrawal gets rejected, the Same Method Rule ($100 + $50 example), USDT networks, 3 scams and 2FA.'
H1 = 'How to deposit and withdraw money in forex: the Same Method Rule, withdrawal scams and account security (Lesson 4.4)'
HERO = 'img/forex-basics/forex-deposit-withdrawal-same-method-rule-3d-lesson-4-4'
HERO_ALT = '3D Same Method Rule in forex: a 100 dollar deposit from the bank goes back to the same bank first, with a gold 2FA security shield between the bank and the broker vault (Lesson 4.4)'
NAME = 'Lesson 4.4: Forex deposit and withdrawal (Same Method Rule)'
KEYWORDS = 'how to deposit and withdraw money in forex, forex deposit and withdrawal, forex withdrawal, forex withdrawal rejected, same method rule, how to withdraw money from forex account, forex withdrawal scams, forex account security, mt5 investor password, usdt trc20 bep20 deposit, forex withdrawal kaise kare, forex me paise kaise nikale, forex withdrawal in pakistan'
CH = [("0:00","Withdrawal rejected: Bilal's story"),("0:32","The real reason it stopped"),("0:49","Lesson 4.4 intro"),("1:17","Deposit and withdrawal methods"),("1:47","KYC before deposit"),("2:09","Same Method Rule explained"),("2:37","Same Method Rule example"),("3:03","Quiz 1"),("3:31","Quiz 1 answer"),("3:45","Withdrawal time and fees"),("4:11","USDT wrong network mistake"),("4:36","3 forex withdrawal scams"),("5:07","Forex account security"),("5:24","2FA and strong passwords"),("5:49","Fake apps and MT5 master password"),("6:15","Quiz 2"),("6:41","Investor password and login alerts"),("7:02","Summary"),("7:25","Next lesson: forex law in Pakistan and India")]
COVERS = ["Deposit vs withdrawal, and the methods brokers offer: bank, card, e-wallet, crypto",
 "Why payment details must come only from the broker's official website or app",
 "KYC first, then deposit: why an unverified account gets stuck at withdrawal",
 "The Same Method Rule (anti-money-laundering) with a $100 deposit + $50 profit example",
 "Two deposit methods: money goes back to both, in the same ratio (free calculator)",
 "Withdrawal time and fees, and the USDT wrong-network (TRC20 / BEP20) mistake",
 "3 withdrawal scams: \"come to inbox\", \"sell me your balance\", the \"recovery expert\"",
 "Account security in 5 steps: 2FA, strong password, official apps, master vs investor password, login alerts"]
TAKES = ["KYC first, then deposit.", "Money goes back first by the same route it came in.", "Only the broker's own support can process a withdrawal, not someone in the comments."]
NOTES = """<h2>Withdrawal rejected? Bilal's story</h2><p>Bilal deposited <b>$100</b> and, after three months of hard work, his balance was <b>$160</b>. He pressed withdraw for the first time and the answer came back: <b>Rejected</b>. Worried, he posted on Facebook. Within five minutes a comment arrived: "Brother, come to inbox, I'll get your withdrawal done in two hours." The next day his balance was gone, and so was that man.</p><p>Bilal's withdrawal was not stopped by a scam. It was stopped by one small rule that every good broker applies. This lesson explains that rule, how deposits and withdrawals really work, and how to protect your trading account from hackers and scammers. (Bilal is a story character; the rule is real.)</p>
<h2>How to deposit money in a forex account</h2><p>A <b>deposit</b> puts money into your trading account; a <b>withdrawal</b> takes it back out. Brokers usually offer four kinds of methods:</p>
<table><tr><th>Method</th><th>Typical deposit</th><th>Typical withdrawal time</th><th>Watch out for</th></tr><tr><td>Bank transfer</td><td>Same day to 1-3 working days</td><td>Usually 1-5 working days</td><td>Bank charges, name must match your account</td></tr><tr><td>Debit / credit card</td><td>Instant</td><td>Refund to the card, can take several days</td><td>Card must be in your own name</td></tr><tr><td>E-wallet (Skrill, Neteller etc.)</td><td>Instant</td><td>Often a few hours to 1 day</td><td>Wallet fees, availability by country</td></tr><tr><td>Crypto (USDT etc.)</td><td>After network confirmations</td><td>Often a few hours to 1 day</td><td>Choosing the exact same network</td></tr></table>
<p>Times are typical, not promises: always read your own broker's deposit and withdrawal page before opening an account. Whatever the method, take the account number, wallet address or payment details <b>only from inside the broker's official website or app</b>. Never send money to an account number you got from a WhatsApp number, an "agent" or a comment.</p>
<h2>KYC first, then deposit</h2><p>Many people deposit first and leave their ID card and proof of address "for later". Then, when it is time to take money out, the withdrawal gets stuck because the account is not verified. The safe order is always: <b>complete KYC, then deposit</b>. If you have not done KYC yet, see the documents list in <a href="lesson-forex-account-types-demo-account-kyc.html#kyc">Lesson 4.3: account types, demo and KYC</a>.</p>
<h2 id="same-method-rule">The Same Method Rule: why withdrawals get rejected</h2><p>Brokers say: <b>the amount you deposited by a method goes back by that same method first.</b> This is called the <b>Same Method Rule</b> (or "return to source"). It is not the broker being stubborn: it is part of global anti-money-laundering (AML) rules, so even the support team cannot switch it off. Bilal deposited from his bank and asked for his withdrawal by a different method. That was his only mistake.</p>
<h3>Example: $100 deposit + $50 profit</h3><ol><li>You deposited <b>$100 from your bank</b> and made <b>$50 profit</b>. Balance: $150.</li><li>First, the <b>$100 goes back to the same bank</b>.</li><li>After that, the <b>$50 profit</b> can usually come out by any other method your broker offers.</li></ol><p>If you deposited by two methods, the money goes back to both first, in the same ratio as you deposited. Exact rules differ a little between brokers, so check the withdrawal policy page.</p>
<h3>Quiz: Sara's withdrawal</h3><p>Sara deposited <b>$200 by card</b> and made <b>$80 profit</b>. She wants to withdraw $280. How much must go back to the card first? <b>Answer: $200.</b> Whatever came from the card goes back to the card first; the remaining $80 profit can come out by another method.</p>
<h2 id="withdrawal-calculator">Free calculator: where does my withdrawal go first?</h2><p>Enter how much you deposited by each method and how much you want to withdraw. The calculator splits the deposit part back to each method in the same ratio, and shows the profit part that can usually go by any method.</p>
<div id="qft-wd" style="border:2px solid #e8b74a;border-radius:14px;padding:16px 18px;margin:12px 0;background:rgba(232,183,74,.06)">
<label style="display:block;margin:6px 0">Deposited by method 1 (e.g. bank) $ <input type="number" id="wd-a" value="100" step="1" min="0" style="width:100px"></label>
<label style="display:block;margin:6px 0">Deposited by method 2 (e.g. card) $ <input type="number" id="wd-b" value="0" step="1" min="0" style="width:100px"></label>
<label style="display:block;margin:6px 0">Amount you want to withdraw $ <input type="number" id="wd-w" value="150" step="1" min="0" style="width:100px"></label>
<p id="wd-out" style="font-weight:700;font-size:1.05em;margin:12px 0 0;line-height:1.6"></p></div>
<script>(function(){function v(i){return Math.max(0,parseFloat(document.getElementById(i).value)||0)}function f(x){return '$'+x.toFixed(2).replace(/\\.00$/,'')}function u(){var a=v('wd-a'),b=v('wd-b'),w=v('wd-w'),d=a+b,o=document.getElementById('wd-out');if(!w){o.textContent='Enter an amount to withdraw.';return}if(!d){o.textContent='Enter at least one deposit amount.';return}var r=Math.min(w,d),ra=r*a/d,rb=r*b/d,p=w-r;o.innerHTML='First back to method 1: '+f(ra)+(b?'<br>First back to method 2: '+f(rb):'')+'<br>Profit part (usually any method the broker offers): '+f(p)+(w<d?'<br><small style="font-weight:400">You are withdrawing less than you deposited, so the whole amount goes back to the deposit method(s).</small>':'')}['wd-a','wd-b','wd-w'].forEach(function(i){document.getElementById(i).addEventListener('input',u)});u()})();</script>
<p>This is a learning estimate. Some brokers also cap card refunds or ask for the profit to go to a bank in your own name; the broker's own withdrawal page always decides.</p>
<h2>Withdrawal time and fees</h2><p>How long a withdrawal takes depends on the method and the broker. E-wallets and crypto usually take a few hours to a day; bank transfers can take a few working days. Some brokers charge no withdrawal fee, but your bank or the crypto network can still deduct one. Make your <b>first withdrawal small</b>, early, as a test, before you build a big balance.</p>
<h2>USDT deposits: the wrong-network mistake</h2><p>If you send USDT, choose <b>exactly the same network</b> that is written on the broker's deposit page, for example <b>TRC20</b> (Tron) or <b>BEP20</b> (BNB Chain). The same USDT on a different network goes to a different place. Before a big amount, send a small test amount and confirm it arrives. Money sent on the wrong network is often very hard to recover, and sometimes never comes back.</p>
<h2 id="withdrawal-scams">3 forex withdrawal scams every beginner should recognise</h2><ol><li><b>"Come to inbox, I'll get your withdrawal done."</b> Only the broker's own support can process a withdrawal. Nobody in the comments can.</li><li><b>"Sell me your balance, I'll give you cash."</b> You hand your account or money to a stranger and have no protection.</li><li><b>The "recovery expert"</b>: "Pay a fee first and I'll bring back your lost money." Victims lose a second time.</li></ol><p>All three are 100% fraud. For more red flags, see <a href="lesson-forex-scams-signal-groups.html">Lesson 0.3: forex scams and signal groups</a>.</p>
<h2 id="account-security">Forex account security in 5 steps</h2><p>Many people lose more money to hacks and scams than to the market. Protect your trading account like your bank account:</p><ol><li><b>Turn on 2FA</b> (two-factor authentication). After that, a login needs a code from your phone along with the password.</li><li><b>Use a strong, separate password.</b> Never reuse your email or Facebook password at the broker, and never share a password or OTP with anyone, even someone who says they work for the broker.</li><li><b>Avoid fake apps and links.</b> Install the broker's app only from the official Play Store or App Store and type the website address yourself. Pakistan's regulator SECP has warned about fake trading apps that show fake profit on a dashboard while the money never comes out.</li><li><b>Never give your MT5 master password.</b> The master (trading) password can open and close trades.</li><li><b>Watch emails and login alerts.</b> If you see a login you did not make, change your password at once and tell the broker's support.</li></ol>
<h3>MT5 master password vs investor password</h3><table><tr><th></th><th>Master (trading) password</th><th>Investor (read-only) password</th></tr><tr><td>See trades and history</td><td>Yes</td><td>Yes</td></tr><tr><td>Open, close or modify trades</td><td>Yes</td><td>No</td></tr><tr><td>Safe to share with a mentor?</td><td>Never</td><td>Yes, to let someone review your trades</td></tr></table><p>Quiz 2 from the video: someone wants to see your trades to advise you. You give the <b>investor password</b>, never the master password.</p>
<h2>Today's summary</h2><ul><li>KYC first, then deposit.</li><li>Money goes back first by the same route it came in (Same Method Rule).</li><li>Take payment details only from the broker's official website or app.</li><li>Stay away from "come to inbox", "sell your balance" and "recovery experts".</li><li>Protect your account with 2FA, a strong password and the investor password.</li></ul><p>Next lesson: what the law says about forex in Pakistan and India, which route is legal, and how to check any app yourself. Until then, read <a href="guide-forex-trading-in-pakistan-and-india.html">forex trading in Pakistan and India</a> and <a href="guide-forex-brokers-in-pakistan.html">how to choose a regulated broker in Pakistan</a>.</p>
<h2>Practical task</h2><p>Turn on 2FA in your broker account today and write "2FA on" in the comments under the video. Never post your account number, password or OTP anywhere.</p>"""
KHULASA = ["Deposit = paisa account mein dalna, withdrawal = wapas nikalna; tareeqay: bank, card, e-wallet, crypto.",
 "Payment ki details sirf broker ki official website ya app se lein, WhatsApp ya comment se kabhi nahi.",
 "Pehle KYC, phir deposit; warna withdrawal ke waqt paisa atak jata hai.",
 "Same Method Rule: jis tareeqay se paisa aaya, pehle usi se wapas jata hai (anti-money-laundering).",
 "Misal: $100 bank se, $50 profit; pehle $100 bank ko, $50 profit aksar kisi bhi tareeqay se.",
 "USDT bhejte waqt wahi network (TRC20/BEP20) chunein jo broker ke page par likha ho; pehle chhota test.",
 "Teen fraud: \"inbox aao\", \"balance bech do\", \"recovery expert\".",
 "Hifazat: 2FA on, mazboot alag password, official app, master password kisi ko nahi, investor password sirf dekhne ke liye."]
FAQ = [("Why was my forex withdrawal rejected?","The most common reasons are an unverified account (KYC not complete) and the Same Method Rule: the amount you deposited must go back first to the same method you used to deposit. A name mismatch between your trading account and your bank or card also gets withdrawals rejected."),
 ("What is the Same Method Rule in forex?","It is an anti-money-laundering rule that brokers follow: money deposited by a method is returned to that same method first. For example, if you deposit $100 from your bank and make $50 profit, $100 goes back to the bank first and the $50 profit can usually be withdrawn by another method the broker offers."),
 ("How long does a forex withdrawal take?","It depends on the broker and the method. E-wallets and crypto usually take a few hours to a day; bank transfers can take a few working days; card refunds can take several days."),
 ("What happens if I send USDT on the wrong network?","The money goes to a different blockchain and is often very hard or impossible to recover. Always choose exactly the network shown on the broker's deposit page, such as TRC20 or BEP20, and send a small test amount first."),
 ("Can someone on Facebook or WhatsApp get my withdrawal done faster?","No. Only the broker's own support can process a withdrawal. \"Come to inbox\", \"sell me your balance\" and \"recovery expert\" offers are scams."),
 ("What is the difference between the MT5 master password and investor password?","The master (trading) password can open, close and modify trades. The investor password is read-only: it only lets someone view your trades and history. Never share the master password."),
 ("ودڈرال کیوں ریجیکٹ ہوتا ہے؟","اکثر وجہ یہ ہوتی ہے کہ کے وائی سی مکمل نہیں ہوتی، یا پیسہ اس طریقے سے نہیں مانگا جاتا جس سے ڈپازٹ کیا تھا۔ جس طریقے سے پیسہ آیا، پہلے اسی طریقے سے واپس جاتا ہے۔"),
 ("کیا انباکس والا بندہ ودڈرال کروا سکتا ہے؟","نہیں۔ ودڈرال صرف بروکر کی آفیشل سپورٹ کرتی ہے۔ انباکس آؤ، بیلنس بیچو اور ریکوری ایکسپرٹ تینوں فراڈ ہیں۔"),
 ("Forex se paise kaise nikalein?","Broker ke client area mein Withdraw par jayen, pehle wahi tareeqa chunein jis se deposit kiya tha; KYC mukammal honi chahiye.")]
REL = ('<div class="rel"><a href="lesson-forex-account-types-demo-account-kyc.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/YRJ6z9-uS_8/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.3: Forex account types, demo account and KYC</span></a>'
       '<a href="lesson-how-to-check-forex-broker-regulated-safe.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/Dp_UJqjSHxw/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.2: How to check if a forex broker is regulated</span></a>'
       '<a href="lesson-forex-scams-signal-groups.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/xZCN5HUZ_Mk/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 0.3: Forex scams and signal groups</span></a></div>')
RELX = ('<!--RELX--><h3 class="relx-h" style="margin:18px 0 8px;font-size:17px">More on this topic</h3><div class="rel"><a href="guide-forex-brokers-in-pakistan.html"><small>Guide</small><span>Forex brokers in Pakistan: choose a regulated broker</span></a>'
        '<a href="guide-forex-trading-in-pakistan-and-india.html"><small>Guide</small><span>Forex trading in Pakistan and India: rules, brokers, scams</span></a>'
        '<a href="guide-forex-signals-in-pakistan.html"><small>Guide</small><span>Forex signals in Pakistan: the truth</span></a></div><!--/RELX-->')
PN = ('<nav class="pn" aria-label="Lessons"><a href="lesson-forex-account-types-demo-account-kyc.html"><small>‹ Previous lesson</small><b>Forex account types, demo account and KYC (Lesson 4.3)</b></a>'
      '<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Is forex legal in Pakistan and India? (Lesson 4.5)</b></a></nav>')
LEAD = ("Bilal's balance grew from $100 to $160, but his first withdrawal came back Rejected, and a \"come to inbox\" helper took the rest. Lesson 4.4 of Forex Basics: Zero to Hero explains how to deposit and withdraw money in forex: "
        "the methods brokers offer, why KYC comes first, the Same Method Rule that rejects most withdrawals (with a free calculator), the USDT wrong-network mistake, 3 withdrawal scams, and 5 steps to secure your account with 2FA and the MT5 investor password.")

def sec(t):
    m, s = t.split(':'); return int(m)*60 + int(s)

s = open(SRC, encoding='utf-8').read()
old_vid = 'YRJ6z9-uS_8'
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
s = re.sub(r'<span>Lesson 4\.3</span>', '<span>Lesson 4.4</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 4 · Lesson 4.4 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
s = re.sub(r'<p class="ls-lead">.*?</p>', lambda _: f'<p class="ls-lead">{html.escape(LEAD, quote=False)}</p>', s, 1, flags=re.S)
s = re.sub(r'Updated \d+ \w+ 2026', 'Updated '+DATEH, s)
s = s.replace('img/forex-basics/forex-account-types-standard-vs-raw-spread-3d-lesson-4-3', HERO)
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
