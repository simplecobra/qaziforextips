import re, json, html, sys
SRC = 'lesson-swap-commission-spread-trading-costs.html'
OUT = 'lesson-what-is-leverage-in-forex.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]
YT_TITLE = 'Leverage in Forex Trading for Beginners | How Leverage Works & How Much to Use? Urdu/Hindi'
TITLE = 'What is Leverage in Forex? 1:100 vs 1:500 Explained | Lesson 3.1'
DESC = 'What is leverage in forex trading? 1:100, 1:500 and 1:1000 explained with a $100 account: margin, why high leverage does not raise your loss, legal limits and the best leverage for beginners.'
H1 = 'What is leverage in forex? 1:100 vs 1:500 with a $100 account (Lesson 3.1)'
HERO = 'img/forex-basics/what-is-leverage-in-forex-margin-3d-lesson-3-1'
HERO_ALT = '3D leverage in forex: a $100 margin on the long arm of a lever lifts a $10,000 gold block at 1:100 leverage; your risk comes from lot size and stop loss, not leverage (Lesson 3.1)'
DATE = '2026-11-30'
LEN = '8:23'; DUR = 'PT8M23S'
CH = [("0:00","How can $100 open a $10,000 trade?"),("0:40","Lesson 3.1 intro"),("0:50","What is leverage? (car jack example)"),("1:10","1:100, 1:500 and 1:1000 meaning"),("1:36","Is leverage free money? Margin in one line"),("2:15","Why small accounts need leverage"),("2:39","Biggest myth: high leverage = high loss?"),("3:39","When leverage becomes dangerous"),("4:02","Gold example on a $100 account"),("4:47","Legal leverage limits (1:30, 1:50)"),("5:33","How to check leverage in MT5"),("5:50","Best leverage for a $100 account: 3 steps"),("6:43","3 leverage myths"),("7:10","Practical task"),("7:35","Summary and next lesson")]
def sec(t):
    m,s=t.split(':');return int(m)*60+int(s)
