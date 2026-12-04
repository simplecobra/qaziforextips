import re,sys,glob
VID=sys.argv[1];LEN=sys.argv[2];DATE=sys.argv[3]
P='lesson-types-of-forex-brokers-ecn-stp-market-maker.html';U='https://qaziforextips.com/'+P
NAME='Lesson 4.1: Types of forex brokers (ECN, STP, market maker)'
def rw(f,fn):
    s=open(f,encoding='utf-8').read();t=fn(s)
    if t!=s: open(f,'w',encoding='utf-8').write(t);return 1
    return 0
def hub(s):
    if P in s: return s
    a='"url": "https://qaziforextips.com/lesson-gold-lot-size-leverage-margin.html", "name": "Lesson 3.4: Gold lot size, leverage and margin"}'
    if a in s: s=s.replace(a,a+', {"@type": "ListItem", "position": 18, "url": "'+U+'", "name": "'+NAME+'"}',1)
    old='<h3><span>Module 4</span> Brokers and Accounts</h3><details><summary>Lessons in this module (10)</summary><ol start="1"><li>What is a forex broker?</li><li>Market maker, STP, ECN and A/B book</li><li>Regulated broker checklist</li><li>IB and affiliate links</li><li>Account types</li><li>How to open a demo account</li><li>Real account and KYC</li><li>Deposits and withdrawals in Pakistan and India</li><li>Legal position in Pakistan and India</li><li>Account security</li></ol></details>'
    new=f'<h3><span>Module 4</span> Brokers and Accounts</h3><div class="lngrid"><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes</small></span></a></div><details><summary>Coming next (3)</summary><ol start="2"><li>How to choose a regulated broker and keep your account safe</li><li>Account types, demo account, real account and KYC</li><li>Deposits, withdrawals and legal position in Pakistan and India</li></ol></details>'
    assert old in s; return s.replace(old,new,1)
print('hub',rw('forex-basics-course.html',hub))
li='<li><a href="lesson-gold-lot-size-leverage-margin.html">Lesson 3.4: Gold lot size, leverage and margin</a></li>'
n=0
for f in glob.glob('*.html'):
    n+=rw(f,lambda s: s.replace(li,li+f'<li><a href="{P}">{NAME}</a></li>') if (li in s and P+'">'+NAME not in s) else s)
print('sidebars',n)
print('l34 next',rw('lesson-gold-lot-size-leverage-margin.html',lambda s: s.replace('<a class="nx" href="forex-basics-course.html"><small>Next part ›</small><b>What is a forex broker? (Part 4)</b></a>',f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Types of forex brokers: ECN, STP, market maker (Lesson 4.1)</b></a>')))
def sm(s):
    if P in s: return s
    e=f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>https://qaziforextips.com/img/forex-basics/types-of-forex-brokers-ecn-stp-market-maker-3d-lesson-4-1.webp</image:loc></image:image><image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n'
    return s.replace('</urlset>',e+'</urlset>')
print('sitemap',rw('sitemap.xml',sm))
def ll(s):
    if P in s: return s
    line=s[s.index('- [Lesson 3.4'):];line=line[:line.index('\n')]
    return s.replace(line,line+f'\n- [Lesson 4.1: Types of forex brokers: ECN vs STP vs market maker, A-book and B-book]({U}): broker = middle company (no central forex exchange); market maker/dealing desk takes the other side, often fixed spread, requotes in news; STP passes orders to liquidity providers with a spread mark-up (0.3 + 1.2 = 1.5 pips); ECN = raw spread + commission (0.2 pip + $7 = ~$9 vs $12 standard); DMA ~ ECN; A-book (risk passed on), B-book (broker is counterparty), hybrid (most brokers); 30-second test: execution policy words principal/counterparty, agent, symmetric slippage, hedge; scalper vs swing vs small account (Urdu/Hindi video + English notes).')
print('llms',rw('llms.txt',ll))
def ctx(s):
    if P in s: return s
    a='<h2>Lesson notes</h2>'
    if a not in s: return s
    return s.replace(a,a+f'\n<p>Next step: <a href="{P}">Lesson 4.1 (Urdu/Hindi)</a> explains the broker types that sit in this chain: market maker, STP and ECN, and A-book vs B-book.</p>',1)
print('l13 ctx',rw('lesson-how-forex-brokers-work.html',ctx))
