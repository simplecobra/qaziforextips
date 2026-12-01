import re, json, html, sys
SRC = 'lesson-what-is-leverage-in-forex.html'
OUT = 'lesson-margin-free-margin-equity-margin-level.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]
YT_TITLE = 'What is Margin in Forex? Free Margin & Margin Level Explained (Urdu/Hindi) | Lesson 3.2'
TITLE = 'What is Margin in Forex? Free Margin, Equity & Margin Level | Lesson 3.2'
DESC = 'What is margin in forex? Balance, equity, margin, free margin and margin level explained with one $100 account at 1:100: why 0.02 lot locks $22 and why MT5 says "Not enough money".'
H1 = 'What is margin in forex? Free margin, equity and margin level with one $100 example (Lesson 3.2)'
HERO = 'img/forex-basics/margin-free-margin-equity-margin-level-3d-lesson-3-2'
HERO_ALT = '3D margin in forex: a $100 account at 1:100 with 0.02 lot EURUSD locks $22 margin in a lockbox, $78 free margin as green coins and a 455% margin level gauge (Lesson 3.2)'
DATE = '2026-12-01'
LEN = '7:50'; DUR = 'PT7M50S'
CH = [("0:00","$100 balance but \"Not enough money\"?"),("0:46","What is balance?"),("1:00","Floating profit and floating loss"),("1:13","Equity vs balance"),("1:52","Margin and buying power (1:100 leverage)"),("2:18","EURUSD example: 0.01 vs 0.02 lot"),("2:48","How margin is calculated ($22)"),("3:23","What is free margin?"),("3:43","Losses come out of free margin"),("4:05","$18 free margin = $1,800 buying power"),("5:00","Free margin zero: why no new trade opens"),("5:20","What is margin level? (455% vs 100%)"),("6:07","Where to see it in MT5"),("6:16","2 common mistakes"),("6:43","Practical task"),("6:58","Summary"),("7:24","Next: margin call and stop out")]
def sec(t):
    m,s=t.split(':');return int(m)*60+int(s)
