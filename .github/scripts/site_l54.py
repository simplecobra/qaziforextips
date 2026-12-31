"""Wire Lesson 5.4 into the site. Run from the repo root: python3 .github/scripts/site_l54.py VID LEN DATE"""
import re, sys, glob
VID, LEN, DATE = sys.argv[1:4]
P='lesson-pending-orders-mt5-buy-limit-buy-stop.html'; U='https://qaziforextips.com/'+P
NAME='Lesson 5.4: Pending orders in MT5: buy limit, sell limit, buy stop, sell stop'
P1='lesson-how-to-place-a-trade-in-mt5.html'; N1='Lesson 5.3: Place a trade in MT5: stop loss, take profit, trade panel'
HERO='img/forex-basics/mt5-pending-orders-buy-limit-sell-limit-buy-stop-sell-stop-3d-lesson-5-4'
YT='MT5 Pending Orders Explained: Buy Limit, Sell Limit, Buy Stop, Sell Stop | Lesson 5.4'
def rw(f,fn):
    s=open(f,encoding='utf-8').read(); t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t); return 1
    return 0
def hub(s):
    if P in s: return s
    a='"url": "https://qaziforextips.com/'+P1+'", "name": "'+N1+'"}'; assert a in s
    s=s.replace(a,a+', {"@type": "ListItem", "position": 26, "url": "'+U+'", "name": "'+NAME+'"}',1)
    i=s.index('id="module-5">'); j=s.index('</div><details>',i)
    s=s[:j]+f'<a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + pending order finder</small></span></a>'+s[j:]
    o='<summary>Coming next (4)</summary><ol start="4"><li>Pending orders</li>'; assert o in s
    s=s.replace(o,'<summary>Coming next (3)</summary><ol start="5">')
    assert '113 lessons · 25 published' in s
    return s.replace('113 lessons · 25 published','113 lessons · 26 published')
print('hub',rw('forex-basics-course.html',hub))
li=f'<li><a href="{P1}">{N1}</a></li>'; n=0
for f in glob.glob('*.html'):
    if f==P: continue
    n+=rw(f,lambda s:(s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>',1) if li in s else re.sub(r'(<li><a href="'+re.escape(P1)+r'" aria-current="page">[^<]*</a></li>)',lambda m:m.group(1)+f'<li><a href="{P}">{NAME}</a></li>',s,count=1)) if f'href="{P}">Lesson 5.4' not in s else s)
print('sidebars',n)
def prev(s):
    a='<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Pending orders in MT5 (Lesson 5.4)</b></a>'; assert a in s or f'class="nx" href="{P}"' in s
    s=s.replace(a,f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Pending orders in MT5 (Lesson 5.4)</b></a>')
    b="<h2>Today's summary</h2>"
    if 'Do not want to wait' not in s: assert b in s; s=s.replace(b,f'<p><b>Do not want to wait at the screen?</b> <a href="{P}">MT5 pending orders: buy limit, sell limit, buy stop and sell stop</a> open the trade at your price.</p>'+b,1)
    return s
print('l53',rw(P1,prev))
def ctx(text):
    def f(s):
        if text in s: return s
        for h in ("<h2>Today's summary</h2>",'<h2>Practical task</h2>','<h2>Video chapters</h2>'):
            if h in s:
                i=s.index(h); return s[:i]+f'<p>{text}</p>'+s[i:]
        print('  NO ANCHOR'); return s
    return f
L={'lesson-bid-ask-spread-pip-point-pipette-gold.html':f'The spread can also make an order miss its price: <a href="{P}#not-filled">why a buy limit is not filled when the candle touches it</a>.',
'lesson-stop-loss-take-profit.html':f'Waiting for a level? <a href="{P}">Buy limit, sell limit, buy stop and sell stop in MT5</a> shows which order fits.',
'sd-forex-order-types-spread-slippage-en.html':f'See these orders placed on a real screen: <a href="{P}">MT5 pending orders, step by step</a>, with a free order finder.',
'lesson-how-to-use-mt5-for-beginners.html':f'The Ask line you switched on here explains <a href="{P}#not-filled">why a pending buy order can miss its price</a>.'}
for f,t in L.items(): print(f,rw(f,ctx(t)))
def g1(s):
    if f'<a href="{P}"' in s: return s
    k='with stop loss and take profit</a>.</p>'; assert k in s
    return s.replace(k,k+f'<p>Next step: <a href="{P}">pending orders in MT5, buy limit vs buy stop</a>.</p>',1)
print('guide mt4', rw('guide-mt4-vs-mt5.html',g1))
def sm(s):
    if P in s: return s
    im=''.join(f'<image:image><image:loc>https://qaziforextips.com/img/forex-basics/{x}.webp</image:loc></image:image>' for x in('mt5-pending-order-types-buy-limit-sell-limit-buy-stop-sell-stop','mt5-buy-limit-order-window-price-stop-loss-take-profit','buy-limit-not-filled-bid-ask-spread-mt5'))
    e=(f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/{HERO}.webp</image:loc></image:image>{im}<image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n')
    s=s.replace('</urlset>',e+'</urlset>')
    for p in('forex-basics-course.html',P1,'guide-mt4-vs-mt5.html',*L):
        s=re.sub(r'(<loc>https://qaziforextips.com/'+re.escape(p)+r'</loc><lastmod>)[^<]*',r'\g<1>'+DATE,s,count=1)
    return s
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 5.3'):]; line=line[:line.index('\n')]
    return s.replace(line,line+f"\n- [Lesson 5.4: MT5 pending orders: buy limit, sell limit, buy stop, sell stop]({U}): the four order types compared with the price now; placing one with F9 or a right-click on the chart; stop loss measured from the order price; GTC, Today and Specified expiration; dragging, Alt lock and Delete All Orders; why a buy limit is not filled when the chart touches it (Bid, Ask, spread); limit vs stop slippage; free pending order finder and problem finder.",1)
print('llms',rw('llms.txt',ll))
def bv(s):
    if P in s: return s
    k='- YouTube: https://youtu.be/srMNIr9nn_s\n'; assert k in s
    return s.replace(k,k+('\nQ: pending order kaise lagayein | mt5 me pending order kaise lagaye | buy limit kya hai | buy stop kya hai | sell limit kya hai | sell stop kya hai | buy limit aur buy stop mein farq | buy limit nahi lagi | price touch hui trade nahi khuli | order expired | order rejected | gtc kya hai | stop limit order\n'
     f'A: Is par hamara free lesson hai: **{YT}**\n'
     'Price abhi se upar buy = Buy Stop, neeche buy = Buy Limit. Price abhi se neeche sell = Sell Stop, upar sell = Sell Limit. F9 dabayein, left par Limit Order ya Stop Order chunein, price, stop loss aur take profit likhein, phir Buy ya Sell. Candle order ko chhoo kar chali jaye aur trade na khule to wajah aksar spread hoti hai: chart Bid par banta hai aur buy Ask par lagti hai. Pehle demo par practice karein.\n'
     f'- Video + notes + pending order finder: [MT5 pending orders]({U})\n- YouTube: https://youtu.be/{VID}\n'),1)
print('bot videos',rw('qft-bot-videos.txt',bv))
def ba(s):
    if P in s: return s
    m=re.search(r'VIDEO: '+re.escape(P1)+r'[^\n]*\n',s); assert m
    return s[:m.end()]+f'VIDEO: {P} | https://youtu.be/{VID} | {YT}\n'+s[m.end():]
print('bot answers',rw('qft-bot-answers.txt',ba))
