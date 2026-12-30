"""Wire Lesson 5.3 into the site. Run from the repo root: python3 .github/scripts/site_l53.py VID LEN DATE"""
import re, sys, glob
VID, LEN, DATE = sys.argv[1:4]
P='lesson-how-to-place-a-trade-in-mt5.html'; U='https://qaziforextips.com/'+P
NAME='Lesson 5.3: Place a trade in MT5: stop loss, take profit, trade panel'
P1='lesson-how-to-use-mt5-for-beginners.html'; N1='Lesson 5.2: How to use MT5: screen, charts and templates'
HERO='img/forex-basics/place-a-trade-in-mt5-stop-loss-take-profit-3d-lesson-5-3'
YT='MT5 for Beginners: First Trade, Stop Loss, Trade Panel & 4 Hidden Features | Lesson 5.3'
def rw(f,fn):
    s=open(f,encoding='utf-8').read(); t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t); return 1
    return 0
def hub(s):
    if P in s: return s
    a='"url": "https://qaziforextips.com/'+P1+'", "name": "'+N1+'"}'; assert a in s
    s=s.replace(a,a+', {"@type": "ListItem", "position": 25, "url": "'+U+'", "name": "'+NAME+'"}',1)
    i=s.index('id="module-5">'); j=s.index('</div><details>',i)
    s=s[:j]+f'<a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + SL/TP price finder</small></span></a>'+s[j:]
    o='<summary>Coming next (5)</summary><ol start="3"><li>Symbol specification and your first trade</li>'; assert o in s
    s=s.replace(o,'<summary>Coming next (4)</summary><ol start="4">')
    assert '113 lessons · 24 published' in s
    return s.replace('113 lessons · 24 published','113 lessons · 25 published')
print('hub',rw('forex-basics-course.html',hub))
li=f'<li><a href="{P1}">{N1}</a></li>'; n=0
for f in glob.glob('*.html'):
    if f==P: continue
    n+=rw(f,lambda s:(s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>',1) if li in s else re.sub(r'(<li><a href="'+re.escape(P1)+r'" aria-current="page">[^<]*</a></li>)',lambda m:m.group(1)+f'<li><a href="{P}">{NAME}</a></li>',s,count=1)) if f'href="{P}">Lesson 5.3' not in s else s)
print('sidebars',n)
def l52(s):
    a='<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Your first trade: stop loss and take profit (Lesson 5.3)</b></a>'; assert a in s or f'class="nx" href="{P}"' in s
    s=s.replace(a,f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Your first trade: stop loss and take profit (Lesson 5.3)</b></a>')
    b="<h2>Today's summary</h2>"
    if 'Chart ready? Next' not in s: assert b in s; s=s.replace(b,f'<p><b>Chart ready? Next:</b> <a href="{P}">how to place a trade in MT5 with stop loss and take profit</a>.</p>'+b,1)
    return s
print('l52',rw(P1,l52))
def ctx(text):
    def f(s):
        if text in s: return s
        for h in ("<h2>Today's summary</h2>",'<h2>Practical task</h2>','<h2>Video chapters</h2>'):
            if h in s:
                i=s.index(h); return s[:i]+f'<p>{text}</p>'+s[i:]
        print('  NO ANCHOR'); return s
    return f
L={'lesson-lot-size-pip-value-calculation.html':f'Now type that lot into the real window: <a href="{P}">how to place a trade in MT5, box by box</a>.',
'lesson-risk-to-reward-ratio-profit-loss-calculation.html':f'Turn dollars into SL and TP prices: <a href="{P}#sltp">free SL and TP price finder with the MT5 order window</a>.',
'lesson-swap-commission-spread-trading-costs.html':f'See the spread on a live demo trade: <a href="{P}#done">why a new MT5 trade starts in minus</a>.',
'lesson-stop-loss-take-profit.html':f'Not sure where the boxes are? <a href="{P}">How to set stop loss and take profit in MT5</a> shows it on the real screen.'}
for f,t in L.items(): print(f,rw(f,ctx(t)))
def g1(s):
    if f'<a href="{P}"' in s: return s
    k=s.index('charts, timeframes and templates</a>.</p>')+len('charts, timeframes and templates</a>.</p>')
    return s[:k]+f'<p>Ready to practise? <a href="{P}">How to place a trade in MT5 with stop loss and take profit</a>.</p>'+s[k:]
print('guide mt4', rw('guide-mt4-vs-mt5.html',g1))
def sm(s):
    if P in s: return s
    im=''.join(f'<image:image><image:loc>https://qaziforextips.com/img/forex-basics/{x}.webp</image:loc></image:image>' for x in('mt5-order-window-stop-loss-take-profit','mt5-drag-stop-loss-line-on-chart'))
    e=(f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/{HERO}.webp</image:loc></image:image>{im}<image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n')
    s=s.replace('</urlset>',e+'</urlset>')
    for p in('forex-basics-course.html',P1,'guide-mt4-vs-mt5.html',*L):
        s=re.sub(r'(<loc>https://qaziforextips.com/'+re.escape(p)+r'</loc><lastmod>)[^<]*',r'\g<1>'+DATE,s,count=1)
    return s
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 5.2'):]; line=line[:line.index('\n')]
    return s.replace(line,line+f"\n- [Lesson 5.3: How to place a trade in MT5 with stop loss and take profit]({U}): order window (F9) box by box; lot size on gold; buy vs sell SL/TP sides; dragging SL and TP on the chart; closing a trade; default lot, fast arrows, three crosses; Alt+T trade panel and one-click trading; Specification; free SL/TP price finder and MT5 order error finder.",1)
print('llms',rw('llms.txt',ll))
def bv(s):
    if P in s: return s
    k='- YouTube: https://youtu.be/rVxJ9Gfs3D4\n'; assert k in s
    return s.replace(k,k+('\nQ: mt5 mein trade kaise lagayein | mt5 me trade kaise kare | how to place a trade in mt5 | stop loss kaise lagayein | take profit kaise lagayein | trade kaise band karein | mt5 me trade kaise close kare | invalid stops | invalid sl tp | not enough money mt5 | alt t trade panel | one click trading | trade minus mein kyun shuru hoti hai\n'
     f'A: Is par hamara free lesson hai: **{YT}**\n'
     'F9 se order window kholein, symbol dekhein, lot khud likhein (seekhne ke liye 0.01), stop loss aur take profit mein price likhein (dollar nahi), phir Buy ya Sell by Market. Buy mein SL neeche, sell mein SL upar. Trade band karne ke liye right-click > Close Position. Invalid S/L aaye to level ghalat taraf hai ya price ke bohat qareeb hai. Pehle demo par practice karein.\n'
     f'- Video + notes + SL/TP price finder: [How to place a trade in MT5]({U})\n- YouTube: https://youtu.be/{VID}\n'),1)
print('bot videos',rw('qft-bot-videos.txt',bv))
def ba(s):
    if P in s: return s
    m=re.search(r'VIDEO: '+re.escape(P1)+r'[^\n]*\n',s); assert m
    return s[:m.end()]+f'VIDEO: {P} | https://youtu.be/{VID} | {YT}\n'+s[m.end():]
print('bot answers',rw('qft-bot-answers.txt',ba))
