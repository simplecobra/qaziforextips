"""Wire Lesson 4.5 into the site: hub, sidebars, Lesson 4.4 next link, guide links, sitemap, llms.txt, chatbot files.
Run from the repo root: python3 .github/scripts/site_l45.py VID LEN DATE
"""
import re, sys, glob
VID, LEN, DATE = sys.argv[1:4]
P = 'lesson-is-forex-legal-in-pakistan-and-india.html'; U = 'https://qaziforextips.com/' + P
NAME = 'Lesson 4.5: Is forex legal in Pakistan and India?'
P1 = 'lesson-forex-deposit-withdrawal-same-method-rule.html'
N1 = 'Lesson 4.4: Forex deposit and withdrawal (Same Method Rule)'
HERO = 'img/forex-basics/is-forex-legal-in-pakistan-and-india-3d-lesson-4-5'

def rw(f, fn):
    s = open(f, encoding='utf-8').read(); t = fn(s)
    if t != s: open(f, 'w', encoding='utf-8').write(t); return 1
    return 0

def hub(s):
    if P in s: return s
    a = '"url": "https://qaziforextips.com/' + P1 + '", "name": "' + N1 + '"}'
    assert a in s
    s = s.replace(a, a + ', {"@type": "ListItem", "position": 22, "url": "' + U + '", "name": "' + NAME + '"}', 1)
    old = '<small>7:54 video + notes + withdrawal calculator</small></span></a></div><details><summary>Coming next (1)</summary><ol start="5"><li>Is forex legal in Pakistan and India?</li></ol></details>'
    assert old in s, 'hub card anchor'
    new = (f'<small>7:54 video + notes + withdrawal calculator</small></span></a><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + app checker</small></span></a></div>')
    s = s.replace(old, new, 1)
    assert '21 published' in s
    return s.replace('21 published', '22 published')
print('hub', rw('forex-basics-course.html', hub))

li = f'<li><a href="{P1}">{N1}</a></li>'
n = 0
for f in glob.glob('*.html'):
    if f == P: continue
    n += rw(f, lambda s: s.replace(li, li + f'<li><a href="{P}">{NAME}</a></li>', 1) if (li in s and f'href="{P}">' not in s) else s)
print('sidebars', n)

def l44(s):
    a = '<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Is forex legal in Pakistan and India? (Lesson 4.5)</b></a>'
    s = s.replace(a, f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Is forex legal in Pakistan and India? (Lesson 4.5)</b></a>')
    return s.replace('<p>Next lesson: what the law says about forex in Pakistan and India, which route is legal', f'<p>Next lesson: <a href="{P}">is forex legal in Pakistan and India?</a> What the law says, which route is legal', 1)
print('l44', rw(P1, l44))

def guide(s):
    if P in s: return s
    a = 'This page is general information, not legal advice.'
    assert s.count(a) >= 1
    i = s.rindex(a)
    return s[:i] + f'Watch the 8-minute lesson and use the free app checker: <a href="{P}">Lesson 4.5: is forex legal in Pakistan and India?</a> ' + s[i:]
print('guide', rw('guide-forex-trading-in-pakistan-and-india.html', guide))

def sm(s):
    if P in s: return s
    e = (f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority>'
         f'<image:image><image:loc>https://qaziforextips.com/{HERO}.webp</image:loc></image:image>'
         f'<image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n')
    s = s.replace('</urlset>', e + '</urlset>')
    for p in ('forex-basics-course.html', P1, 'guide-forex-trading-in-pakistan-and-india.html'):
        s = re.sub(r'(<loc>https://qaziforextips.com/' + re.escape(p) + r'</loc><lastmod>)[^<]*', r'\g<1>' + DATE, s, count=1)
    return s
print('sitemap', rw('sitemap.xml', sm))

def ll(s):
    if P in s: return s
    line = s[s.index('- [Lesson 4.4'):]; line = line[:line.index('\n')]
    return s.replace(line, line + f'\n- [Lesson 4.5: Is forex legal in Pakistan and India? SBP, SECP, RBI and SEBI rules]({U}): market vs local exchange vs offshore broker; Pakistan: State Bank EPD Circular Letter 08 of 2022 (FERA 1947), SECP warnings, the regulated PMEX route and Sahulat Account, Virtual Assets Act 2026 (PVARA) is crypto only; India: FEMA 1999, LRS does not cover margin to overseas brokers, RBI Alert List (90+ names, not exhaustive), FEMA Section 13 penalty, legal NSE/BSE currency derivatives (USDINR, EURINR, GBPINR, JPYINR, EURUSD, GBPUSD, USDJPY); 4 steps and a free checker for any trading app.', 1)
print('llms', rw('llms.txt', ll))

def bv(s):
    if P in s: return s
    k = '- YouTube: https://youtu.be/J5AKNtGME30\n'
    blk = ('\nQ: is forex legal video | is forex legal in pakistan | is forex legal in india | forex pakistan mein legal hai | forex india mein legal hai ya nahi | forex legal hai ya illegal | state bank forex circular | rbi alert list forex | pmex legal\n'
           'A: Is par hamara free lesson hai: **Is Forex Trading Legal in Pakistan & India? | Trading Laws Explained | Lesson 4.5**\n'
           'State Bank, SECP, RBI aur SEBI ke apne alfaaz mein: Pakistan mein regulated raasta PMEX hai, India mein NSE/BSE. Offshore broker ko paisa bhejna dono mulkon mein mana hai. Yeh sirf maloomat hai, qanooni mashwara nahi.\n'
           'Is mein: SBP circular 2022, RBI Alert List, FEMA penalty, App check karne ke 4 steps.\n'
           f'- Video + mukammal notes: [Is forex legal in Pakistan and India?]({U})\n'
           f'- YouTube: https://youtu.be/{VID}\n')
    assert k in s
    return s.replace(k, k + blk, 1)
print('bot videos', rw('qft-bot-videos.txt', bv))

def ba(s):
    if P in s: return s
    m = re.search(r'VIDEO: ' + re.escape(P1) + r'[^\n]*\n', s); assert m
    return s[:m.end()] + f'VIDEO: {P} | https://youtu.be/{VID} | Is Forex Trading Legal in Pakistan & India? | Trading Laws Explained in Urdu/Hindi | Lesson 4.5\n' + s[m.end():]
print('bot answers', rw('qft-bot-answers.txt', ba))
