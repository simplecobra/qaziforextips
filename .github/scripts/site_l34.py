import re,sys,glob
VID=sys.argv[1];LEN=sys.argv[2]
P='lesson-gold-lot-size-leverage-margin.html';U='https://qaziforextips.com/'+P
NAME='Lesson 3.4: Gold lot size, leverage and margin'
def rw(f,fn):
    s=open(f,encoding='utf-8').read();t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t);return 1
    return 0
def hub(s):
    if P in s: return s
    a='"position": 16, "url": "https://qaziforextips.com/lesson-margin-call-and-stop-out.html", "name": "Lesson 3.3: Margin call and stop out"}'
    assert a in s; s=s.replace(a,a+', {"@type": "ListItem", "position": 17, "url": "'+U+'", "name": "'+NAME+'"}',1)
    old='<small>9:30 video + notes</small></span></a></div><details><summary>Coming next (1)</summary><ol start="4"><li>Example: $1,000 at 1:500</li></ol></details>'
    new=f'<small>9:30 video + notes</small></span></a><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes</small></span></a></div>'
    assert old in s; return s.replace(old,new,1)
print('hub',rw('forex-basics-course.html',hub))
li='<li><a href="lesson-margin-call-and-stop-out.html">Lesson 3.3: Margin call and stop out</a></li>'
n=0
for f in glob.glob('*.html'):
    n+=rw(f,lambda s: s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>') if (li in s and P+'">'+NAME not in s) else s)
print('sidebars',n)
print('l33 next',rw('lesson-margin-call-and-stop-out.html',lambda s: s.replace('<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>$1,000 at 1:500: full example (Lesson 3.4)</b></a>',f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Gold lot size, leverage and margin (Lesson 3.4)</b></a>')))
def sm(s):
    if P in s: return s
    e=f'  <url><loc>{U}</loc><lastmod>'+sys.argv[3]+'</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/img/forex-basics/gold-lot-size-1-lot-vs-0-01-lot-3d-lesson-3-4.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n'
    return s.replace('</urlset>',e+'</urlset>')
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 3.3'):];line=line[:line.index('\n')]
    return s.replace(line,line+f'\n- [Lesson 3.4: Gold lot size explained: 1 lot vs 0.01 lot, leverage and margin]({U}): gold counted in dollars (MT5 price = 1 ounce); 0.01 lot = 1 oz, 0.10 = 10 oz, 1 lot = 100 oz; $1 move = $100 on 1 lot; 1 lot at $3,500 = $350,000; buying power = balance x leverage (1:100 = $100,000, 1:500 = $500,000); margin = $350,000 / 500 = $700; on $1,000 with 1 lot: margin call at -$3, stop out at -$6.50 ($350 left); 0.01 lot margin $7; leverage sets margin, lot sets loss; 1% rule: $10 risk, $5 SL = 0.02 lot (Urdu/Hindi video + English notes).')
print('llms',rw('llms.txt',ll))
def ctx(s):
    if P in s: return s
    a='<p>The full method, with chart examples, is in the video lesson on <a href="lesson-lot-size.html">lot size</a>.</p>'
    assert a in s
    return s.replace(a,a+f'<p>Gold step by step: <a href="{P}">Lesson 3.4 (Urdu/Hindi)</a> shows why 1 lot of gold on a $1,000 account is stopped out after a $6.50 move, and how 0.02 lot keeps the risk at $10.</p>',1)
print('calc ctx',rw('lot-size-calculator.html',ctx))
