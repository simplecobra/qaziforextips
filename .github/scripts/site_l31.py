import re,sys,glob
VID=sys.argv[1]
P='lesson-what-is-leverage-in-forex.html';U='https://qaziforextips.com/'+P
NAME='Lesson 3.1: What is leverage? 1:100 vs 1:500'
def rw(f,fn):
    s=open(f,encoding='utf-8').read();t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t);return 1
    return 0
def hub(s):
    if P in s: return s
    s=s.replace('"name": "Lesson 2.4: Trade costs: spread, commission, swap and slippage"}]}','"name": "Lesson 2.4: Trade costs: spread, commission, swap and slippage"}, {"@type": "ListItem", "position": 14, "url": "'+U+'", "name": "'+NAME+'"}]}',1)
    old='<details><summary>Lessons in this module (4)</summary><ol start="1"><li>What is leverage?</li><li>Margin, free margin and margin level</li><li>Margin call and stop out</li><li>Example: $1,000 at 1:500</li></ol></details>'
    new=f'<div class="lngrid"><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>8:23 video + notes</small></span></a></div><details><summary>Coming next (3)</summary><ol start="2"><li>Margin, free margin and margin level</li><li>Margin call and stop out</li><li>Example: $1,000 at 1:500</li></ol></details>'
    assert old in s; return s.replace(old,new,1)
print('hub',rw('forex-basics-course.html',hub))
li='<li><a href="lesson-swap-commission-spread-trading-costs.html">Lesson 2.4: Trade costs: spread, commission, swap and slippage</a></li>'
n=0
for f in glob.glob('*.html'):
    n+=rw(f,lambda s: s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>') if (li in s and P+'">'+NAME not in s) else s)
print('sidebars',n)
print('l24 next',rw('lesson-swap-commission-spread-trading-costs.html',lambda s: s.replace('<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Leverage: does 1:500 increase your risk? (Module 3)</b></a>',f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>What is leverage? 1:100 vs 1:500 (Lesson 3.1)</b></a>')))
def sm(s):
    if P in s: return s
    e=f'  <url><loc>{U}</loc><lastmod>2026-11-30</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/img/forex-basics/what-is-leverage-in-forex-margin-3d-lesson-3-1.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n'
    return s.replace('</urlset>',e+'</urlset>')
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 2.4'):];line=line[:line.index('\n')]
    return s.replace(line,line+f'\n- [Lesson 3.1: What is leverage in forex? 1:100 vs 1:500 with a $100 account]({U}): leverage explained with a car jack, what 1:100, 1:500 and 1:1000 mean, margin is not free money, why a $100 account needs leverage (0.01 lot EURUSD about $1,100), 1:100 vs 1:500 same 0.01 lot and 20 pip stop loss = same $2 loss, gold 0.10 lot danger on $100, legal limits 1:30 (EU/UK/Australia) and 1:50 (USA), checking leverage in MT5, best leverage for beginners: risk, then lot size, then leverage (Urdu/Hindi video + English notes).')
print('llms',rw('llms.txt',ll))
def ctx(after, text):
    def f(s):
        if P in s: return s
        i=s.index(after);j=s.index('</p>',i)+4
        return s[:j]+'<p><!--CTX-->'+text+'</p>'+s[j:]
    return f
print('lev guide',rw('guide-what-is-leverage.html',ctx('<h2>Leverage and margin</h2>',f'Prefer video? <a href="{P}">Lesson 3.1 (Urdu/Hindi)</a> shows with one $100 account why 1:100 and 1:500 lose the same $2 on the same trade, and how to choose your leverage in 3 steps.')))
print('lot lesson',rw('lesson-lot-size-pip-value-calculation.html',ctx('<h2>Lesson notes</h2>',f'Next step: <a href="{P}">Lesson 3.1: what is leverage?</a> shows why your lot size, not your leverage, decides your loss.')))
