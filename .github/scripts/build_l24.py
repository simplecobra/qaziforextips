import re, json, html, sys
SRC = 'lesson-risk-to-reward-ratio-profit-loss-calculation.html'
OUT = 'lesson-swap-commission-spread-trading-costs.html'
URL = 'https://qaziforextips.com/' + OUT
VID = sys.argv[1]
YT_TITLE = 'Forex Trading Costs Explained in Urdu & Hindi | Spread, Commission, Swap & Slippage | Lesson 2.4'
TITLE = 'Swap in Forex, Commission &amp; Spread: Real Trading Costs | Lesson 2.4'
DESC = 'Swap in forex trading, commission, spread, triple swap and slippage explained with real numbers: standard vs raw account, rollover time in Pakistan and India, total cost of a trade.'
H1 = 'Swap in forex, commission and spread: the real cost of a trade (Lesson 2.4)'
HERO = 'img/forex-basics/swap-commission-spread-trading-costs-3d-lesson-2-4'
HERO_ALT = '3D trading costs: a $50 chart profit becomes $30 real profit after $20 of spread, commission, swap and slippage on a 1 lot EURUSD trade (Lesson 2.4)'
DATE = '2026-11-28'
LEN = '15:17'; DUR = 'PT15M17S'
CH = [("0:00","Why your profit is less than expected"),("1:05","The 5 trading costs (simple market example)"),("2:09","Spread recap in dollars and pips"),("3:16","Commission: Standard vs Raw/ECN account"),("4:13","Which account is cheaper? Total cost in pips"),("5:08","What is swap? Rollover time in Pakistan and India"),("5:39","Why swap is positive or negative"),("6:42","Islamic swap-free account and admin fee"),("7:22","Triple swap on Wednesday explained"),("8:33","Slippage explained with a gold example"),("9:31","Stop loss slippage and positive slippage"),("9:56","Spread widening and requote"),("10:27","Total cost of one trade (worked example)"),("11:35","How trading costs change risk to reward"),("12:29","Break-even win rate: scalper vs swing trader"),("13:10","3 common mistakes"),("14:09","Practical task in MT5"),("14:42","Next lesson: Leverage")]
def sec(t):
    m,s=t.split(':');return int(m)*60+int(s)
