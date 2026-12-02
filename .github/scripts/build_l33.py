import re, json, html, sys
SRC = 'lesson-margin-free-margin-equity-margin-level.html'
OLDURL = 'https://qaziforextips.com/' + SRC
OUT = 'lesson-margin-call-and-stop-out.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]; DATEH = sys.argv[4]
m_,s_ = LEN.split(':'); DUR = f'PT{int(m_)}M{int(s_)}S'
YT_TITLE = 'Margin Call and Stop Out in Forex Explained (Urdu/Hindi) | Lesson 3.3'
TITLE = 'Margin Call and Stop Out in Forex Explained with a $100 Example | Lesson 3.3'
DESC = 'What is a margin call and a stop out in forex? Margin level formula, margin call at 100%, stop out at 50%, the stop out formula, a $100 table example and negative balance protection.'
H1 = 'Margin call and stop out in forex: explained with one $100 example (Lesson 3.3)'
HERO = 'img/forex-basics/margin-call-and-stop-out-forex-3d-lesson-3-3'
HERO_ALT = '3D margin call and stop out in forex: $100 account with 0.02 lot EURUSD and $22 margin, margin level 300% normal, 100% margin call and 50% stop out on a gauge (Lesson 3.3)'
CH = [("0:00","Why did my trade close by itself?"),("0:42","Margin level recap"),("0:57","Margin level formula"),("1:38","What is a margin call?"),("1:56","Margin call = fuel warning light"),("2:19","What is a stop out?"),("2:37","Margin call vs stop out"),("2:59","Full example in one table"),("3:24","Situation 1: 300%"),("3:41","Situation 2: margin call at 100%"),("3:57","Stop out formula"),("4:18","Situation 3: stop out at 50%"),("4:38","Ali vs Bilal: lot size and stop out"),("5:38","Different brokers, different levels"),("6:06","Which trade closes first?"),("6:18","Weekend gap: can balance go negative?"),("6:44","Negative balance protection"),("7:10","5 rules to avoid a stop out"),("7:56","Practical task"),("8:18","Summary"),("9:05","Next lesson: $1,000 at 1:500")]
def sec(t):
    m,s=t.split(':');return int(m)*60+int(s)
