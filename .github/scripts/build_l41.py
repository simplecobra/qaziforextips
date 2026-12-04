import re, json, html, sys
SRC = 'lesson-gold-lot-size-leverage-margin.html'
OLDURL = 'https://qaziforextips.com/' + SRC
OUT = 'lesson-types-of-forex-brokers-ecn-stp-market-maker.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]; DATEH = sys.argv[4]
m_,s_ = LEN.split(':'); DUR = f'PT{int(m_)}M{int(s_)}S'
YT_TITLE = 'Types of Forex Brokers: ECN vs STP vs Market Maker (Urdu/Hindi) | Lesson 4.1'
TITLE = 'Types of Forex Brokers: ECN vs STP vs Market Maker, A-Book & B-Book | Lesson 4.1'
DESC = 'Types of forex brokers explained: market maker (dealing desk), STP and ECN, how each earns (fixed spread, mark-up, raw spread + commission), A-book vs B-book vs hybrid, and a 30-second execution policy test.'
H1 = 'Types of forex brokers: ECN vs STP vs market maker, A-book and B-book (Lesson 4.1)'
HERO = 'img/forex-basics/types-of-forex-brokers-ecn-stp-market-maker-3d-lesson-4-1'
HERO_ALT = '3D forex broker types: market maker, STP and ECN broker, with A-book and B-book order flow between trader, broker and liquidity providers (Lesson 4.1)'
CH = [("0:00","Website says ECN: is it true?"),("1:12","What is a forex broker and why we need one"),("2:35","Market maker (dealing desk) broker"),("4:19","STP broker and spread mark-up"),("5:18","ECN broker: raw spread + commission"),("6:31","Quiz 1: which broker type?"),("7:12","A-book vs B-book vs hybrid"),("8:40","30-second test: execution policy"),("10:03","Quiz 2: what does principal mean?"),("10:57","Which broker type is best for you?"),("12:44","Today's task"),("13:27","Summary and next lesson")]
def sec(t):
    m,s=t.split(':');return int(m)*60+int(s)
