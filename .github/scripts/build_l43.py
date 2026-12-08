import re, json, html, sys
SRC = 'lesson-how-to-check-forex-broker-regulated-safe.html'
OLDURL = 'https://qaziforextips.com/' + SRC
OUT = 'lesson-forex-account-types-demo-account-kyc.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]; DATEH = sys.argv[4]
m_,s_ = LEN.split(':'); DUR = f'PT{int(m_)}M{int(s_)}S'
YT_TITLE = 'Forex Account Types Explained | Which Account Is Best for You? (Urdu/Hindi) Lesson 4.3'
TITLE = 'Forex Account Types Explained: Standard vs Raw Spread, Demo & KYC | Lesson 4.3'
DESC = 'Forex account types explained: Standard vs Raw Spread (ECN) cost calculator, Cent, Pro and Swap-free accounts, how to open a demo account in MT5, demo mistakes, and KYC documents brokers ask for.'
H1 = 'Forex account types explained: Standard vs Raw Spread, Cent, Pro, Swap-free, demo account and KYC (Lesson 4.3)'
HERO = 'img/forex-basics/forex-account-types-standard-vs-raw-spread-3d-lesson-4-3'
HERO_ALT = '3D forex account types comparison: Standard account costing 12 dollars versus Raw Spread account costing 8 dollars per lot (Lesson 4.3)'
CH = [("0:00","Same trade, different cost"),("0:39","Lesson 4.3 intro"),("1:06","Forex account types: what really differs"),("1:29","Standard account"),("1:51","Raw Spread / ECN account"),("2:17","Imran vs Zain cost calculation"),("2:47","Cent account"),("3:14","Pro account"),("3:33","Swap-free (Islamic) account"),("4:03","Account types summary"),("4:29","Quiz: which account is cheaper?"),("4:57","Answer"),("5:25","What is a demo account"),("5:45","How to open a demo account in MT5"),("6:14","Biggest demo account mistake"),("6:39","Demo account expiry"),("6:59","Demo vs real account"),("7:25","What is KYC"),("7:52","KYC documents"),("8:20","KYC questions"),("8:39","Common KYC mistakes"),("9:06","Keep your documents safe"),("9:24","Your full path"),("9:49","Today's task"),("10:08","Summary & next lesson")]
COVERS = ["The 4 things that really differ between account types: spread, commission, minimum deposit, lot size","Standard vs Raw Spread (ECN): worked cost example, $12 vs $8 per lot","Cent account for very small capital, Pro account for experienced traders","Swap-free (Islamic) account: no swap, but an admin fee after a few days","How to open a demo account in MT5 (File, then Open an Account)","The biggest demo mistake, demo expiry, and demo vs real differences","KYC: proof of identity, proof of address, selfie verification and common mistakes","Keeping your documents safe: only on the broker's own site or app"]
NOTES = """<h2>Same trade, different cost</h2><p>Imran and Zain used the same broker, on the same day, on the same pair (EUR/USD) with the same trade size. Imran paid <b>$12</b>, Zain paid <b>$8</b>. No bonus, no trick: they only chose different <b>account types</b>. Over 100 trades a month, that $4 becomes $400.</p>
<h2>Forex account types: what really differs</h2><p>Brokers show names like Standard, Raw Spread / ECN, Cent, Pro and Swap-free. Names change from broker to broker, but the real difference is always in four things: <b>spread</b>, <b>commission</b>, <b>minimum deposit</b> and <b>lot size</b>.</p>
<table><tr><th>Account</th><th>Spread</th><th>Commission</th><th>Best for</th></tr><tr><td>Standard</td><td>About 1–1.5 pips on EUR/USD</td><td>None (cost is inside the spread)</td><td>Simple math, fewer trades, beginners</td></tr><tr><td>Raw Spread / ECN</td><td>From about 0.0 pips</td><td>About $6–7 per lot round trip</td><td>Frequent traders, scalpers</td></tr><tr><td>Cent</td><td>Varies</td><td>Varies</td><td>Real-money practice with very small capital</td></tr><tr><td>Pro / Elite / VIP</td><td>Varies</td><td>Varies</td><td>Experienced, high-volume traders (higher deposit)</td></tr><tr><td>Swap-free (Islamic)</td><td>Same as base account</td><td>Admin fee after some days at many brokers</td><td>Traders who do not want swap; read the terms</td></tr></table>
<p>Example numbers from one broker: FP Markets lists a Standard account at about 1.0 pip with no commission and a Raw account at 0.0 pips plus $6 per lot round trip, both with a $100 minimum deposit. Always use your own broker's numbers.</p>
<h2 id="cost-calculator">Free calculator: Standard vs Raw Spread cost per trade</h2><p>One pip on one standard lot of EUR/USD is about $10. Enter your broker's numbers:</p>
<div id="qft-cc" style="border:2px solid #e8b74a;border-radius:14px;padding:16px 18px;margin:12px 0;background:rgba(232,183,74,.06)">
<label style="display:block;margin:6px 0">Lots per trade <input type="number" id="cc-lot" value="1" step="0.01" min="0.01" style="width:90px"></label>
<label style="display:block;margin:6px 0">Standard spread (pips) <input type="number" id="cc-ss" value="1.2" step="0.1" min="0" style="width:90px"></label>
<label style="display:block;margin:6px 0">Raw spread (pips) <input type="number" id="cc-rs" value="0.1" step="0.1" min="0" style="width:90px"></label>
<label style="display:block;margin:6px 0">Raw commission per lot, round trip ($) <input type="number" id="cc-rc" value="7" step="0.5" min="0" style="width:90px"></label>
<label style="display:block;margin:6px 0">Trades per month <input type="number" id="cc-n" value="100" step="1" min="1" style="width:90px"></label>
<p id="cc-out" style="font-weight:700;font-size:1.1em;margin:12px 0 0"></p></div>
<script>(function(){var ids=['cc-lot','cc-ss','cc-rs','cc-rc','cc-n'];function v(i){return parseFloat(document.getElementById(i).value)||0}function u(){var l=v('cc-lot'),a=v('cc-ss')*10*l,b=v('cc-rs')*10*l+v('cc-rc')*l,n=v('cc-n'),d=Math.abs(a-b);var w=a>b?'Raw Spread is cheaper':(b>a?'Standard is cheaper':'Both cost the same');document.getElementById('cc-out').innerHTML='Standard: $'+a.toFixed(2)+' per trade &nbsp;|&nbsp; Raw: $'+b.toFixed(2)+' per trade<br>'+w+' by $'+d.toFixed(2)+' per trade, about $'+(d*n).toFixed(0)+' per month.'}ids.forEach(function(i){document.getElementById(i).addEventListener('input',u)});u()})();</script>
<p>Spreads widen during big news on both account types, so this is an estimate. For the full cost picture see <a href="lesson-swap-commission-spread-trading-costs.html">Lesson 2.4: trade costs</a> and <a href="lesson-types-of-forex-brokers-ecn-stp-market-maker.html">Lesson 4.1: types of forex brokers</a>.</p>
<h2>Cent, Pro and Swap-free accounts</h2><ul><li><b>Cent:</b> the balance shows in cents. Deposit $10 and the account shows 1,000 cents; trade sizes shrink the same way. Useful after demo, to feel real fear and greed with very little money.</li><li><b>Pro / Elite / VIP:</b> higher minimum deposit, made for experienced or high-volume traders. A beginner does not need it.</li><li><b>Swap-free (Islamic):</b> no swap is charged or paid on overnight trades, but many brokers charge a flat admin fee after a grace period (for example after 3 days at some brokers, 7 days at others). Read the terms. This lesson explains how the account works and gives no religious ruling.</li></ul>
<h2>Demo account: how to open it in MT5</h2><ol><li><b>Broker website:</b> in the client area of a broker you rated green on the <a href="lesson-how-to-check-forex-broker-regulated-safe.html#report-card">report card</a>, press the demo account button.</li><li><b>Inside MT5:</b> File, then Open an Account, search your broker's name and choose demo.</li><li>Choose the <b>server</b>, <b>account type</b>, <b>leverage</b> and <b>deposit</b>.</li></ol>
<p><b>Biggest mistake:</b> a $100,000 demo balance with big lots, then the same habit on a $100 real account. Keep the demo balance and risk the same as your real plan.</p><p><b>Demo expiry:</b> many demo accounts expire after 30 or 60 days, often after inactivity, so keep your trades in a journal too.</p>
<table><tr><th></th><th>Demo</th><th>Real</th></tr><tr><td>Order fill</td><td>Instant</td><td>Sometimes slippage</td></tr><tr><td>Spread</td><td>Sometimes different</td><td>Real</td></tr><tr><td>Emotions</td><td>Calm</td><td>Fear and greed</td></tr></table>
<h2>Real account: KYC documents</h2><p>KYC means <b>Know Your Customer</b>. Regulated brokers must verify who deposits money, to stop money laundering and fraud. A broker that takes large amounts without any verification is a warning sign.</p><ol><li><b>Proof of identity:</b> ID card, passport or driving licence, front and back.</li><li><b>Proof of address:</b> electricity, gas or water bill, or a bank statement, with your name and address; most brokers want it issued within the last 3–6 months.</li><li><b>Selfie or video verification:</b> your face is matched with the document.</li></ol>
<p>You will also answer questions about your job, income, source of funds and trading experience. Answer truthfully; overstating experience only gets you more leverage against yourself.</p>
<h2>Common KYC mistakes</h2><ul><li>Blurry or cropped photos, corners not visible</li><li>An old bill</li><li>Name on the form different from the ID card</li><li>A bill or bank account in a relative's name</li><li>An account in someone else's name: it can be closed at withdrawal time</li></ul><p>Upload documents only inside the broker's own website or official app. Never send your ID card to an "account manager" on WhatsApp.</p>
<h2>Your full path</h2><ol><li>Choose a green broker with the report card.</li><li>Choose the account type that suits your style.</li><li>Learn the platform on demo with a real-size balance.</li><li>Complete KYC in your own name with clear documents.</li><li>Keep the first deposit small and do a small withdrawal test.</li></ol>
<h2>Practical task</h2><p>Open your broker's account types table, work out the cost of one lot on Standard and Raw Spread with the calculator above, and comment under the video which one is cheaper for you and by how many dollars. Never post your broker account number.</p>"""
def sec(t):
    m,s=t.split(':');return int(m)*60+int(s)
