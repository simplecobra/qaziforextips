import re,sys,glob
VID=sys.argv[1];LEN=sys.argv[2];DATE=sys.argv[3]
P='lesson-how-to-check-forex-broker-regulated-safe.html';U='https://qaziforextips.com/'+P
NAME='Lesson 4.2: How to check if a forex broker is regulated'
P1='lesson-types-of-forex-brokers-ecn-stp-market-maker.html'
def rw(f,fn):
    s=open(f,encoding='utf-8').read();t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t);return 1
    return 0
def hub(s):
    if P in s: return s
    a='"url": "https://qaziforextips.com/'+P1+'", "name": "Lesson 4.1: Types of forex brokers (ECN, STP, market maker)"}'
    if a in s: s=s.replace(a,a+', {"@type": "ListItem", "position": 19, "url": "'+U+'", "name": "'+NAME+'"}',1)
    old='<small>14:29 video + notes</small></span></a></div><details><summary>Coming next (3)</summary><ol start="2"><li>How to choose a regulated broker and keep your account safe</li>'
    new=f'<small>14:29 video + notes</small></span></a><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + report card</small></span></a></div><details><summary>Coming next (2)</summary><ol start="3">'
    assert old in s; return s.replace(old,new,1)
print('hub',rw('forex-basics-course.html',hub))
li=f'<li><a href="{P1}">Lesson 4.1: Types of forex brokers (ECN, STP, market maker)</a></li>'
n=0
for f in glob.glob('*.html'):
    n+=rw(f,lambda s: s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>') if (li in s and P+'">'+NAME not in s) else s)
print('sidebars',n)
print('l41 next',rw(P1,lambda s: s.replace('<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>How to choose a regulated broker (Lesson 4.2)</b></a>',f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>How to check if a forex broker is regulated (Lesson 4.2)</b></a>')))
def sm(s):
    if P in s: return s
    e=f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/img/forex-basics/how-to-check-forex-broker-regulated-report-card-3d-lesson-4-2.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n'
    return s.replace('</urlset>',e+'</urlset>')
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 4.1'):];line=line[:line.index('\n')]
    return s.replace(line,line+f'\n- [Lesson 4.2: How to check if a forex broker is regulated or fake]({U}): 3-level check (regulator register with clone and forex-permission checks, warning lists, SECP, RBI Alert List; review sites Trustpilot, Forex Peace Army, WikiFX, ForexBrokers.com are not regulators; support, spread and small withdrawal tests), free interactive 10-point broker report card (8-10 green, 5-7 yellow, 0-4 red; Q1-Q3 mandatory), scam red flags, 4 account shields (2FA, MT5 investor vs master password, own-name withdrawals, no fake links/apps).')
print('llms',rw('llms.txt',ll))
def ctx(s):
    if P in s: return s
    a='<h2>Which broker type is best for you?</h2>'
    if a not in s: return s
    return s.replace(a,f'<p>Before choosing a type, check that the broker is real: <a href="{P}">Lesson 4.2 shows how to check if a forex broker is regulated</a>, with a free 10-point report card.</p>\n'+a,1)
print('l41 ctx',rw(P1,ctx))
