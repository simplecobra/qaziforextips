import re,sys,glob
VID=sys.argv[1]
P='lesson-swap-commission-spread-trading-costs.html';U='https://qaziforextips.com/'+P
NAME='Lesson 2.4: Trade costs: spread, commission, swap and slippage'
def rw(f,fn):
    s=open(f,encoding='utf-8').read();t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t);return 1
    return 0
# 1 course hub
def hub(s):
    s=s.replace('"name": "Lesson 2.3: Risk to reward ratio and profit/loss"}]}','"name": "Lesson 2.3: Risk to reward ratio and profit/loss"}, {"@type": "ListItem", "position": 13, "url": "'+U+'", "name": "'+NAME+'"}]}',1)
    card='<span><b>Lesson 2.3: Risk to reward ratio and profit/loss</b><small>15:34 video + notes</small></span></a>'
    new=card+f'<a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>15:17 video + notes</small></span></a>'
    assert card in s; s=s.replace(card,new,1)
    s=re.sub(r'<details><summary>Coming next \(1\)</summary><ol start="4"><li>Trade costs: commission, swap, slippage and the total cost of a trade</li></ol></details>','',s,1)
    return s
print('hub',rw('forex-basics-course.html',hub))
# 2 sidebars
li='<li><a href="lesson-risk-to-reward-ratio-profit-loss-calculation.html">Lesson 2.3: Risk to reward ratio and profit/loss</a></li>'
n=0
for f in glob.glob('*.html'):
    n+=rw(f,lambda s: s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>') if (li in s and P+'">'+NAME not in s) else s)
print('sidebars',n)
# 3 L2.3 next
print('l23 next',rw('lesson-risk-to-reward-ratio-profit-loss-calculation.html',lambda s: s.replace('<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Trade costs: commission, swap and slippage (Lesson 2.4)</b></a>',f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Trade costs: spread, commission, swap and slippage (Lesson 2.4)</b></a>')))
# 4 sitemap + llms
def sm(s):
    if P in s: return s
    e=f'  <url><loc>{U}</loc><lastmod>2026-11-28</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/img/forex-basics/swap-commission-spread-trading-costs-3d-lesson-2-4.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n'
    return s.replace('</urlset>',e+'</urlset>')
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    a='(Urdu/Hindi video + English notes).'
    line=s[s.index('- [Lesson 2.3'):];line=line[:line.index('\n')]
    return s.replace(line,line+f'\n- [Lesson 2.4: Swap in forex, commission and spread: the real cost of a trade]({U}): five trading costs (spread, commission, swap, triple swap, slippage), spread in dollars vs pips, commission per side vs round turn, standard vs raw/ECN account in pips, rollover time in Pakistan and India, why swap is positive or negative, Islamic swap-free account admin fee, Wednesday triple swap, gold slippage ($0.50 x 100 oz), total cost of a trade, how costs change risk to reward and break-even win rate {a}')
print('llms',rw('llms.txt',ll))
# 5 contextual links
def ctx(after_h2, text):
    def f(s):
        if P in s: return s
        i=s.index(after_h2);j=s.index('</p>',i)+4
        return s[:j]+'<p><!--CTX-->'+text+'</p>'+s[j:]
    return f
print('swap guide',rw('guide-what-is-swap-in-forex.html',ctx('<h2>Swap in one line</h2>',f'Prefer video? <a href="{P}">Lesson 2.4 (Urdu/Hindi)</a> works out swap, triple swap, commission and slippage in dollars and shows the total cost of one trade.')))
print('spread guide',rw('guide-what-is-spread.html',ctx('<h2',f'Spread is only the first cost: <a href="{P}">Lesson 2.4: trade costs</a> adds commission, swap and slippage and compares a standard and a raw account in pips.')))
print('rr guide',rw('guide-risk-reward-ratio.html',lambda s: s if P in s else s.replace('<!--GI:rr-calc-->',f'<p><!--CTX-->Costs change your ratio too: with 1.5 pips of cost per trade a 1:2 scalp (5/10 pips) becomes about 1:1.3 (<a href="{P}">Lesson 2.4: trade costs</a>).</p><!--GI:rr-calc-->',1)))