COVERS = ["What leverage is, explained with a car jack","What 1:100, 1:500 and 1:1000 mean: $100 opens up to $10,000, $50,000 or $100,000","Is leverage free money? Margin explained in one line","Why a $100 account needs leverage: 0.01 lot EURUSD is about $1,100","The biggest myth: 1:100 vs 1:500, same trade, same $2 loss","When leverage becomes dangerous: 0.10 lot gold on a $100 account","Legal leverage limits: 1:30 in Europe, UK and Australia, 1:50 in the USA","Where to see and change your leverage in MT5","Best leverage for beginners: risk first, then lot size, then leverage","3 leverage myths and a 5-minute demo task"]
NOTES = """<h2>How can $100 open a $10,000 trade?</h2><p>Your account has only $100, yet MT5 lets you open a trade worth $10,000. Is the broker giving you free money? Does higher leverage mean more profit? Is a 1:1000 account better than 1:100? This lesson answers all three with one simple $100 account, and ends with a 3-step method to decide how much leverage you actually need.</p>
<h2>What is leverage in forex? The car jack</h2><p>You cannot lift a car with your hands, but turn the small handle of a jack and the whole car rises. <b>Leverage</b> does the same in forex: a small amount of your money opens a much bigger trade. Your money is the handle; the trade is the car.</p>
<h2>What 1:100, 1:500 and 1:1000 mean</h2><p>Leverage is written as a ratio. <b>1:100</b> means each $1 of yours can open a $100 position.</p>
<table><tr><th>Leverage</th><th>Largest position a $100 account can open</th></tr><tr><td>1:100</td><td>$10,000</td></tr><tr><td>1:500</td><td>$50,000</td></tr><tr><td>1:1000</td><td>$100,000</td></tr></table>
<h2>Is leverage free money? Margin in one line</h2><p>Where does the other $9,900 come from? Nowhere. The broker does not give you that money: you cannot withdraw it or spend it. You only take the profit or loss of the bigger position. To open it, a small part of your own balance is set aside; this is called <b>margin</b>. Margin is not a fee: it comes back the moment the trade closes. The higher the leverage, the less margin is set aside. Margin, free margin and equity are the topic of the next lesson.</p>
<h2>Why a small account needs leverage</h2><p>The smallest EURUSD trade, <b>0.01 lot</b>, is 1,000 euros, about <b>$1,100</b>. With $100 and no leverage you could not open even that. For a small account leverage is not a luxury, it is what makes trading possible at all. At 1:100 the 0.01 lot needs only about <b>$11</b> of margin; at 1:500 about $2.20.</p>
<h2>The biggest myth: does high leverage mean a bigger loss?</h2><p>Two friends each have $100. One uses 1:100, the other 1:500. Both buy EURUSD with <b>0.01 lot</b> and a <b>20 pip stop loss</b>, and both get stopped out. Who lost more?</p>
<table><tr><th></th><th>Friend A</th><th>Friend B</th></tr><tr><td>Leverage</td><td>1:100</td><td>1:500</td></tr><tr><td>Trade</td><td>0.01 lot, SL 20 pips</td><td>0.01 lot, SL 20 pips</td></tr><tr><td>Margin locked</td><td>≈ $11</td><td>≈ $2.20</td></tr><tr><td><b>Loss</b></td><td><b>$2</b></td><td><b>$2</b></td></tr></table>
<p>Exactly the same: 20 pips × $0.10 per pip = $2. A loss is made by two things, your <b>lot size</b> and your <b>stop loss</b> (see <a href="lesson-lot-size-pip-value-calculation.html">Lesson 2.2</a> for pip value). The only difference was how much margin was locked. <b>Leverage gives you the power to open a trade; your lot size decides your loss.</b></p>
<h2>So where is the danger? The gold example</h2><p>Think of leverage as a car's top speed. The speedometer may go to 240, but a sensible driver drives at 60: accidents come from the foot, not the meter. High leverage simply <b>allows</b> you to go far too fast.</p><p>A $100 account wants to open <b>0.10 lot of gold</b> (10 ounces, about $38,000 at $3,800). At 1:100 the margin is about $380, so the trade will not open. At 1:500 the margin is about $76, so it opens. But on 0.10 lot every $1 move in gold is <b>$10</b>, and a $10 move in gold is very normal: a $10 move against you wipes out the whole $100. <b>Being able to open a trade and being able to survive it are two different things.</b></p>
<h2>Legal leverage limits</h2><p>Regulators in Europe (ESMA), the UK (FCA) and Australia (ASIC) cap retail leverage on major currency pairs at <b>1:30</b>; in the USA the cap is <b>1:50</b>. They introduced these limits because high leverage was making ordinary traders lose money too fast. So a broker offering 1:1000 or 1:2000 is not giving you a gift. Many brokers also reduce leverage themselves around big news and the weekend, so never trade relying on your maximum leverage. The legal position in Pakistan and India comes in Module 4.</p>
<h2>Where to see your leverage in MT5</h2><p>Open the <b>Navigator</b> and hover over your account: the leverage is shown there. Changing it is usually done in your broker's personal area on its website ("Change leverage"). Leverage itself has no fee and no interest.</p>
<h2>Best leverage for a $100 account: 3 steps</h2><ol><li><b>Risk first:</b> decide how much you will risk per trade. On a small account 2 to 3%: 2% of $100 = $2.</li><li><b>Then lot size:</b> from your stop loss. With a 20 pip stop loss, 0.01 lot risks $2. Use the <a href="lot-size-calculator.html">lot size calculator</a>.</li><li><b>Leverage last:</b> just enough that this lot opens comfortably. 0.01 lot needs about $11 at 1:100, so 1:100 is already enough.</li></ol><p>When your lot size follows your risk, your loss stays under control whether the account is 1:100 or 1:1000. More detail in the <a href="guide-what-is-leverage.html">leverage and margin guide</a>.</p>
<h2>3 leverage myths</h2><ol><li><b>"More leverage, more profit."</b> Wrong: profit and loss come from lot size.</li><li><b>"The broker gives me 1,000 times my money."</b> Wrong: you never receive that money, you only open a bigger trade.</li><li><b>"If the trade opens, I should open it."</b> Wrong: opening and surviving are different things.</li></ol>
<h2>Practical task (5 minutes on demo)</h2><p>In MT5 check your account's leverage in the Navigator. Open a 0.01 lot EURUSD trade and see in the Trade tab how much margin was set aside. Tell us in the YouTube comments: is your leverage 1:100, 1:500 or 1:1000? Next lesson 3.2: margin, free margin and equity, and where to see them in MT5.</p>"""
KHULASA = ["Leverage aik jack ki tarah hai: chhoti raqam se bari trade khul jati hai.","1:100 ka matlab: $1 se $100 ki trade. $100 account par 1:100 = $10,000, 1:500 = $50,000, 1:1000 = $100,000.","Broker paisa deta nahi: account se thori raqam (margin) side par rakhi jati hai jo trade band hote hi wapas aa jati hai.","0.01 lot EURUSD takreeban $1,100 ki hoti hai: chhote account ke liye leverage zaroorat hai, shauq nahi.","1:100 aur 1:500, dono par 0.01 lot aur 20 pip SL = $2 nuqsan. Nuqsan lot size aur stop loss se banta hai, leverage se nahi.","Khatra: zyada leverage bari trade khulne deta hai. $100 par gold 0.10 lot: $10 ki move aur poora account khatam.","Qanooni hadd: Europe, UK, Australia 1:30, America 1:50.","Tarteeb: pehle risk (2-3%), phir lot size, aakhir mein leverage."]
FAQ = [("What is leverage in forex trading?","Leverage lets a small amount of your money control a bigger position. At 1:100, each $1 opens a $100 position, so a $100 account can open up to $10,000. The broker does not give you the money; it sets aside margin from your balance."),
("Does high leverage increase risk?","Not by itself. Two traders with 1:100 and 1:500 leverage who open the same 0.01 lot EURUSD trade with a 20 pip stop loss both lose $2. Risk comes from lot size and stop loss; high leverage only allows you to open much bigger trades, which is where the danger lies."),
("What is the best leverage for a $100 account?","Decide your risk first (2-3% = $2-3), then pick the lot size from your stop loss (0.01 lot for 20 pips), then use just enough leverage to open it. 0.01 lot EURUSD needs about $11 margin at 1:100, so 1:100 is enough."),
("What is the maximum legal leverage?","Retail traders get at most 1:30 on major pairs in Europe, the UK and Australia, and 1:50 in the USA. Offshore brokers offer 1:500 to 1:2000."),
("لیوریج کیا ہے؟","لیوریج سے آپ کی چھوٹی رقم سے بڑی ٹریڈ کھلتی ہے۔ 1:100 کا مطلب ہے ایک ڈالر سے 100 ڈالر کی ٹریڈ۔ بروکر پیسے نہیں دیتا، آپ کے اکاؤنٹ سے مارجن ایک طرف رکھا جاتا ہے۔"),
("کیا زیادہ لیوریج سے نقصان زیادہ ہوتا ہے؟","نہیں۔ ایک ہی لاٹ اور ایک ہی سٹاپ لاس پر 1:100 اور 1:500 دونوں کا نقصان برابر ہوتا ہے۔ نقصان لاٹ سائز اور سٹاپ لاس سے بنتا ہے۔"),
("Leverage kitna rakhna chahiye?","Pehle risk tay karein, phir lot size, aakhir mein leverage. $100 account par 0.01 lot ke liye 1:100 kaafi hai.")]
TAKES = ["Leverage gives you the power to open a trade; your lot size decides your loss.","Being able to open a trade and being able to survive it are two different things.","Risk first, then lot size, then leverage."]
s = open(SRC, encoding='utf-8').read()
old_vid = '1Mp7pupVcmk'
# head
s = re.sub(r'<title>.*?</title>', f'<title>{TITLE}</title>', s, 1)
for k in ['description','twitter:title','twitter:description']:
    pass
s = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>'+DESC, s, 1)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>'+TITLE, s, 1)
s = re.sub(r'(<meta property="og:description" content=")[^"]*', r'\g<1>'+DESC, s, 1)
s = re.sub(r'(<meta name="twitter:title" content=")[^"]*', r'\g<1>'+TITLE, s, 1)
s = re.sub(r'(<meta name="twitter:description" content=")[^"]*', r'\g<1>'+DESC, s, 1)
s = s.replace('https://qaziforextips.com/lesson-swap-commission-spread-trading-costs.html', URL)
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
        n['itemListElement'][-1]['name'] = 'Lesson 3.1: What is leverage in forex?'
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
# hero
s = re.sub(r'<span>Lesson 2\.4</span>', '<span>Lesson 3.1</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 3 · Lesson 3.1 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
LEAD = "Your account has only $100, yet MT5 lets you open a $10,000 trade. This first lesson of Module 3 of Forex Basics: Zero to Hero explains leverage with a car jack and one $100 account: what 1:100, 1:500 and 1:1000 mean, why leverage is not free money (margin in one line), why two traders with 1:100 and 1:500 lose exactly the same $2, when leverage becomes dangerous on gold, the legal limits of 1:30 and 1:50, and the 3-step method to choose the best leverage for a small account."
s = re.sub(r'<p class="ls-lead">.*?</p>', f'<p class="ls-lead">{LEAD}</p>', s, 1, flags=re.S)
s = s.replace('Updated 28 November 2026', 'Updated 30 November 2026')
s = re.sub(r'img/forex-basics/swap-commission-spread-trading-costs-3d-lesson-2-4', HERO, s)

s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', r'\g<1>'+HERO_ALT, s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+VID+r'\?rel=0" title=")[^"]*', r'\g<1>'+H1+' – video lesson', s, 1)
s = s.replace('Watch in Urdu / Hindi · 15:17', 'Watch in Urdu / Hindi · '+LEN)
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
s = re.sub(r'<div class="rel">.*?</div>', '<div class="rel"><a href="lesson-lot-size-pip-value-calculation.html"><small>Forex Basics</small><span>Lesson 2.2: Lot size and pip value</span></a><a href="guide-what-is-leverage.html"><small>Guide</small><span>Leverage and margin guide</span></a><a href="lot-size-calculator.html"><small>Free tool</small><span>Lot size calculator for forex and gold (XAUUSD)</span></a><a href="lesson-swap-commission-spread-trading-costs.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/1Mp7pupVcmk/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 2.4: Trade costs: spread, commission, swap and slippage</span></a></div>', s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', '<nav class="pn" aria-label="Lessons"><a href="lesson-swap-commission-spread-trading-costs.html"><small>‹ Previous lesson</small><b>Trade costs: spread, commission, swap and slippage (Lesson 2.4)</b></a><a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Margin, free margin and equity (Lesson 3.2)</b></a></nav>', s, 1, flags=re.S)
s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>'+URL, s, count=1)
s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>'+URL, s, count=1)
assert f'<link rel="canonical" href="{URL}"' in s, 'canonical mismatch'
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid))