COVERS = ["The 5 trading costs explained with a simple grain market example","Spread in dollars: 1 pip = $10 on 1 lot, $1 on 0.1 lot, $0.10 on 0.01 lot, but the same in pips","Commission per side vs round turn ($3.50 + $3.50 = $7 per lot)","Standard vs raw/ECN account: total cost in pips (1.2 vs 0.9)","What swap is, why it is positive or negative, and rollover time in Pakistan and India","Islamic swap-free account: no swap, but an admin fee that is never positive","Triple swap on Wednesday: 4 nights, 6 days of swap","Slippage on gold: $0.50 × 100 oz = $50 per lot, stop loss slippage, spread widening and requotes","Total cost of one trade: $20 = 2 pips, 40% of a 5 pip profit","How costs change risk to reward and the break-even win rate (scalper 43%, swing 34%)"]
NOTES = """<h2>Why your profit is less than you expected</h2><p>You open a buy on gold and before the market moves a single point the screen already shows a small loss. The trade later closes in profit, but less arrives in your account than you calculated, and at the end of the month the history shows deductions you never noticed. All of this is the <b>real cost of a trade</b>. Every trade can carry five costs: <b>spread, commission, swap, triple swap and slippage</b>. Spread and commission apply to every trade, swap only when you hold a trade past rollover, and slippage mostly in a fast market. None of them are the same at every broker or on every account.</p>
<h2>A simple example: the grain market</h2><p>Buy wheat in a market to sell it later: the buying and selling rates differ (<b>spread</b>), the commission agent takes a fee on every deal (<b>commission</b>), storing the goods overnight costs warehouse rent (<b>swap</b>), the weekend rent is charged at once (<b>triple swap</b>), and sometimes the rate has changed by the time the deal happens (<b>slippage</b>).</p>
<h2>Spread: the first cost of every trade</h2><p>The spread is the difference between the bid (the price you sell at) and the ask (the price you buy at), covered in detail in <a href="lesson-bid-ask-spread-pip-point-pipette-gold.html">Lesson 2.1</a>. With EURUSD ask 1.10010 and bid 1.10000 the spread is 1 pip, which is why a buy shows a loss the moment it opens.</p>
<table><tr><th>Lot size</th><th>Cost of a 1 pip spread (EURUSD)</th></tr><tr><td>1.00 lot</td><td>about $10</td></tr><tr><td>0.10 lot</td><td>about $1</td></tr><tr><td>0.01 lot</td><td>about $0.10</td></tr></table>
<p>A smaller lot costs fewer dollars, but the cost in <b>pips stays the same</b>: every trade first has to cover that pip before profit begins. Pip values are explained in <a href="lesson-lot-size-pip-value-calculation.html">Lesson 2.2</a>.</p>
<h2>Commission: standard vs raw/ECN account</h2><p>A <b>standard account</b> has no commission but a wider spread, because the broker's earning is inside the spread. A <b>raw or ECN account</b> has a very tight spread but charges commission on every lot. On the raw account of many brokers the commission is about <b>$3.50 per lot per side</b>: $3.50 to open and $3.50 to close, so <b>$7 round turn</b>. Some brokers quote the $7 directly, so check whether your broker's rate is per side or round turn. Like the spread, commission scales with the lot: 0.10 lot pays $0.70.</p>
<table><tr><th>Account (1 lot EURUSD, example)</th><th>Spread</th><th>Commission</th><th>Total</th></tr><tr><td>Standard</td><td>1.2 pips = $12</td><td>$0</td><td><b>1.2 pips ($12)</b></td></tr><tr><td>Raw / ECN</td><td>0.2 pips = $2</td><td>$7 ≈ 0.7 pips</td><td><b>0.9 pips ($9)</b></td></tr></table>
<p>In this example the raw account is cheaper even with a separate commission. Every broker's numbers differ, so never choose by spread alone: convert commission to pips and compare <b>spread + commission</b>.</p>
<h2>What is swap in forex?</h2><p>The forex day ends at <b>5 PM New York time</b>, called <b>rollover</b>. In Pakistan that is <b>3 AM in winter and 2 AM in summer</b>; in India 3:30 AM and 2:30 AM. Any trade open at that moment is charged (or paid) swap; a trade opened and closed before rollover pays no swap. Swap comes from the difference between the two currencies' interest rates: in your favour it is positive and money is added, against you it is negative and money is deducted. Brokers add their own fee, which is why swap is often negative on both buy and sell. On gold the buy swap is negative at many brokers and can be large on 1 lot.</p><p><b>Where to see it in MT5:</b> Market Watch → right click the symbol → Specification shows <b>Swap long</b> (buy), <b>Swap short</b> (sell) and <b>3-days swap</b>; an open trade's swap shows in the Swap column of the Trade tab.</p>
<h2>Islamic (swap-free) account and admin fee</h2><p>Some brokers offer an Islamic or swap-free account with no swap, but many charge an <b>admin fee</b> instead when a trade is held overnight or for some days. On a normal account swap can sometimes be positive and earn you money; an admin fee is <b>never positive</b>, it is always deducted, and a swap-free account also gives up positive swap. Before opening one, read the broker's terms: how much the fee is and after how many days it starts.</p>
<h2>Triple swap on Wednesday</h2><p>On forex pairs three days of swap are usually charged together on Wednesday night. Spot deals settle two business days later, so a position carried past Wednesday settles on Monday, skipping Saturday and Sunday, and the weekend's two days are charged on Wednesday.</p>
<table><tr><th>Night</th><th>Swap (example: −$5 per day)</th></tr><tr><td>Monday</td><td>−$5</td></tr><tr><td>Tuesday</td><td>−$5</td></tr><tr><td>Wednesday</td><td>−$15 (triple)</td></tr><tr><td>Thursday</td><td>−$5</td></tr><tr><td><b>Total, Monday to Friday</b></td><td><b>−$30: 4 nights, 6 days of swap</b></td></tr></table>
<p>Most brokers also use Wednesday for gold, but on gold, indices, oil and crypto some use another day, such as Friday. The exact answer is the <b>3-days swap</b> line in the Specification.</p>
<h2>Slippage, spread widening and requotes</h2><p><b>Slippage</b> is when a trade opens or closes at a different price from the one you wanted. Gold at $4,000, buy order, filled at $4,000.50: only 50 cents, but 1 lot of gold is <b>100 ounces</b>, so <b>$50 per lot</b> (50 cents on 0.01 lot). Slippage is most likely during big news (US NFP, interest rate decisions), sudden fast moves, low liquidity such as rollover, and the weekly open gap. A stop loss is not protected: once hit it becomes a market order and fills at the next available price, so in news or a gap the loss can be bigger than planned. Slippage can also be positive. Around rollover (2 to 3 AM in Pakistan) and big news the <b>spread can widen several times</b>, and a very close stop loss can be hit without price moving. On some accounts a fast market produces a <b>requote</b>: the broker offers a new price and asks if you still want the trade.</p>
<h2>Total cost of one trade</h2><table><tr><th>Cost (raw account, 1 lot EURUSD, held one night)</th><th>Amount</th></tr><tr><td>Spread at entry 0.5 pips</td><td>$5</td></tr><tr><td>Commission (open + close)</td><td>$7</td></tr><tr><td>Swap, one night</td><td>$5</td></tr><tr><td>Slippage 0.3 pips</td><td>$3</td></tr><tr><td><b>Total</b></td><td><b>$20 = 2 pips</b></td></tr></table>
<p>If the chart shows +5 pips ($50), the real profit is $50 − $20 = <b>$30</b>: 40% of the profit went to costs. This is an example; your real cost depends on your broker, pair, lot size, time of trade and holding time.</p>
<h2>How costs change risk to reward</h2><p>With a total cost of 1.5 pips per trade and a 1:2 plan on paper (see <a href="lesson-risk-to-reward-ratio-profit-loss-calculation.html">Lesson 2.3</a>):</p>
<table><tr><th>Trader</th><th>Plan</th><th>After costs</th><th>Real R:R</th><th>Break-even win rate</th></tr><tr><td>No costs</td><td>1:2</td><td>–</td><td>1:2</td><td>33%</td></tr><tr><td>Swing trader</td><td>SL 50 / TP 100</td><td>loss 51.5 / win 98.5</td><td>≈ 1:1.9</td><td>≈ 34%</td></tr><tr><td>Scalper</td><td>SL 5 / TP 10</td><td>loss 6.5 / win 8.5</td><td>≈ 1:1.3</td><td>≈ 43%</td></tr></table>
<p>The smaller your stop loss, the heavier the weight of costs. For a scalper a low spread and low commission matter most; for a swing trader, swap. More in the <a href="guide-risk-reward-ratio.html">risk reward ratio guide</a>.</p>
<h2>3 common mistakes</h2><ol><li>Choosing a broker or account by a low spread alone and forgetting commission. Always compare spread + commission in pips.</li><li>Holding a gold buy for days while ignoring swap and Wednesday night. Check Swap long and the 3-days swap day first.</li><li>Scalping with a very close stop loss during news or at rollover. Either stay out, or allow for spread and slippage in the stop loss. Check the commission and swap columns in your history every week.</li></ol>
<h2>Practical task</h2><p>In MT5 open the Specification of EURUSD and XAUUSD and write down Swap long, Swap short and the 3-days swap day. Note the spread of both in the London session and late at night. If you have an account, check the history: how much did you pay last month in commission and swap alone? Answer in the YouTube comments. Next lesson starts Module 3: leverage.</p>"""
KHULASA = ["Har trade ki 5 laagatein: spread, commission, swap, triple swap aur slippage. Spread aur commission har trade par, swap sirf raat bhar rakhne par.","1 pip spread: 1 lot par $10, 0.1 par $1, 0.01 par 10 cent. Dollar kam ho sakte hain, pip mein laagat wohi rehti hai.","Raw account commission aksar $3.50 per side = $7 round turn. Standard 1.2 pip vs raw 0.2 + 0.7 = 0.9 pip: hamesha spread + commission mila kar dekhein.","Rollover New York 5 PM = Pakistan sardiyon mein raat 3 baje, garmiyon mein 2 baje. Is waqt khuli trade par swap lagta hai.","Islamic account mein swap nahi, lekin admin fee aksar lagti hai jo kabhi plus nahi hoti.","Triple swap aksar budh ki raat: 4 raatein, 6 din ka swap. Gold aur indices par din broker ke hisaab se: Specification mein 3-days swap dekhein.","Gold slippage: $0.50 x 100 oz = $50 per lot. Stop loss bhi slippage se nahi bachta.","1.5 pip laagat par scalper (SL 5 / TP 10) ka 1:2 sirf 1:1.3 reh jata hai aur 43% jeet chahiye; swing (SL 50 / TP 100) ko sirf 34%."]
FAQ = [("What is swap in forex trading?","Swap is the interest adjustment charged or paid when you hold a position past the daily rollover at 5 PM New York time. It comes from the interest rate difference between the two currencies plus the broker's fee, so it can be positive or negative, and it is often negative on both sides."),
("What is triple swap and when is it charged?","On forex pairs three days of swap are usually charged on Wednesday night, because a position held past Wednesday settles on Monday and the weekend days are included. Gold, indices, oil and crypto can use a different day at some brokers; check the 3-days swap line in MT5 Specification."),
("Is a raw account cheaper than a standard account?","Compare spread plus commission in pips. Example: standard 1.2 pips vs raw 0.2 pips + $7 commission (0.7 pips) = 0.9 pips, so raw is cheaper there. Brokers differ, so always calculate the total."),
("What time is forex rollover in Pakistan?","Rollover is 5 PM New York time: about 3 AM in Pakistan in winter and 2 AM in summer (3:30 AM and 2:30 AM in India). Spreads often widen around this time."),
("سواپ کیا ہوتا ہے؟","جو ٹریڈ رول اوور کے وقت کھلی ہو اس پر دونوں کرنسیوں کے شرح سود کے فرق اور بروکر کی فیس کے حساب سے سواپ لگتا ہے۔ یہ پلس بھی ہو سکتا ہے اور مائنس بھی، اور ٹرپل سواپ عام طور پر بدھ کی رات لگتا ہے۔"),
("کیا اسلامک اکاؤنٹ میں کوئی چارج نہیں ہوتا؟","اس میں سواپ نہیں لگتا لیکن بہت سے بروکرز ٹریڈ کچھ دن رکھنے پر ایڈمن فیس لیتے ہیں جو ہمیشہ کٹتی ہے، کبھی پلس نہیں ہوتی۔ اکاؤنٹ کھولنے سے پہلے شرائط پڑھیں۔"),
("Slippage kya hai?","Jab trade aap ki chahi hui qeemat ke bajaye kisi aur qeemat par khule ya band ho. Gold par $0.50 slippage 1 lot par $50 banti hai.")]
TAKES = ["Never choose a broker by spread alone: compare spread plus commission in pips.","The smaller your stop loss, the heavier the weight of trading costs.","An admin fee is never positive: read the terms before opening a swap-free account."]

