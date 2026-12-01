import re,sys,glob
VID=sys.argv[1]
P='lesson-margin-free-margin-equity-margin-level.html';U='https://qaziforextips.com/'+P
NAME='Lesson 3.2: Margin, free margin, equity and margin level'
def rw(f,fn):
    s=open(f,encoding='utf-8').read();t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t);return 1
    return 0
def hub(s):
    if P in s: return s
    a='"position": 14, "url": "https://qaziforextips.com/lesson-what-is-leverage-in-forex.html", "name": "Lesson 3.1: What is leverage? 1:100 vs 1:500"}'
    assert a in s; s=s.replace(a,a+', {"@type": "ListItem", "position": 15, "url": "'+U+'", "name": "'+NAME+'"}',1)
    old='<small>8:23 video + notes</small></span></a></div><details><summary>Coming next (3)</summary><ol start="2"><li>Margin, free margin and margin level</li><li>Margin call and stop out</li><li>Example: $1,000 at 1:500</li></ol></details>'
    new=f'<small>8:23 video + notes</small></span></a><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>7:50 video + notes</small></span></a></div><details><summary>Coming next (2)</summary><ol start="3"><li>Margin call and stop out</li><li>Example: $1,000 at 1:500</li></ol></details>'
    assert old in s; return s.replace(old,new,1)
print('hub',rw('forex-basics-course.html',hub))
li='<li><a href="lesson-what-is-leverage-in-forex.html">Lesson 3.1: What is leverage? 1:100 vs 1:500</a></li>'
n=0
for f in glob.glob('*.html'):
    n+=rw(f,lambda s: s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>') if (li in s and P+'">'+NAME not in s) else s)
print('sidebars',n)
print('l31 next',rw('lesson-what-is-leverage-in-forex.html',lambda s: s.replace('<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Margin, free margin and equity (Lesson 3.2)</b></a>',f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Margin, free margin, equity and margin level (Lesson 3.2)</b></a>')))
def sm(s):
    if P in s: return s
    e=f'  <url><loc>{U}</loc><lastmod>2026-12-01</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/img/forex-basics/margin-free-margin-equity-margin-level-3d-lesson-3-2.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n'
    return s.replace('</urlset>',e+'</urlset>')
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 3.1'):];line=line[:line.index('\n')]
    return s.replace(line,line+f'\n- [Lesson 3.2: What is margin in forex? Free margin, equity and margin level]({U}): one $100 account at 1:100: balance vs equity ($110/$90 with floating P/L), margin through buying power ($10,000), EURUSD 1.1000 0.02 lot = $2,200 so margin $22 (not a fee), free margin $78 and losses come out of it ($30 -> $48, $60 -> $18), $18 free margin = $1,800 buying power (0.01 lot opens, 0.02 does not), free margin zero = Not enough money, margin level = equity / margin x 100 (about 455% to 100%), where to see it in MT5 (Urdu/Hindi video + English notes).')
print('llms',rw('llms.txt',ll))
def ctx(after, text):
    def f(s):
        if P in s: return s
        i=s.index(after);j=s.index('</p>',i)+4
        return s[:j]+'<p><!--CTX-->'+text+'</p>'+s[j:]
    return f
print('lev guide',rw('guide-what-is-leverage.html',ctx('<h2>Leverage and margin</h2>',f'Free margin and margin level explained step by step: <a href="{P}">Lesson 3.2 (Urdu/Hindi)</a> shows why a 0.02 lot EURUSD trade locks $22 on a $100 account and why MT5 says "Not enough money".')))
print('l31 notes',rw('lesson-what-is-leverage-in-forex.html',ctx('<h2>Is leverage free money? Margin in one line</h2>',f'Full detail with one $100 example: <a href="{P}">Lesson 3.2: margin, free margin, equity and margin level</a>.')))