COVERS = ["Why your trade can close by itself","Margin level formula: Equity ÷ Margin × 100","Margin call (usually 100%): a warning, no new trade opens","Stop out (usually 50%): the broker closes the trade and the loss becomes final","Stop out formula: Margin × Stop Out % ÷ 100","One table: $100, 0.02 lot EURUSD, margin $22 → 300%, 100%, 50%","Ali vs Bilal: 0.02 lot vs 0.05 lot (390 vs 90 pips to margin call)","Largest losing trade closes first","Weekend gaps and negative balance protection","5 rules to protect your account, plus a demo task"]
NOTES = """<h2>Why did my trade close by itself?</h2><p>You opened a trade, the market went against you, the loss kept growing and suddenly the trade closed on its own. The broker did not take your money and your account is not broken: this is a <b>stop out</b>, and before it you usually get a <b>margin call</b>. Both depend on one number: the <b>margin level</b>.</p>
<h2>Margin level formula</h2><p><b>Margin level = Equity ÷ Margin × 100.</b> Equity is the money in your account right now, including floating profit or loss. Margin is the money the broker holds as security for your open trade (see <a href="lesson-margin-free-margin-equity-margin-level.html">Lesson 3.2</a>). With equity $100 and margin $22 the margin level is about 455%. The higher it is, the safer the account.</p>
<h2>What is a margin call?</h2><p>When the margin level falls to the broker's first limit, usually <b>100%</b>, you get a margin call. At 100% your equity equals your margin and free margin is zero. Think of a car's fuel warning light: the light comes on, but the car is still running. The broker usually does not close your trade at a margin call; the bottom line in MT5 turns red and you cannot open any new trade.</p>
<h2>What is a stop out?</h2><p>If the loss keeps growing and the margin level falls to the broker's second limit, usually <b>50%</b>, the broker closes your trade automatically. This is the stop out. It protects you from losing more than the money in your account, but the loss becomes final: even if the market comes back, your trade is already closed.</p>
<p><b>In one line:</b> a margin call is a warning; a stop out is the broker closing your trade.</p>
<h2>The full example in one table</h2><p>$100 account, leverage 1:100, 0.02 lot EURUSD, margin $22. Margin call at 100%, stop out at 50%.</p>
<table><tr><th></th><th>Situation 1</th><th>Situation 2</th><th>Situation 3</th></tr><tr><td>Floating loss</td><td>−$34</td><td>−$78</td><td>−$89</td></tr><tr><td>Equity</td><td>$66</td><td>$22</td><td>$11</td></tr><tr><td>Used margin</td><td>$22</td><td>$22</td><td>$22</td></tr><tr><td>Free margin</td><td>$44</td><td>$0</td><td>−$11</td></tr><tr><td>Margin level</td><td>300%</td><td>100%</td><td>50%</td></tr><tr><td>Status</td><td>Normal</td><td>Margin call</td><td>Stop out</td></tr></table>
<h2>Stop out formula</h2><p><b>Equity at stop out = Margin × Stop Out % ÷ 100.</b> In our example: 22 × 50 ÷ 100 = <b>$11</b>. So the trade closes when the loss reaches $89 and only $11 is left: from $100 to $11.</p>
<h2>Ali vs Bilal: the lot decides how close the stop out is</h2><p>Both have $100, 1:100 and a EURUSD trade. Ali takes 0.02 lot (margin $22, $0.20 per pip); Bilal takes 0.05 lot (margin $55, $0.50 per pip). The market moves 150 pips against both.</p>
<table><tr><th></th><th>Ali (0.02 lot)</th><th>Bilal (0.05 lot)</th></tr><tr><td>Margin call at</td><td>390 pips</td><td>90 pips</td></tr><tr><td>Stop out at</td><td>445 pips</td><td>145 pips</td></tr><tr><td>After 150 pips</td><td>Equity $70 (≈318%)</td><td>Stopped out, $27.50 left</td></tr></table>
<p>Same account, same market: only the lot is different. <b>The bigger the lot, the closer the stop out.</b> Size your trades with the <a href="lot-size-calculator.html">lot size calculator</a>.</p>
<h2>Are the levels the same at every broker?</h2><p>No. One broker may use margin call 100% and stop out 50%, another 80% and 20%, and it can change by account type. Check your broker's account types page or ask support. If several trades are open, most brokers close the trade with the largest loss first, then check the margin level again.</p>
<h2>Can the balance go negative?</h2><p>Normally the stop out stops you before zero. But after a weekend gap the market can open far beyond the stop out price, so the account can go negative (for example −$20). With <b>negative balance protection</b> the broker resets it to zero and does not ask for extra money. It is mandatory for retail clients of regulated brokers in Europe and the UK; with other brokers, check before you open an account.</p>
<h2>5 rules to protect your account</h2><ol><li>Keep the lot small: leverage is not a reason to open a big trade.</li><li>Put a stop loss on every trade: stop loss is your decision, stop out is the broker's.</li><li>Do not open many trades at once: more margin means less free margin.</li><li>Know your broker's margin call and stop out levels.</li><li>Do not hold a losing trade just hoping the market comes back.</li></ol>
<h2>Practical task</h2><p>Find your broker's margin call and stop out levels, open a 0.01 lot trade on a demo account and watch the margin level. Next lesson 3.4: a $1,000 account at 1:500 on gold, step by step.</p>"""
KHULASA = ["Margin level = Equity ÷ Margin × 100. Zyada = safe, kam = khatra.","Margin call: aam taur par 100%. Sirf warning, nayi trade nahi khulti.","Stop out: aam taur par 50%. Broker trade khud band karta hai, loss pakka.","Stop out wali equity = Margin × Stop out % ÷ 100 (22 × 50 ÷ 100 = $11).","Misaal: $100, 0.02 lot, margin $22 → loss $34 = 300%, $78 = 100%, $89 = 50%.","Ali 0.02 lot: margin call 390 pips par. Bilal 0.05 lot: sirf 90 pips par.","Kai trades hon to sab se zyada loss wali pehle band hoti hai.","Gap mein balance minus ho sakta hai; negative balance protection wala broker behtar.","Chhota lot aur har trade par stop loss: stop out tak pohanchna hi nahi."]
FAQ = [("What is a margin call in forex?","A margin call happens when your margin level falls to the broker's limit, usually 100%. Your equity equals your margin, free margin is zero and you cannot open new trades. It is a warning; the trade is usually not closed yet."),
("What is a stop out in forex?","A stop out happens when the margin level falls to the broker's stop out level, often 50%. The broker closes your trades automatically, starting with the largest loss, and the loss becomes final."),
("How do I calculate the stop out level?","Equity at stop out = Margin × Stop Out % ÷ 100. With $22 margin and a 50% stop out, the trade closes when equity falls to $11."),
("What is the difference between margin call and stop out?","A margin call is a warning (usually at 100%); a stop out is the automatic closing of your trades (usually at 50%). Levels differ by broker."),
("Can my forex balance go negative?","After a big gap it can. Brokers with negative balance protection reset a negative balance to zero; it is mandatory for retail clients of regulated brokers in Europe and the UK."),
("مارجن کال اور سٹاپ آؤٹ میں کیا فرق ہے؟","مارجن کال صرف وارننگ ہے، عام طور پر سو فیصد پر۔ سٹاپ آؤٹ پر بروکر ٹریڈ خود بند کر دیتا ہے، عام طور پر پچاس فیصد پر۔"),
("سٹاپ آؤٹ سے کیسے بچیں؟","لاٹ چھوٹا رکھیں، ہر ٹریڈ پر سٹاپ لاس لگائیں، اور ایک ساتھ بہت ساری ٹریڈز نہ کھولیں۔"),
("Margin call kya hota hai?","Jab margin level 100% par aa jaye: equity aur margin barabar, free margin zero. Yeh warning hai, nayi trade nahi khulti.")]
TAKES = ["A margin call is a warning; a stop out is the broker closing your trade.","Equity at stop out = Margin × Stop Out % ÷ 100.","The bigger the lot, the closer the stop out."]
s = open(SRC, encoding='utf-8').read()
old_vid = 'U_iC5tWLOgk'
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
        n['itemListElement'][-1]['name'] = 'Lesson 3.3: Margin call and stop out'
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID).replace(OLDURL, URL)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
# hero
s = re.sub(r'<span>Lesson 3\.2</span>', '<span>Lesson 3.3</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 3 · Lesson 3.3 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
LEAD = "Your trade closed by itself and you did not close it? This third lesson of Module 3 of Forex Basics: Zero to Hero explains margin call and stop out with one $100 account at 1:100: the margin level formula, why a margin call at 100% is only a warning, why the broker closes your trade at a 50% stop out, the stop out formula, a three-situation table (300%, 100%, 50%), Ali vs Bilal (0.02 vs 0.05 lot), which trade closes first, weekend gaps and negative balance protection."
s = re.sub(r'<p class="ls-lead">.*?</p>', f'<p class="ls-lead">{LEAD}</p>', s, 1, flags=re.S)
s = re.sub(r'Updated \d+ \w+ 2026', 'Updated '+DATEH, s)
s = re.sub(r'img/forex-basics/margin-free-margin-equity-margin-level-3d-lesson-3-2', HERO, s)

s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', r'\g<1>'+HERO_ALT, s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+VID+r'\?rel=0" title=")[^"]*', r'\g<1>'+H1+' – video lesson', s, 1)
s = s.replace('Watch in Urdu / Hindi · 7:50', 'Watch in Urdu / Hindi · '+LEN)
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
s = re.sub(r'<div class="rel">.*?</div>', '<div class="rel"><a href="lesson-margin-free-margin-equity-margin-level.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/U_iC5tWLOgk/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 3.2: Margin, free margin, equity and margin level</span></a><a href="lesson-what-is-leverage-in-forex.html"><small>Forex Basics</small><span>Lesson 3.1: What is leverage?</span></a><a href="guide-what-is-leverage.html"><small>Guide</small><span>Leverage and margin guide</span></a><a href="lot-size-calculator.html"><small>Free tool</small><span>Lot size calculator for forex and gold (XAUUSD)</span></a></div>', s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', '<nav class="pn" aria-label="Lessons"><a href="lesson-margin-free-margin-equity-margin-level.html"><small>‹ Previous lesson</small><b>Margin, free margin, equity and margin level (Lesson 3.2)</b></a><a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>$1,000 at 1:500: full example (Lesson 3.4)</b></a></nav>', s, 1, flags=re.S)
s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>'+URL, s, count=1)
s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>'+URL, s, count=1)
assert f'<link rel="canonical" href="{URL}"' in s, 'canonical mismatch'
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid))
