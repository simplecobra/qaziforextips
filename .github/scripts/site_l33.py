import re,sys,glob
VID=sys.argv[1]
P='lesson-margin-call-and-stop-out.html';U='https://qaziforextips.com/'+P
NAME='Lesson 3.3: Margin call and stop out';LEN=sys.argv[2]
def rw(f,fn):
    s=open(f,encoding='utf-8').read();t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t);return 1
    return 0
def hub(s):
    if P in s: return s
    a='"position": 15, "url": "https://qaziforextips.com/lesson-margin-free-margin-equity-margin-level.html", "name": "Lesson 3.2: Margin, free margin, equity and margin level"}'
    assert a in s; s=s.replace(a,a+', {"@type": "ListItem", "position": 16, "url": "'+U+'", "name": "'+NAME+'"}',1)
    old='<small>7:50 video + notes</small></span></a></div><details><summary>Coming next (2)</summary><ol start="3"><li>Margin call and stop out</li><li>Example: $1,000 at 1:500</li></ol></details>'
    new=f'<small>7:50 video + notes</small></span></a><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes</small></span></a></div><details><summary>Coming next (1)</summary><ol start="4"><li>Example: $1,000 at 1:500</li></ol></details>'
    assert old in s; return s.replace(old,new,1)
print('hub',rw('forex-basics-course.html',hub))
li='<li><a href="lesson-margin-free-margin-equity-margin-level.html">Lesson 3.2: Margin, free margin, equity and margin level</a></li>'
n=0
for f in glob.glob('*.html'):
    n+=rw(f,lambda s: s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>') if (li in s and P+'">'+NAME not in s) else s)
print('sidebars',n)
print('l32 next',rw('lesson-margin-free-margin-equity-margin-level.html',lambda s: s.replace('<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Margin call and stop out (Lesson 3.3)</b></a>',f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Margin call and stop out (Lesson 3.3)</b></a>')))
def sm(s):
    if P in s: return s
    e=f'  <url><loc>{U}</loc><lastmod>'+sys.argv[3]+'</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/img/forex-basics/margin-call-and-stop-out-forex-3d-lesson-3-3.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n'
    return s.replace('</urlset>',e+'</urlset>')
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 3.2'):];line=line[:line.index('\n')]
    return s.replace(line,line+f'\n- [Lesson 3.3: Margin call and stop out in forex]({U}): margin level = equity / margin x 100; margin call usually at 100% (warning, free margin zero, no new trade); stop out usually at 50% (broker closes the trade, loss final); stop out equity = margin x stop out % / 100 (22 x 50 / 100 = $11); table with $100, 0.02 lot EURUSD, margin $22: loss $34 = 300%, $78 = 100%, $89 = 50%; Ali 0.02 lot vs Bilal 0.05 lot (margin call 390 vs 90 pips); largest loss closes first; weekend gaps and negative balance protection; 5 rules (Urdu/Hindi video + English notes).')
print('llms',rw('llms.txt',ll))
def ctx(after, text):
    def f(s):
        if P in s: return s
        i=s.index(after);j=s.index('</p>',i)+4
        return s[:j]+'<p><!--CTX-->'+text+'</p>'+s[j:]
    return f
print('lev guide',rw('guide-what-is-leverage.html',ctx('<h2>Leverage and margin</h2>',f'What happens when the margin level falls: <a href="{P}">Lesson 3.3 (Urdu/Hindi)</a> explains margin call at 100% and stop out at 50% with a $100 example.')))

