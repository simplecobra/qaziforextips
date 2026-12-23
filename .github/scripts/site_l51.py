"""Wire Lesson 5.1 into the site. Run from the repo root: python3 .github/scripts/site_l51.py VID LEN DATE"""
import re, sys, glob
VID, LEN, DATE = sys.argv[1:4]
P='lesson-how-to-install-mt5-demo-account-login.html'; U='https://qaziforextips.com/'+P
NAME='Lesson 5.1: Install MT5, open a demo account and log in'
P1='lesson-is-forex-legal-in-pakistan-and-india.html'; N1='Lesson 4.5: Is forex legal in Pakistan and India?'
HERO='img/forex-basics/how-to-install-mt5-demo-account-login-3d-lesson-5-1'
def rw(f,fn):
    s=open(f,encoding='utf-8').read(); t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t); return 1
    return 0
def hub(s):
    if P in s: return s
    a='"url": "https://qaziforextips.com/'+P1+'", "name": "'+N1+'"}'; assert a in s
    s=s.replace(a,a+', {"@type": "ListItem", "position": 23, "url": "'+U+'", "name": "'+NAME+'"}',1)
    i=s.index('<div class="fbm" id="module-5">'); j=s.index('</details>',i)+len('</details>')
    new=('<div class="fbm" id="module-5"><h3><span>Module 5</span> MT4 and MT5</h3><div class="lngrid">'
      f'<a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + login error finder</small></span></a></div>'
      '<details><summary>Coming next (6)</summary><ol start="2"><li>MT5 platform tour, charts, timeframes and templates</li><li>Symbol specification and your first trade</li><li>Pending orders</li><li>Trailing stop, breakeven, partial close; hedging vs netting</li><li>Indicators, EAs, alerts and account statement</li><li>MT5 on mobile and TradingView basics</li></ol></details>')
    s=s[:i]+new+s[j:]
    assert '113 lessons · 22 published' in s
    s=s.replace('113 lessons · 22 published','113 lessons · 23 published'); return s
print('hub',rw('forex-basics-course.html',hub))
li=f'<li><a href="{P1}">{N1}</a></li>'; n=0
for f in glob.glob('*.html'):
    if f==P: continue
    n+=rw(f,lambda s:s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>',1) if (li in s and f'href="{P}">' not in s) else s)
print('sidebars',n)
def l45(s):
    a='<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>MT4 vs MT5: download, install and demo login (Lesson 5.1)</b></a>'; assert a in s or f'class="nx" href="{P}"' in s
    s=s.replace(a,f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Install MT5, open a demo account and log in (Lesson 5.1)</b></a>')
    return s.replace('Next, Module 5 starts from zero with MT4 and MT5: download, install and your first demo login.',f'Next, Module 5 starts from zero: <a href="{P}">install MT5, open a demo account and log in</a>.')
print('l45',rw(P1,l45))
def g1(s):
    if f'full steps: <a href="{P}"' in s: return s
    a='MT4 tools are written in MQL4'; i=s.rindex('<p>',0,s.index(a))
    return s[:i]+f'<p>New to MetaTrader? Watch the 14-minute lesson with full steps: <a href="{P}">how to install MT5, open a demo account and log in</a>.</p>'+s[i:]
print('guide mt4', rw('guide-mt4-vs-mt5.html',g1))
def g2(s):
    if f'full steps: <a href="{P}"' in s: return s
    i=s.index('<h2',s.index('</h1>')); 
    return s[:i]+f'<p>Prefer video? Every click with full steps: <a href="{P}">install MT5, open a free demo account and log in (Lesson 5.1)</a>.</p>'+s[i:]
print('guide demo', rw('guide-forex-demo-account-in-pakistan.html',g2))
def sm(s):
    if P in s: return s
    e=(f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/{HERO}.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n')
    s=s.replace('</urlset>',e+'</urlset>')
    for p in('forex-basics-course.html',P1,'guide-mt4-vs-mt5.html','guide-forex-demo-account-in-pakistan.html'):
        s=re.sub(r'(<loc>https://qaziforextips.com/'+re.escape(p)+r'</loc><lastmod>)[^<]*',r'\g<1>'+DATE,s,count=1)
    return s
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 4.5'):]; line=line[:line.index('\n')]
    return s.replace(line,line+f"\n- [Lesson 5.1: How to download and install MT5 on PC, open a demo account and log in]({U}): MetaTrader is software, not a broker; MT4 vs MT5 for beginners; download only from your broker or metatrader5.com; install in 5 steps and check the publisher is MetaQuotes Ltd; MetaQuotes demo or your broker's demo; account number, password and exact server name; reading the Journal; free finder for Invalid account and No connection errors.",1)
print('llms',rw('llms.txt',ll))
def bv(s):
    if P in s: return s
    k='- YouTube: https://youtu.be/CpLaq_TtwbQ\n'; assert k in s
    return s.replace(k,k+('\nQ: mt5 install video | mt5 kaise download karein | mt5 kaise install karein | how to download mt5 on pc | mt5 demo account kaise banayein | mt5 login nahi ho raha | invalid account mt5 | no connection mt5 | mt5 server konsa select karein | journal mt5\n'
     'A: Is par hamara free lesson hai: **How to Download & Install MT5 on PC + Create Demo Account & Login | Lesson 5.1**\n'
     'MT5 sirf apne broker ki website ya metatrader5.com se download karein. Login ke liye account number, password aur number samet sahi server chahiye. Login na ho to View > Toolbox > Journal ki aakhri line parhein: Invalid account = number/password/server ghalat, No connection = internet ya server.\n'
     f'- Video + notes + login error finder: [Install MT5, demo and login]({U})\n- YouTube: https://youtu.be/{VID}\n'),1)
print('bot videos',rw('qft-bot-videos.txt',bv))
def ba(s):
    if P in s: return s
    m=re.search(r'VIDEO: '+re.escape(P1)+r'[^\n]*\n',s); assert m
    return s[:m.end()]+f'VIDEO: {P} | https://youtu.be/{VID} | How to Download & Install MT5 on PC + Create Demo Account & Login | Lesson 5.1\n'+s[m.end():]
print('bot answers',rw('qft-bot-answers.txt',ba))
