import re,sys,glob
VID=sys.argv[1];LEN=sys.argv[2];DATE=sys.argv[3]
P='lesson-forex-account-types-demo-account-kyc.html';U='https://qaziforextips.com/'+P
NAME='Lesson 4.3: Forex account types, demo account and KYC'
P1='lesson-how-to-check-forex-broker-regulated-safe.html'
N1='Lesson 4.2: How to check if a forex broker is regulated'
def rw(f,fn):
    s=open(f,encoding='utf-8').read();t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t);return 1
    return 0
def hub(s):
    if P in s: return s
    a='"url": "https://qaziforextips.com/'+P1+'", "name": "'+N1+'"}'
    if a in s: s=s.replace(a,a+', {"@type": "ListItem", "position": 20, "url": "'+U+'", "name": "'+NAME+'"}',1)
    old='<small>13:36 video + notes + report card</small></span></a></div><details><summary>Coming next (2)</summary><ol start="3"><li>Account types, demo account, real account and KYC</li>'
    new=f'<small>13:36 video + notes + report card</small></span></a><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + cost calculator</small></span></a></div><details><summary>Coming next (1)</summary><ol start="4">'
    assert old in s; return s.replace(old,new,1)
print('hub',rw('forex-basics-course.html',hub))
li=f'<li><a href="{P1}">{N1}</a></li>'
n=0
for f in glob.glob('*.html'):
    n+=rw(f,lambda s: s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>') if (li in s and P+'">'+NAME not in s) else s)
print('sidebars',n)
print('l42 next',rw(P1,lambda s: s.replace('<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Account types, demo and KYC (Lesson 4.3)</b></a>',f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Forex account types, demo account and KYC (Lesson 4.3)</b></a>')))
def sm(s):
    if P in s: return s
    e=f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/img/forex-basics/forex-account-types-standard-vs-raw-spread-3d-lesson-4-3.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n'
    return s.replace('</urlset>',e+'</urlset>')
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 4.2'):];line=line[:line.index('\n')]
    return s.replace(line,line+f'\n- [Lesson 4.3: Forex account types explained, demo account and KYC]({U}): Standard vs Raw Spread/ECN (spread vs commission, worked $12 vs $8 example, free cost calculator), Cent, Pro and Swap-free accounts (admin fee after a grace period), opening an MT5 demo account (File > Open an Account), demo mistakes and expiry, demo vs real, KYC documents (ID, proof of address within 3-6 months, selfie) and common KYC mistakes.')
print('llms',rw('llms.txt',ll))
def ctx(s):
    if P in s: return s
    a='<h2>Practical task</h2>'
    if a not in s: return s
    return s.replace(a,f'<p>Found a green broker? Next, choose the right account type and open a demo: <a href="{P}">Lesson 4.3 explains forex account types, demo accounts and KYC</a>, with a free Standard vs Raw cost calculator.</p>\n'+a,1)
print('l42 ctx',rw(P1,ctx))
