"""Wire Lesson 5.5 into the site. Run from the repo root: python3 .github/scripts/site_l55.py VID LEN DATE"""
import re, sys, glob
VID, LEN, DATE = sys.argv[1:4]
P='lesson-trailing-stop-breakeven-partial-close-mt5.html'; U='https://qaziforextips.com/'+P
NAME='Lesson 5.5: Trailing stop, breakeven and partial close in MT5; hedging vs netting'
P1='lesson-pending-orders-mt5-buy-limit-buy-stop.html'; N1='Lesson 5.4: Pending orders in MT5: buy limit, sell limit, buy stop, sell stop'
HERO='img/forex-basics/trailing-stop-loss-mt5-breakeven-partial-close-3d-lesson-5-5'
YT='MT5 Hidden Features: Trailing Stop Loss, Breakeven, Hedging & Partial Close | Lesson 5.5'
def rw(f,fn):
    s=open(f,encoding='utf-8').read(); t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t); return 1
    return 0
def hub(s):
    if P in s: return s
    a='"url": "https://qaziforextips.com/'+P1+'", "name": "'+N1+'"}'; assert a in s
    s=s.replace(a,a+', {"@type": "ListItem", "position": 27, "url": "'+U+'", "name": "'+NAME+'"}',1)
    i=s.index('id="module-5">'); j=s.index('</div><details>',i)
    s=s[:j]+f'<a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + trailing stop calculator</small></span></a>'+s[j:]
    o='<summary>Coming next (3)</summary><ol start="5"><li>Trailing stop, breakeven, partial close; hedging vs netting</li>'; assert o in s
    s=s.replace(o,'<summary>Coming next (2)</summary><ol start="6">')
    assert '113 lessons · 26 published' in s
    return s.replace('113 lessons · 26 published','113 lessons · 27 published')
print('hub',rw('forex-basics-course.html',hub))
li=f'<li><a href="{P1}">{N1}</a></li>'; n=0
for f in glob.glob('*.html'):
    if f==P: continue
    n+=rw(f,lambda s:(s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>',1) if li in s else re.sub(r'(<li><a href="'+re.escape(P1)+r'" aria-current="page">[^<]*</a></li>)',lambda m:m.group(1)+f'<li><a href="{P}">{NAME}</a></li>',s,count=1)) if f'href="{P}">Lesson 5.5' not in s else s)
print('sidebars',n)
def prev(s):
    a='<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Trailing stop, breakeven and partial close (Lesson 5.5)</b></a>'; assert a in s or f'class="nx" href="{P}"' in s
    s=s.replace(a,f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Trailing stop, breakeven and partial close (Lesson 5.5)</b></a>')
    b="<h2>Today's summary</h2>"
    if 'Your order is now a running trade?' not in s: assert b in s; s=s.replace(b,f'<p><b>Your order is now a running trade?</b> <a href="{P}">Trailing stop, breakeven and partial close in MT5</a> shows what to do next.</p>'+b,1)
    return s
print('l54',rw(P1,prev))
def ctx(text):
    def f(s):
        if text in s: return s
        for h in ("<h2>Today's summary</h2>",'<h2>Practical task</h2>','<h2>Video chapters</h2>','<h2 id="s39">Summary</h2>','<h2>Test yourself','<h2>Khulasa','<h2>Questions</h2>'):
            if h in s:
                i=s.index(h); return s[:i]+f'<p>{text}</p>'+s[i:]
        print('  NO ANCHOR'); return s
    return f
L={'lesson-stop-loss-take-profit.html':f'Trade already in profit? <a href="{P}">Trailing stop, breakeven and partial close in MT5</a>, click by click.',
'lesson-how-to-place-a-trade-in-mt5.html':f'Once the trade runs, learn to <a href="{P}">move the stop loss to breakeven and trail it in MT5</a>.',
'sd-trade-management-break-even-en.html':f'How to do it on the platform: <a href="{P}">set a trailing stop, breakeven and partial close in MT5</a>.',
'smc-take-profit-trade-management-en.html':f'The MT5 steps are in <a href="{P}">trailing stop loss in MT5, breakeven and partial close</a>.',
'qa-trade-management-away-from-screen.html':f'Leaving the screen? Read <a href="{P}#laptop-off">why a trailing stop stops when MT5 is closed</a>.',
'lesson-risk-to-reward-ratio-profit-loss-calculation.html':f'A partial close changes the real result of a trade: <a href="{P}#partial">see the numbers</a>.'}
for f,t in L.items(): print(f,rw(f,ctx(t)))
def sm(s):
    if P in s: return s
    im=''.join(f'<image:image><image:loc>https://qaziforextips.com/img/forex-basics/{x}.webp</image:loc></image:image>' for x in('trailing-stop-loss-mt5-how-it-works-gold-example','mt5-trailing-stop-menu-custom-points','breakeven-vs-partial-close-profit-comparison-mt5'))
    e=(f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/{HERO}.webp</image:loc></image:image>{im}<image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n')
    s=s.replace('</urlset>',e+'</urlset>')
    for p in('forex-basics-course.html',P1,*L):
        s=re.sub(r'(<loc>https://qaziforextips.com/'+re.escape(p)+r'</loc><lastmod>)[^<]*',r'\g<1>'+DATE,s,count=1)
    return s
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 5.4'):]; line=line[:line.index('\n')]
    return s.replace(line,line+f"\n- [Lesson 5.5: Trailing stop loss, breakeven and partial close in MT5]({U}): dragging the stop loss to breakeven; Trailing Stop > Custom in points (gold 2 digits: 100 points = 1 dollar, 3 digits: 1000 points); trailing runs in the terminal, not on the server; partial close gain and cost with numbers; hedging vs netting accounts; Close By and Bulk Operations; free trailing stop points and breakeven calculator and problem finder.",1)
print('llms',rw('llms.txt',ll))
def bv(s):
    if P in s: return s
    k='- YouTube: https://youtu.be/46LoFamIt9A\n'; assert k in s
    return s.replace(k,k+('\nQ: trailing stop loss kya hai | trailing stop kaise lagaye | mt5 me trailing stop loss kaise lagaye | trailing stop kaam nahi kar raha | breakeven kya hota hai | break even kaise kare | partial close kaise kare | aadhi trade kaise close kare | hedging kya hai | netting account kya hai | close by kya hai | laptop band ho to trailing stop\n'
     f'A: Is par hamara free lesson hai: **{YT}**\n'
     'Toolbox (Ctrl+T) ke Trade tab mein trade par right-click karein, Trailing Stop, phir Custom, aur faasla points mein likhein. Gold par do hindse hon to 500 points = 5 dollar. Trailing tab shuru hoti hai jab trade utne profit mein ho, aur yeh aap ke MT5 se chalti hai: laptop band ho to stop loss aakhri jagah par ruk jata hai. Breakeven ke liye stop loss ki line entry par khainch layein. Aadhi trade band karne ke liye Close Position mein pehle volume kam karein. Pehle demo par practice karein.\n'
     f'- Video + notes + trailing stop calculator: [Trailing stop in MT5]({U})\n- YouTube: https://youtu.be/{VID}\n'),1)
print('bot videos',rw('qft-bot-videos.txt',bv))
def ba(s):
    if P in s: return s
    m=re.search(r'VIDEO: '+re.escape(P1)+r'[^\n]*\n',s); assert m
    return s[:m.end()]+f'VIDEO: {P} | https://youtu.be/{VID} | {YT}\n'+s[m.end():]
print('bot answers',rw('qft-bot-answers.txt',ba))
