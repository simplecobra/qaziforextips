"""Wire Lesson 5.2 into the site. Run from the repo root: python3 .github/scripts/site_l52.py VID LEN DATE"""
import re, sys, glob
VID, LEN, DATE = sys.argv[1:4]
P='lesson-how-to-use-mt5-for-beginners.html'; U='https://qaziforextips.com/'+P
NAME='Lesson 5.2: How to use MT5: screen, charts and templates'
P1='lesson-how-to-install-mt5-demo-account-login.html'; N1='Lesson 5.1: Install MT5, open a demo account and log in'
HERO='img/forex-basics/how-to-use-mt5-for-beginners-3d-lesson-5-2'
def rw(f,fn):
    s=open(f,encoding='utf-8').read(); t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t); return 1
    return 0
def hub(s):
    if P in s: return s
    a='"url": "https://qaziforextips.com/'+P1+'", "name": "'+N1+'"}'; assert a in s
    s=s.replace(a,a+', {"@type": "ListItem", "position": 24, "url": "'+U+'", "name": "'+NAME+'"}',1)
    i=s.index('id="module-5">'); j=s.index('</div><details>',i)
    s=s[:j]+f'<a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + MT5 problem finder</small></span></a>'+s[j:]
    o='<summary>Coming next (6)</summary><ol start="2"><li>MT5 platform tour, charts, timeframes and templates</li>'; assert o in s
    s=s.replace(o,'<summary>Coming next (5)</summary><ol start="3">')
    assert '113 lessons · 23 published' in s
    return s.replace('113 lessons · 23 published','113 lessons · 24 published')
print('hub',rw('forex-basics-course.html',hub))
li=f'<li><a href="{P1}">{N1}</a></li>'; n=0
for f in glob.glob('*.html'):
    if f==P: continue
    n+=rw(f,lambda s:(s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>',1) if li in s else re.sub(r'(<li><a href="'+re.escape(P1)+r'" aria-current="page">[^<]*</a></li>)',lambda m:m.group(1)+f'<li><a href="{P}">{NAME}</a></li>',s,count=1)) if f'href="{P}">Lesson 5.2: How' not in s else s)
print('sidebars',n)
def l51(s):
    a='<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>MT5 platform tour: windows, charts and timeframes (Lesson 5.2)</b></a>'; assert a in s or f'class="nx" href="{P}"' in s
    s=s.replace(a,f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>How to use MT5: screen, charts and templates (Lesson 5.2)</b></a>')
    b='<h2>Still not working?</h2>'
    if 'Logged in? Next' not in s: assert b in s; s=s.replace(b,f'<p><b>Logged in? Next:</b> <a href="{P}">how to use MT5: Market Watch, charts, timeframes and template</a>.</p>'+b,1)
    return s
print('l51',rw(P1,l51))
def ctx(anchor_text,link):
    def f(s):
        if f'<a href="{P}">{anchor_text}' in s: return s
        i=s.index('<h2>Today\'s summary</h2>') if '<h2>Today\'s summary</h2>' in s else s.index('<h2>Practical task</h2>')
        return s[:i]+f'<p>{link}</p>'+s[i:]
    return f
print('l21',rw('lesson-bid-ask-spread-pip-point-pipette-gold.html',ctx('how to use MT5',f'See Bid, Ask and points on a real chart: <a href="{P}">how to use MT5, including the crosshair and the Ask line</a>.')))
def g1(s):
    if f'<a href="{P}"' in s: return s
    k=s.index('how to install MT5, open a demo account and log in</a>.</p>')+len('how to install MT5, open a demo account and log in</a>.</p>')
    return s[:k]+f'<p>Already installed? Learn the screen: <a href="{P}">how to use MT5 for beginners: charts, timeframes and templates</a>.</p>'+s[k:]
print('guide mt4', rw('guide-mt4-vs-mt5.html',g1))
def sm(s):
    if P in s: return s
    im=''.join(f'<image:image><image:loc>https://qaziforextips.com/img/forex-basics/{x}.webp</image:loc></image:image>' for x in('mt5-shortcuts-market-watch-navigator-toolbox','mt5-chart-settings-colors-white-background'))
    e=(f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/{HERO}.webp</image:loc></image:image>{im}<image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n')
    s=s.replace('</urlset>',e+'</urlset>')
    for p in('forex-basics-course.html',P1,'guide-mt4-vs-mt5.html','lesson-bid-ask-spread-pip-point-pipette-gold.html'):
        s=re.sub(r'(<loc>https://qaziforextips.com/'+re.escape(p)+r'</loc><lastmod>)[^<]*',r'\g<1>'+DATE,s,count=1)
    return s
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 5.1'):]; line=line[:line.index('\n')]
    return s.replace(line,line+f"\n- [Lesson 5.2: How to use MT5 for beginners: screen, charts, timeframes and template setup]({U}): the 4 parts of the MT5 screen; Ctrl+M, Ctrl+N, Ctrl+T to bring back a missing window; adding gold (XAUUSD) and saving a symbol list with Sets; timeframes; crosshair; F8 chart settings with the Ask line; the default template; profiles; free finder for Waiting for Update and other MT5 problems.",1)
print('llms',rw('llms.txt',ll))
def bv(s):
    if P in s: return s
    k='- YouTube: https://youtu.be/gaEPIiwQO1Q\n'; assert k in s
    return s.replace(k,k+('\nQ: mt5 kaise use karein | how to use mt5 | mt5 tutorial | mt5 mein gold kaise add karein | xauusd mt5 mein nahi mil raha | market watch ghaib ho gaya | mt5 chart setting | mt5 template kaise save karein | waiting for update mt5 | timeframe kya hota hai | mt5 profile\n'
     'A: Is par hamara free lesson hai: **How to Use MT5 for Beginners: Charts, Timeframes & Template Setup | Lesson 5.2**\n'
     'Gold add karne ke liye Market Watch ke neeche plus wali line par XAU likhein. Window ghaib ho to View menu ya Ctrl+M / Ctrl+N / Ctrl+T. Chart ki setting F8 se karein aur template ko default ke naam se save karein. Waiting for Update aaye to connection dekhein, Market Watch mein Show All karein aur chart dobara kholein.\n'
     f'- Video + notes + MT5 problem finder: [How to use MT5]({U})\n- YouTube: https://youtu.be/{VID}\n'),1)
print('bot videos',rw('qft-bot-videos.txt',bv))
def ba(s):
    if P in s: return s
    m=re.search(r'VIDEO: '+re.escape(P1)+r'[^\n]*\n',s); assert m
    return s[:m.end()]+f'VIDEO: {P} | https://youtu.be/{VID} | How to Use MT5 for Beginners: Charts, Timeframes & Template Setup | Lesson 5.2\n'+s[m.end():]
print('bot answers',rw('qft-bot-answers.txt',ba))