COVERS = ["Why you cannot trade directly with banks: no central exchange, big sizes, credit agreements","A broker = the shop between you and the big market","Market maker (dealing desk): takes the other side, makes its own price, often a fixed spread","Conflict of interest, and why regulation matters more than the model","STP: passes orders to liquidity providers and earns a spread mark-up (0.3 + 1.2 = 1.5 pips)","ECN: raw spread plus commission (0.2 pip + $7 per lot = about $9 vs $12 standard)","DMA in one line","A-book vs B-book vs hybrid: who carries the risk of your trade","30-second test: principal, counterparty, agent and symmetric slippage in the execution policy","Which account suits scalpers, swing traders and small accounts"]
NOTES = """<h2>A website says "True ECN". Is it true?</h2><p>Many broker websites show big words like <b>True ECN</b> and <b>raw spread</b>. But the same broker's legal documents may say it is the <b>counterparty</b> to every trade: when you buy, the broker sells. This lesson explains the broker types and shows how to check the truth yourself. Examples are illustrative; no broker is named.</p>
<h2>What is a forex broker and why do we need one?</h2><p>Forex has no single central exchange like a stock market; it is a network of banks and large firms (see <a href="lesson-how-forex-brokers-work.html">Lesson 1.3: where your trade goes</a>). Banks deal in very large amounts and only with counterparties they trust and have agreements with. A broker is the middle company: it gives you a platform such as MT5, holds your money, shows prices and fills your buy and sell orders. Think of a wholesale market (a truckload only) and the neighbourhood shop (even one kilo): the broker is your shop.</p>
<h2>Market maker (dealing desk) broker</h2><p>A market maker does not send your order on: when you buy, it sells to you; when you sell, it buys from you. It makes its own price and often offers a fixed spread, for example 2 pips on EUR/USD in normal conditions; in fast markets or big news the conditions can change and you may see a <b>requote</b> (see <a href="lesson-swap-commission-spread-trading-costs.html">Lesson 2.4</a>). Because your loss can be the broker's profit, there is a <b>conflict of interest</b>. That does not make every market maker a cheat: many large regulated brokers work this way. The real question is whether the broker is under a strong regulator.</p>
<h2>STP broker: the postman</h2><p>STP means the order is passed straight on to liquidity providers (banks and large firms). The broker earns by adding a <b>mark-up</b> to the spread:</p>
<table><tr><th>Liquidity provider spread</th><th>Broker mark-up</th><th>Spread you see</th></tr><tr><td>0.3 pip</td><td>1.2 pip</td><td>1.5 pip (no separate commission)</td></tr></table>
<h2>ECN broker: raw spread + commission</h2><p>An ECN works like a large online marketplace where quotes from many banks, liquidity providers and traders meet. The spread can be close to zero (<b>raw spread</b>) and the broker charges a commission instead.</p>
<table><tr><th>Account</th><th>Spread</th><th>Commission (1 lot)</th><th>Total cost</th></tr><tr><td>Raw / ECN</td><td>0.2 pip ($2)</td><td>$7</td><td>about $9</td></tr><tr><td>Standard</td><td>1.2 pip ($12)</td><td>$0</td><td>$12</td></tr></table>
<p>The cost is transparent, but during big news the raw spread can widen sharply. <b>DMA</b> (direct market access) is similar to ECN and is mostly for large and professional traders.</p>
<h2>A-book vs B-book vs hybrid</h2><p>The labels above are mostly what the broker says about itself. The real question is <b>who carries the risk of your trade</b>.</p>
<table><tr><th>Model</th><th>What happens to your trade</th><th>Your loss is the broker's profit?</th></tr><tr><td>A-book</td><td>Passed on to a liquidity provider; broker earns spread/commission</td><td>No</td></tr><tr><td>B-book</td><td>Kept in-house; broker is your counterparty</td><td>Yes</td></tr><tr><td>Hybrid</td><td>Consistently profitable or large traders routed out, others kept in-house</td><td>For the kept trades</td></tr></table>
<p>Most brokers run a hybrid model. It is a normal business practice that regulated brokers must run within the law, but it means an "ECN" or "STP" label is no guarantee that your trade goes to the market.</p>
<h2>The 30-second test: read the order execution policy</h2><p>Good regulated brokers (especially in Europe, the UK and Australia) publish an <b>order execution policy</b>, usually in the legal / terms / documents section at the bottom of the website. Look for:</p><ol><li><b>Principal / counterparty</b>: the broker itself legally stands against your trade.</li><li><b>Agent</b>: the broker passes your order to someone else to fill.</li><li><b>Symmetric slippage</b>: price improvement is passed to you, not only worse prices.</li><li><b>Hedge</b>: the broker may offset its own exposure in the outside market.</li></ol><p>A principal broker can still give good service and an "ECN" broker can still be poor: read the document, check total cost and slippage, and above all check regulation (next lesson).</p>
<h2>Which broker type is best for you?</h2><ul><li><b>Scalper</b> (many small trades, a few pips): cost per trade, execution speed and slippage matter most; a raw spread + commission account is usually cheaper.</li><li><b>Swing trader</b> (days, 100-200 pip targets): 1-2 pips of spread is small; a standard account is fine, but check the <a href="lesson-swap-commission-spread-trading-costs.html">swap</a>.</li><li><b>New trader with a small account</b>: choose a well-regulated broker with a low minimum deposit, small lots and easy withdrawals; compare the total cost, not "zero commission" ads; avoid trading big news.</li></ul><p>Forex laws differ by country; Pakistan and India are covered in a separate lesson of this module.</p>
<h2>Practical task</h2><p>Open your broker's website, find the order execution policy in the legal documents, and search for <i>principal</i>, <i>counterparty</i> and <i>agent</i>. Does it match the big words on the home page? If you cannot find it, ask support: "Are you the counterparty to my trades, or do you pass my orders on?" Share what you find in the YouTube comments.</p>"""
KHULASA = ["Broker = aap aur bari market ke darmiyan dukaan.","Market maker: aap ki trade ke samne khud broker, aksar fixed spread.","STP: dakiye ki tarah order aage, spread mein mark-up (0.3 + 1.2 = 1.5 pip).","ECN: raw spread + commission (0.2 pip + $7 = takreeban $9).","Asal farq A-book (risk aage) aur B-book (risk broker ke paas); zyada tar brokers hybrid.","Website ka label sirf daawa hai; saboot execution policy aur regulation mein.","Policy mein dhoondein: principal / counterparty, agent, symmetric slippage.","Scalper ke liye raw + commission; swing ke liye standard bhi theek; naye trader ke liye regulation pehle."]
FAQ = [("What are the types of forex brokers?","The common types are market maker (dealing desk), STP and ECN. Market makers take the other side of your trade, STP brokers pass orders to liquidity providers with a spread mark-up, and ECN brokers offer raw spreads plus a commission. Behind the labels, brokers run A-book, B-book or hybrid models."),
("What is the difference between ECN and STP?","An STP broker usually earns by adding a mark-up to the spread with no separate commission. An ECN broker shows a raw spread close to zero and charges a commission per lot. Both labels are used loosely, so check the broker's execution policy."),
("What is A-book and B-book in forex?","A-book means the broker passes your trade to a liquidity provider and earns from spread or commission. B-book means the broker keeps your trade in-house as your counterparty, so your loss is its profit. Most brokers use a hybrid of both."),
("Is a market maker broker a scam?","No. Many large regulated brokers are market makers. There is a conflict of interest, so the key question is whether the broker is under a strong regulator and follows a fair execution policy."),
("How can I know if my broker is ECN or market maker?","Read the order execution policy on the broker's website. If it says the company acts as principal or counterparty, the broker itself is on the other side of your trade; if it says it acts as agent, it passes your orders on."),
("بروکر کتنی قسم کے ہوتے ہیں؟","عام طور پر تین: مارکیٹ میکر، ایس ٹی پی اور ای سی این۔ پیچھے اصل فرق اے بُک اور بی بُک کا ہوتا ہے، اور زیادہ تر بروکرز دونوں چلاتے ہیں۔"),
("ای سی این بروکر کیا ہوتا ہے؟","ای سی این میں اسپریڈ تقریباً صفر ہوتا ہے اور بروکر ہر لاٹ پر کمیشن لیتا ہے، مثلاً صفر اعشاریہ دو پِپ اور سات ڈالر کمیشن۔"),
("ECN aur STP broker mein kya farq hai?","STP spread mein mark-up se kamata hai, ECN raw spread + commission leta hai. Sach jaanne ke liye broker ki execution policy parhein.")]
TAKES = ["A broker's website label is a claim, not proof.","Principal means the broker itself is your counterparty.","Regulation matters more than the broker model."]
s = open(SRC, encoding='utf-8').read()
old_vid = 'herjjgzmack'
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
        n['itemListElement'][-1]['name'] = 'Lesson 4.1: Types of forex brokers'
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID).replace(OLDURL, URL)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
# hero
s = re.sub(r'<span>Lesson 3\.4</span>', '<span>Lesson 4.1</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 4 · Lesson 4.1 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
LEAD = "A broker website says True ECN, but its legal document says it is your counterparty. The first lesson of Module 4 of Forex Basics: Zero to Hero explains what a forex broker is, why you cannot trade directly with banks, the market maker (dealing desk), STP and ECN models and how each earns, A-book vs B-book vs hybrid, a 30-second execution policy test, and which account suits scalpers, swing traders and small accounts. Two quiz questions inside."
s = re.sub(r'<p class="ls-lead">.*?</p>', f'<p class="ls-lead">{LEAD}</p>', s, 1, flags=re.S)
s = re.sub(r'Updated \d+ \w+ 2026', 'Updated '+DATEH, s)
s = re.sub(r'img/forex-basics/gold-lot-size-1-lot-vs-0-01-lot-3d-lesson-3-4', HERO, s)

s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', r'\g<1>'+HERO_ALT, s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+VID+r'\?rel=0" title=")[^"]*', r'\g<1>'+H1+' – video lesson', s, 1)
s = s.replace('Watch in Urdu / Hindi · 8:26', 'Watch in Urdu / Hindi · '+LEN)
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
s = re.sub(r'<div class="rel">.*?</div>', '<div class="rel"><a href="lesson-how-forex-brokers-work.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/Wq1d4XV4EM8/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 1.3: Where does your trade go?</span></a><a href="lesson-swap-commission-spread-trading-costs.html"><small>Forex Basics</small><span>Lesson 2.4: Spread, commission, swap and slippage</span></a><a href="lesson-gold-lot-size-leverage-margin.html"><small>Forex Basics</small><span>Lesson 3.4: Gold lot size, leverage and margin</span></a><a href="lot-size-calculator.html"><small>Free tool</small><span>Lot size calculator for forex and gold</span></a></div>', s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', '<nav class="pn" aria-label="Lessons"><a href="lesson-gold-lot-size-leverage-margin.html"><small>‹ Previous lesson</small><b>Gold lot size, leverage and margin (Lesson 3.4)</b></a><a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>How to choose a regulated broker (Lesson 4.2)</b></a></nav>', s, 1, flags=re.S)
s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>'+URL, s, count=1)
s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>'+URL, s, count=1)
assert f'<link rel="canonical" href="{URL}"' in s, 'canonical mismatch'
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid))
