import re, json, html, sys
SRC = 'lesson-margin-call-and-stop-out.html'
OLDURL = 'https://qaziforextips.com/' + SRC
OUT = 'lesson-gold-lot-size-leverage-margin.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]; DATEH = sys.argv[4]
m_,s_ = LEN.split(':'); DUR = f'PT{int(m_)}M{int(s_)}S'
YT_TITLE = 'Gold Lot Size Explained: 1 Lot vs 0.01 Lot & Margin (Urdu/Hindi) | Lesson 3.4'
TITLE = 'Gold Lot Size Explained: 1 Lot vs 0.01 Lot, Leverage & Margin | Lesson 3.4'
DESC = 'Gold (XAUUSD) lot size explained: 0.01 lot = 1 oz, 1 lot = 100 oz, why a $6.50 move cost $650 on a $1,000 account, leverage 1:100 vs 1:500, $700 margin, and the 1% lot size rule.'
H1 = 'Gold lot size explained: 1 lot vs 0.01 lot, leverage and margin (Lesson 3.4)'
HERO = 'img/forex-basics/gold-lot-size-1-lot-vs-0-01-lot-3d-lesson-3-4'
HERO_ALT = '3D gold lot size: 0.01 lot = 1 ounce, 0.10 lot = 10 ounces, 1 lot = 100 ounces of gold (XAUUSD); a $1 gold move is $100 on 1 lot (Lesson 3.4)'
CH = [("0:00","Why $6.50 cost $650"),("0:36","Gold is counted in dollars, not pips"),("1:05","Gold lot size: 0.01, 0.1 and 1 lot"),("1:54","Quiz: 1 lot gold loss"),("2:24","1 lot gold needs $350,000"),("2:48","Leverage and buying power explained"),("4:01","Gold margin calculation ($700)"),("4:37","Margin call on gold"),("4:53","Stop out on gold"),("5:23","Same account with 0.01 lot"),("5:47","Leverage vs lot size: real risk"),("6:13","How to calculate gold lot size (1% rule)"),("7:03","Broker stop out levels and gaps"),("7:26","Today's task"),("7:46","Summary")]
def sec(t):
    m,s=t.split(':');return int(m)*60+int(s)