s = open(SRC, encoding='utf-8').read()
old_vid = 'DDglYjbFI1M'
# head
s = re.sub(r'<title>.*?</title>', f'<title>{TITLE}</title>', s, 1)
for k in ['description','twitter:title','twitter:description']:
    pass
s = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>'+DESC, s, 1)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>'+TITLE, s, 1)
s = re.sub(r'(<meta property="og:description" content=")[^"]*', r'\g<1>'+DESC, s, 1)
s = re.sub(r'(<meta name="twitter:title" content=")[^"]*', r'\g<1>'+TITLE, s, 1)
s = re.sub(r'(<meta name="twitter:description" content=")[^"]*', r'\g<1>'+DESC, s, 1)
s = s.replace('https://qaziforextips.com/lesson-risk-to-reward-ratio-profit-loss-calculation.html', URL)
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
        n['itemListElement'][-1]['name'] = 'Lesson 2.4: Trade costs (spread, commission, swap, slippage)'
js = json.dumps(g, ensure_ascii=False).replace(old_vid, VID)
s = s[:m.start(1)] + js + s[m.end(1):]
s = s.replace(old_vid, VID)
# hero
s = re.sub(r'<span>Lesson 2\.3</span>', '<span>Lesson 2.4</span>', s, 1)
s = re.sub(r'<div class="ls-meta">.*?</div>', f'<div class="ls-meta">Forex Basics: Zero to Hero · Module 2 · Lesson 2.4 · {LEN} video · Urdu / Hindi</div>', s, 1)
s = re.sub(r'<h1>.*?</h1>', f'<h1>{H1}</h1>', s, 1, flags=re.S)
LEAD = "You opened a gold trade, the market has not moved, and the screen already shows a loss; your trade closes in profit, but less money arrives than you calculated. This lesson of Forex Basics: Zero to Hero explains the five trading costs, spread, commission, swap, triple swap and slippage, works each one out in dollars and pips, compares a standard and a raw/ECN account, shows the rollover time in Pakistan and India, explains the Islamic swap-free account and its admin fee, and shows how costs shrink your risk to reward and raise your break-even win rate."
s = re.sub(r'<p class="ls-lead">.*?</p>', f'<p class="ls-lead">{LEAD}</p>', s, 1, flags=re.S)
s = s.replace('Updated 27 November 2026', 'Updated 28 November 2026')
s = re.sub(r'img/forex-basics/risk-to-reward-ratio-profit-loss-calculation-3d-lesson-2-3', HERO, s)