KHULASA = ["Account ki qism ka asal farq: spread, commission, minimum deposit, lot size.","Standard: commission nahi, spread mein kharcha; Raw: spread kam, commission alag.","Misal: Standard $12, Raw $8 per lot; zyada trade karne wale ke liye Raw aksar sasta.","Cent: chhoti raqam se asli tajurba; Pro: tajurbakar log; Swap-free: admin fee ki shart parhein.","Demo: MT5 mein File, phir Open an Account; balance asli jitna rakhein.","KYC: shanakhti card, pata ka saboot (3-6 mahine), selfie; account apne naam par."]
FAQ = [("What is the difference between a Standard and a Raw Spread account?","A Standard account has no separate commission; the broker earns inside a wider spread (about 1-1.5 pips on EUR/USD). A Raw Spread or ECN account has spreads from about 0.0 pips plus a separate commission, usually about $6-7 per lot round trip."),("Which forex account is best for beginners?","Usually a Standard account, because the cost is simple: the spread you see is the whole cost. Frequent traders often save with a Raw Spread account, and a Cent account suits very small capital."),("How do I open a demo account in MT5?","In MT5 click File, then Open an Account, search your broker, choose demo, then pick the server, account type, leverage and deposit. Or press the demo button in your broker's client area."),("What documents are needed for forex KYC?","Proof of identity (ID card, passport or driving licence), proof of address (utility bill or bank statement, usually issued within 3-6 months) and a selfie or video verification."),("Is a swap-free account free of all charges?","No. It has no swap, but many brokers charge a flat admin fee after a grace period, for example after 3 or 7 days. Read the terms."),("سٹینڈرڈ اور را سپریڈ اکاؤنٹ میں کیا فرق ہے؟","سٹینڈرڈ میں کمیشن نہیں، خرچ سپریڈ کے اندر ہوتا ہے۔ را سپریڈ میں سپریڈ بہت کم اور ہر ٹریڈ پر الگ کمیشن ہوتا ہے۔"),("کے وائی سی میں کون سے کاغذات چاہیے؟","شناختی کارڈ یا پاسپورٹ، بجلی گیس پانی کا بل یا بینک سٹیٹمنٹ، اور سیلفی تصدیق۔"),("Demo account kaise banayein?","MT5 mein File, phir Open an Account, broker ka naam search karein aur demo chunein.")]