COVERS = ["Count gold in dollars, not pips: the MT5 price is the price of 1 ounce","0.01 lot = 1 oz, 0.10 lot = 10 oz, 1 lot = 100 oz","$5 gold move = $5 / $50 / $500 on 0.01 / 0.10 / 1 lot","1 lot of gold at $3,500 = $350,000 trade value","Buying power = balance × leverage: 1:100 vs 1:350 vs 1:500","Margin = trade value ÷ leverage: $350,000 ÷ 500 = $700","Margin call at −$3 and stop out at −$6.50 on a $1,000 account","Same account with 0.01 lot: margin $7, loss $10 at −$10","Leverage decides the margin; the lot decides the loss","1% rule: $10 risk with a $5 stop loss = 0.02 lot"]
NOTES = """<h2>Why did a $6.50 gold move cost $650?</h2><p>Ahmed had $1,000 and opened a 1 lot buy on gold (XAUUSD). Gold fell only $6.50 and the broker closed the trade: $350 was left. The reason is not the market, it is the <b>lot size</b>. This lesson shows the full calculation (all numbers are an example: gold $3,500, leverage 1:500, margin call 100%, stop out 50%).</p>
<h2>Count gold in dollars, not pips</h2><p>The gold price you see in MT5 is the price of <b>one ounce</b>. If gold goes from $3,500 to $3,505, it moved $5. Forget pips for gold and look at the dollar move.</p>
<h2>Gold lot size: 0.01, 0.10 and 1 lot</h2>
<table><tr><th>Lot</th><th>Ounces</th><th>$1 gold move</th><th>$5 gold move</th></tr><tr><td>0.01</td><td>1 oz</td><td>$1</td><td>$5</td></tr><tr><td>0.10</td><td>10 oz</td><td>$10</td><td>$50</td></tr><tr><td>1.00 (standard lot)</td><td>100 oz</td><td>$100</td><td>$500</td></tr></table>
<p>Quiz from the video: you buy 1 lot and gold falls $5. The loss is <b>$500</b> (5 × 100 oz). If gold rises $5, the profit is the same $500. Check the contract size of your broker in MT5 → Symbol Specification (usually 100 for XAUUSD).</p>
<h2>1 lot of gold needs $350,000: leverage and buying power</h2><p>100 oz × $3,500 = <b>$350,000</b> trade value, but Ahmed has $1,000. <b>Buying power = balance × leverage</b> (see <a href="lesson-what-is-leverage-in-forex.html">Lesson 3.1</a>):</p>
<table><tr><th>Leverage</th><th>Buying power</th><th>Can he open 1 lot ($350,000)?</th></tr><tr><td>1:100</td><td>$100,000</td><td>No</td></tr><tr><td>1:350</td><td>$350,000</td><td>Just, but all $1,000 is locked as margin</td></tr><tr><td>1:500</td><td>$500,000</td><td>Yes</td></tr></table>
<h2>Gold margin calculation: $700</h2><p><b>Margin = trade value ÷ leverage</b> = $350,000 ÷ 500 = <b>$700</b>. This money is not spent; it is held as security and comes back when the trade closes (see <a href="lesson-margin-free-margin-equity-margin-level.html">Lesson 3.2</a>). Only $300 is left to absorb a loss, like a shopkeeper keeping Rs 700 of your Rs 1,000 as security.</p>
<h2>Margin call and stop out on gold</h2><p>Gold −$3 → loss $300 → equity $700 = margin → margin level 100%: <b>margin call</b>, no new trade opens. Gold −$6.50 → loss $650 → equity $350, half the margin → margin level 50%: <b>stop out</b>, the broker closes the trade (see <a href="lesson-margin-call-and-stop-out.html">Lesson 3.3</a>). Gold can move $150 in a single day, so $6.50 can take minutes.</p>
<h2>The same account with 0.01 lot</h2><p>Same $1,000, same 1:500, but 0.01 lot: the broker holds only <b>$7</b>. Gold −$10 → loss $10; gold −$50 → loss $50. The account keeps running. <b>Leverage only decides how much the broker holds; the lot decides how much you lose.</b> High leverage makes a big lot easy to open, which is why the lot calculation matters even more.</p>
<h2>How to calculate gold lot size (1% rule)</h2><ol><li>Risk 1% of the account: 1% of $1,000 = $10.</li><li>Measure the stop loss distance in dollars: say $5.</li><li>0.01 lot with a $5 stop loss = $5 loss.</li><li>To risk $10, double it: <b>0.02 lot</b>.</li></ol><p>With Ahmed's 1 lot and the same $5 stop loss, the loss would be $500: half the account in one trade. Do it in seconds with the free <a href="lot-size-calculator.html">lot size calculator for gold (XAUUSD)</a>.</p>
<h2>Brokers and gaps</h2><p>Stop out levels (50%, 30%, 20%) and gold margin differ by broker: check your broker's website before trading. In big news or weekend gaps a stop loss can fill a little further away, so always keep the risk low.</p>
<h2>Practical task</h2><p>On a demo account open a 0.01 lot trade on gold. Note the margin the broker held and how much a $1 gold move changed your profit. Then work out 1% of your own account. Next part: what a broker is and how to choose the right one.</p>"""
KHULASA = ["Gold ko dollar mein ginein: MT5 ki qeemat 1 ounce ki hai.","0.01 lot = 1 oz, 0.10 = 10 oz, 1 lot = 100 oz.","1 lot par gold $1 chale to $100 ka farq.","1 lot gold = $350,000; buying power = balance × leverage.","Margin = trade value ÷ leverage: 350,000 ÷ 500 = $700 (kharch nahi, zamanat).","$1,000 par 1 lot: $3 par margin call, $6.50 par stop out ($350 bache).","0.01 lot: margin sirf $7, $10 girne par loss sirf $10.","Khatra leverage mein nahi, bare lot mein hai.","1% rule: $10 risk, $5 SL → 0.02 lot."]
FAQ = [("What is the lot size in gold trading?","In most brokers 1 standard lot of gold (XAUUSD) is 100 ounces, 0.10 lot is 10 ounces and 0.01 lot is 1 ounce. Check the contract size in MT5 Symbol Specification."),
("How much is 1 lot of gold worth per $1 move?","On a 100-ounce contract, a $1 move in gold is $100 on 1 lot, $10 on 0.10 lot and $1 on 0.01 lot."),
("How much margin do I need for 1 lot of gold?","Margin = trade value ÷ leverage. At $3,500 per ounce, 1 lot is $350,000; at 1:500 the margin is $700, at 1:100 it is $3,500."),
("How do I calculate lot size for gold?","Decide your risk (for example 1% of $1,000 = $10), measure the stop loss in dollars (for example $5), then lot = risk ÷ (stop loss × 100). $10 ÷ ($5 × 100) = 0.02 lot."),
("Is 1:500 leverage dangerous?","Leverage only sets how much margin the broker holds. The loss depends on the lot size. High leverage makes it easy to open a lot that is too big, so always calculate the lot."),
("گولڈ میں ایک لاٹ کتنے اونس کا ہوتا ہے؟","زیادہ تر بروکرز میں ایک لاٹ سو اونس کا ہوتا ہے، صفر اعشاریہ ایک لاٹ دس اونس اور صفر اعشاریہ صفر ایک لاٹ ایک اونس کا۔"),
("گولڈ میں لاٹ سائز کیسے نکالیں؟","پہلے رسک طے کریں، مثلاً ایک ہزار کا ایک فیصد دس ڈالر۔ اگر سٹاپ لاس پانچ ڈالر ہے تو صفر اعشاریہ صفر دو لاٹ۔"),
("Gold mein lot size kaise nikale?","Risk $10 aur stop loss $5 ho to 0.01 lot par $5 loss, is liye 0.02 lot. Formula: risk ÷ (SL × 100).")]
TAKES = ["Count gold in dollars: 1 lot = 100 oz, so $1 = $100.","Leverage decides the margin; the lot decides the loss.","The danger is not in leverage, it is in a big lot."]
s = open(SRC, encoding='utf-8').read()
old_vid = 'P0Nt9P7pL1A'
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
        n['itemListElement'][-1]['name'] = 'Lesson 3.4: Gold lot size, leverage and margin'
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID).replace(OLDURL, URL)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
# hero
s = re.sub(r'<span>Lesson 3\.3</span>', '<span>Lesson 3.4</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 3 · Lesson 3.4 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
LEAD = "Why did a $6.50 gold move wipe $650 from a $1,000 account? The fourth and last lesson of Module 3 of Forex Basics: Zero to Hero explains gold (XAUUSD) lot size step by step: counting gold in dollars, 0.01 vs 0.10 vs 1 lot, buying power at 1:100, 1:350 and 1:500, the $700 margin calculation, margin call and stop out on gold, the same account with 0.01 lot, and how to calculate the right lot with the 1% rule."
s = re.sub(r'<p class="ls-lead">.*?</p>', f'<p class="ls-lead">{LEAD}</p>', s, 1, flags=re.S)
s = re.sub(r'Updated \d+ \w+ 2026', 'Updated '+DATEH, s)
s = re.sub(r'img/forex-basics/margin-call-and-stop-out-forex-3d-lesson-3-3', HERO, s)

s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', r'\g<1>'+HERO_ALT, s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+VID+r'\?rel=0" title=")[^"]*', r'\g<1>'+H1+' – video lesson', s, 1)
s = s.replace('Watch in Urdu / Hindi · 9:30', 'Watch in Urdu / Hindi · '+LEN)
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
s = re.sub(r'<div class="rel">.*?</div>', '<div class="rel"><a href="lesson-margin-call-and-stop-out.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/P0Nt9P7pL1A/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 3.3: Margin call and stop out</span></a><a href="lesson-what-is-leverage-in-forex.html"><small>Forex Basics</small><span>Lesson 3.1: What is leverage?</span></a><a href="lesson-lot-size.html"><small>Forex Basics</small><span>Lot size lesson</span></a><a href="lot-size-calculator.html"><small>Free tool</small><span>Lot size calculator for forex and gold (XAUUSD)</span></a></div>', s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', '<nav class="pn" aria-label="Lessons"><a href="lesson-margin-call-and-stop-out.html"><small>‹ Previous lesson</small><b>Margin call and stop out (Lesson 3.3)</b></a><a class="nx" href="forex-basics-course.html"><small>Next part ›</small><b>What is a forex broker? (Part 4)</b></a></nav>', s, 1, flags=re.S)
s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>'+URL, s, count=1)
s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>'+URL, s, count=1)
assert f'<link rel="canonical" href="{URL}"' in s, 'canonical mismatch'
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid))