s = re.sub(r'(<figure class="fb-art ls-art3d">.*?alt=")[^"]*', r'\g<1>'+HERO_ALT, s, 1, flags=re.S)
s = re.sub(r'(<iframe src="https://www.youtube.com/embed/'+VID+r'\?rel=0" title=")[^"]*', r'\g<1>'+H1+' – video lesson', s, 1)
s = s.replace('Watch in Urdu / Hindi · 15:34', 'Watch in Urdu / Hindi · '+LEN)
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
s = re.sub(r'<div class="rel">.*?</div>', '<div class="rel"><a href="lesson-bid-ask-spread-pip-point-pipette-gold.html"><small>Forex Basics</small><span>Lesson 2.1: Bid, ask and spread (pip, point, pipette)</span></a><a href="guide-risk-reward-ratio.html"><small>Guide</small><span>Risk reward ratio guide</span></a><a href="lot-size-calculator.html"><small>Free tool</small><span>Lot size calculator for forex and gold (XAUUSD)</span></a><a href="lesson-risk-to-reward-ratio-profit-loss-calculation.html"><small>Forex Basics</small><img src="https://i.ytimg.com/vi/DDglYjbFI1M/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><span>Lesson 2.3: Risk to reward ratio and profit/loss</span></a></div>', s, 1, flags=re.S)
s = re.sub(r'<nav class="pn" aria-label="Lessons">.*?</nav>', '<nav class="pn" aria-label="Lessons"><a href="lesson-risk-to-reward-ratio-profit-loss-calculation.html"><small>‹ Previous lesson</small><b>Risk to reward ratio and profit/loss (Lesson 2.3)</b></a><a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Leverage: does 1:500 increase your risk? (Module 3)</b></a></nav>', s, 1, flags=re.S)
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s), s.count(VID), s.count(old_vid))