TAKES = ["Zero spread is not free: look at the total cost.","Keep your demo balance the same as your real money.","KYC is not a burden, it is your protection."]
_OLD_TAKES = ["A broker's website label is a claim, not proof.","Principal means the broker itself is your counterparty.","Regulation matters more than the broker model."]
s = open(SRC, encoding='utf-8').read()
old_vid = 'Dp_UJqjSHxw'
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
        n['itemListElement'][-1]['name'] = 'Lesson 4.3: Forex account types, demo account and KYC'
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID).replace(OLDURL, URL)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
# hero
s = re.sub(r'<span>Lesson 4\.2</span>', '<span>Lesson 4.3</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 4 · Lesson 4.3 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
LEAD = "Same broker, same pair, same trade size: Imran paid $12 and Zain paid $8 only because they chose different account types. Lesson 4.3 of Forex Basics: Zero to Hero explains forex account types (Standard, Raw Spread/ECN, Cent, Pro, Swap-free) with a free cost calculator, how to open a demo account in MT5, demo mistakes, and the KYC documents brokers ask for."
s = re.sub(r'<p class="ls-lead">.*?</p>', f'<p class="ls-lead">{LEAD}</p>', s, 1, flags=re.S)
s = re.sub(r'Updated \d+ \w+ 2026', 'Updated '+DATEH, s)
s = re.sub(r'img/forex-basics/how-to-check-forex-broker-regulated-report-card-3d-lesson-4-2', HERO, s)

s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', r'\g<1>'+HERO_ALT, s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+VID+r'\?rel=0" title=")[^"]*', r'\g<1>'+H1+' – video lesson', s, 1)
s = s.replace('Watch in Urdu / Hindi · 13:36', 'Watch in Urdu / Hindi · '+LEN)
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
s = re.sub(r'<div class="rel">.*?</div>', '<div class="rel"><a href="lesson-how-to-check-forex-broker-regulated-safe.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/Dp_UJqjSHxw/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.2: How to check if a forex broker is regulated</span></a><a href="lesson-types-of-forex-brokers-ecn-stp-market-maker.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/BVk3aoJqXtY/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 4.1: Types of forex brokers</span></a></div>', s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', '<nav class="pn" aria-label="Lessons"><a href="lesson-how-to-check-forex-broker-regulated-safe.html"><small>‹ Previous lesson</small><b>How to check if a forex broker is regulated (Lesson 4.2)</b></a><a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Deposits, withdrawals and legal position (Lesson 4.4)</b></a></nav>', s, 1, flags=re.S)
s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>'+URL, s, count=1)
s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>'+URL, s, count=1)
assert f'<link rel="canonical" href="{URL}"' in s, 'canonical mismatch'
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid))