COVERS = ["Why a $100 balance can still show \"Not enough money\" in MT5","Balance: changes only when a trade closes","Floating profit and floating loss","Equity: balance plus or minus the open trade's profit or loss ($110 / $90)","Margin through buying power: $100 at 1:100 = $10,000","EURUSD at 1.1000: 0.01 lot = $1,100, 0.02 lot = $2,200, margin = $22","Free margin: $100 − $22 = $78, and losses come out of it","Why $18 free margin = $1,800 buying power: 0.01 lot opens, 0.02 does not","Margin level: about 455% at the start, 100% when free margin is zero","Where to find these numbers in MT5 (desktop and mobile), 2 mistakes and a demo task"]
NOTES = """<h2>$100 in the account, yet "Not enough money"?</h2><p>Your balance shows $100. You try to open a new trade and MT5 says <b>Not enough money</b>. The answer sits in the bottom line of the MT5 Trade tab, where five numbers appear: <b>Balance, Equity, Margin, Free Margin and Margin Level</b>. Most beginners only look at the balance. This lesson explains all five with one simple example: a <b>$100 account at 1:100 leverage</b>.</p>
<h2>Balance: the money in your account</h2><p><b>Balance</b> is the money in your account. While a trade is open, the balance does not change. Only when the trade is closed does its profit or loss get added to or taken from the balance.</p>
<h2>Floating profit and loss, and equity</h2><p>While a trade is open its profit or loss keeps moving. This is called <b>floating profit</b> or <b>floating loss</b>: it is not final until the trade closes.</p><p><b>Equity</b> answers one question: if you closed everything right now, how much money would be in the account?</p>
<table><tr><th>Open trade</th><th>Balance</th><th>Equity</th></tr><tr><td>$10 in profit</td><td>$100</td><td>$110</td></tr><tr><td>$10 in loss</td><td>$100</td><td>$90</td></tr></table>
<p>Remember: equity is the current balance of your account. While the trade is running, equity goes up or down with the profit or loss but the balance stays the same; as soon as you close the trade, that profit or loss is added to or subtracted from the balance.</p>
<h2>What is margin? Explained through buying power</h2><p>You have $100 and your leverage is <b>1:100</b>, so your <b>buying power is $10,000</b> (see <a href="lesson-what-is-leverage-in-forex.html">Lesson 3.1 on leverage</a>). Your real money is still $100; the rest of the power comes from leverage.</p><p>EURUSD is at <b>1.1000</b>: one euro costs $1.10. As we saw in <a href="lesson-lot-size-pip-value-calculation.html">Lesson 2.2</a>, <b>0.01 lot = 1,000 euros = $1,100</b>. You trade <b>0.02 lot</b>: 2,000 euros, a <b>$2,200</b> trade.</p><p>Of your $10,000 of buying power, $2,200 is used. From your real $100, in the same proportion, the broker sets aside <b>$22</b>. Those $22 are the <b>margin</b>.</p>
<figure class="calc"><p><b>Margin = trade size ÷ leverage = $2,200 ÷ 100 = $22</b></p></figure>
<p>Margin is <b>not a fee</b>: it comes back the moment the trade closes. You never need to calculate it yourself; MT5 shows it as soon as the trade opens.</p>
<h2>What is free margin?</h2><p>Of the $100, $22 is locked as security, so <b>$78 is free margin</b>. Free margin does two jobs: it opens new trades, and it absorbs the losses of open trades.</p>
<h2>Losses come out of free margin</h2><p>The $22 of margin stays locked; every loss is taken from free margin.</p>
<table><tr><th>Floating loss</th><th>Margin (locked)</th><th>Free margin</th></tr><tr><td>$0</td><td>$22</td><td>$78</td></tr><tr><td>$30</td><td>$22</td><td>$48</td></tr><tr><td>$60</td><td>$22</td><td>$18</td></tr><tr><td>$78</td><td>$22</td><td>$0</td></tr></table>
<h2>Why $18 of free margin = $1,800 of buying power</h2><p>With a $60 loss, $60 is running in loss and $22 is locked, so $18 is free. At 1:100 those $18 give <b>$1,800</b> of buying power. A 0.01 lot EURUSD trade ($1,100, margin $11) still opens. A 0.02 lot ($2,200) does not, because your power is only $1,800. If you do open the 0.01 lot, another $11 is locked and only <b>$7</b> of free margin ($700 of power) is left; a little more loss and that is gone too.</p>
<h2>Free margin zero: why no new trade opens</h2><p>With a $78 loss, free margin is <b>zero</b>. Only the $22 locked as security is left, so MT5 cannot open any new trade: this is the "Not enough money" message. And the balance? It still shows $100, because the trade has not been closed.</p>
<h2>What is margin level?</h2><p><b>Margin level</b> shows how many times your current money (equity) covers the locked margin, as a percentage: <b>margin level = equity ÷ margin × 100</b>.</p>
<table><tr><th>Moment</th><th>Equity</th><th>Margin</th><th>Margin level</th></tr><tr><td>Trade just opened</td><td>$100</td><td>$22</td><td>≈ 455%</td></tr><tr><td>$78 loss, free margin 0</td><td>$22</td><td>$22</td><td>100%</td></tr></table>
<p>MT5 shows it for you. Just remember: a high margin level means a safe account; close to 100% is a warning bell. What happens below 100% (margin call and stop out) is the next lesson.</p>
<h2>Where to find these numbers in MT5</h2><p>On a computer: the last line of the <b>Trade</b> tab in the Toolbox at the bottom. On mobile: at the top of the <b>Trade</b> page.</p>
<h2>2 common mistakes</h2><ol><li><b>Looking only at the balance.</b> When a trade is open, look at equity: that is your real money.</li><li><b>Taking a very big lot.</b> A big lot means more margin and less free margin, so even a small loss puts the account in trouble. Keep the lot small with the <a href="lot-size-calculator.html">lot size calculator</a>, free margin stays high and the account stays safe.</li></ol>
<h2>Practical task (5 minutes on demo)</h2><p>Open one 0.01 lot trade on a demo account. In the Trade tab see how much margin MT5 set aside and how much free margin is left. Tell us in the YouTube comments: how much was your margin? Next lesson 3.3: margin call and stop out.</p>"""
KHULASA = ["Balance: band trades ka paisa. Trade khuli ho to balance nahi badalta.","Floating profit/loss: khuli trade ka abhi ka nafa ya nuqsan, final nahi.","Equity: abhi sab band karein to account mein kitna paisa ho (profit $10 = $110, loss $10 = $90).","$100 aur 1:100 leverage = $10,000 buying power.","EURUSD 1.1000 par 0.02 lot = $2,200 ki trade; margin = 2,200 ÷ 100 = $22. Yeh fee nahi, trade band hote hi wapas.","Free margin = 100 − 22 = $78. Nayi trades isi se khulti hain aur nuqsan bhi isi se katta hai.","$60 loss par free margin $18 = $1,800 power: 0.01 lot khul jayega, 0.02 nahi.","$78 loss par free margin zero: nayi trade nahi khulti (Not enough money).","Margin level = equity ÷ margin × 100: shuru mein ~455%, aakhir mein 100%. Zyada = safe, 100% ke qareeb = khatra."]
FAQ = [("What is margin in forex trading?","Margin is the part of your balance the broker sets aside as security to open a trade. It equals trade size divided by leverage: a $2,200 trade (0.02 lot EURUSD at 1.1000) at 1:100 needs $22. It is not a fee and comes back when the trade closes."),
("What is free margin?","Free margin is equity minus used margin: the money available to open new trades and to absorb losses. A $100 account with $22 margin has $78 free margin; losses are taken from it."),
("What is the difference between balance and equity?","Balance changes only when a trade is closed. Equity is the balance plus or minus the floating profit or loss of open trades, i.e. what you would have if you closed everything now."),
("What is margin level in MT5?","Margin level = equity ÷ margin × 100. With $100 equity and $22 margin it is about 455%. At 100% free margin is zero and no new trade can open; brokers act below that with margin call and stop out."),
("Why does MT5 say Not enough money when my balance is $100?","Because new trades are opened from free margin, not from the balance. If open trades lock margin and floating losses eat the rest, free margin can be near zero while the balance still shows $100."),
("فری مارجن کیا ہوتا ہے؟","فری مارجن وہ پیسہ ہے جس سے نئی ٹریڈ کھلتی ہے اور نقصان بھی اسی سے کٹتا ہے۔ سو ڈالر میں سے بائیس ڈالر مارجن لاک ہو تو اٹھہتر ڈالر فری مارجن ہے۔"),
("بیلنس اور ایکویٹی میں کیا فرق ہے؟","بیلنس صرف ٹریڈ بند ہونے پر بدلتا ہے۔ ایکویٹی کھلی ٹریڈ کے پرافٹ یا لاس کے ساتھ اوپر نیچے ہوتی ہے۔"),
("Margin level kya hota hai?","Equity ko margin se divide karke 100 se zarb dein. Zyada margin level matlab account safe, 100% ke qareeb matlab khatra.")]
TAKES = ["New trades open from free margin, not from your balance.","Margin is not a fee: it is security that comes back when the trade closes.","Keep the lot small, free margin stays high, and the account stays safe."]
s = open(SRC, encoding='utf-8').read()
old_vid = 'AzK_mAZ-Yh8'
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
        n['itemListElement'][-1]['name'] = 'Lesson 3.2: Margin, free margin, equity and margin level'
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
# hero
s = re.sub(r'<span>Lesson 3\.1</span>', '<span>Lesson 3.2</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 3 · Lesson 3.2 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
LEAD = "Your balance shows $100, yet MT5 says Not enough money. This second lesson of Module 3 of Forex Basics: Zero to Hero explains the five numbers at the bottom of MT5 with one $100 account at 1:100 leverage: balance, floating profit and loss, equity, margin (why 0.02 lot EURUSD locks $22), free margin ($78, and how losses eat it), why $18 of free margin is $1,800 of buying power, and margin level from about 455% down to 100%."
s = re.sub(r'<p class="ls-lead">.*?</p>', f'<p class="ls-lead">{LEAD}</p>', s, 1, flags=re.S)
s = s.replace('Updated 30 November 2026', 'Updated 1 December 2026')
s = re.sub(r'img/forex-basics/what-is-leverage-in-forex-margin-3d-lesson-3-1', HERO, s)

s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', r'\g<1>'+HERO_ALT, s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+VID+r'\?rel=0" title=")[^"]*', r'\g<1>'+H1+' – video lesson', s, 1)
s = s.replace('Watch in Urdu / Hindi · 8:23', 'Watch in Urdu / Hindi · '+LEN)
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
s = re.sub(r'<div class="rel">.*?</div>', '<div class="rel"><a href="lesson-what-is-leverage-in-forex.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/AzK_mAZ-Yh8/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 3.1: What is leverage? 1:100 vs 1:500</span></a><a href="lesson-lot-size-pip-value-calculation.html"><small>Forex Basics</small><span>Lesson 2.2: Lot size and pip value</span></a><a href="guide-what-is-leverage.html"><small>Guide</small><span>Leverage and margin guide</span></a><a href="lot-size-calculator.html"><small>Free tool</small><span>Lot size calculator for forex and gold (XAUUSD)</span></a></div>', s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', '<nav class="pn" aria-label="Lessons"><a href="lesson-what-is-leverage-in-forex.html"><small>‹ Previous lesson</small><b>What is leverage? 1:100 vs 1:500 (Lesson 3.1)</b></a><a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Margin call and stop out (Lesson 3.3)</b></a></nav>', s, 1, flags=re.S)
s = re.sub(r'(<link rel="canonical" href=")[^"]*', r'\g<1>'+URL, s, count=1)
s = re.sub(r'(<meta property="og:url" content=")[^"]*', r'\g<1>'+URL, s, count=1)
assert f'<link rel="canonical" href="{URL}"' in s, 'canonical mismatch'
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid))
