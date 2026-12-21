"""Wire Lesson 4.4 into the site: hub, sidebars, Lesson 4.3 next link, sitemap, llms.txt, chatbot files.
Run from the repo root: python3 .github/scripts/site_l44.py VID LEN DATE
"""
import re, sys, glob
VID = sys.argv[1]; LEN = sys.argv[2]; DATE = sys.argv[3]
P = 'lesson-forex-deposit-withdrawal-same-method-rule.html'; U = 'https://qaziforextips.com/' + P
NAME = 'Lesson 4.4: Forex deposit and withdrawal (Same Method Rule)'
P1 = 'lesson-forex-account-types-demo-account-kyc.html'
N1 = 'Lesson 4.3: Forex account types, demo account and KYC'
HERO = 'img/forex-basics/forex-deposit-withdrawal-same-method-rule-3d-lesson-4-4'

def rw(f, fn):
    s = open(f, encoding='utf-8').read(); t = fn(s)
    if t != s: open(f, 'w', encoding='utf-8').write(t); return 1
    return 0

def hub(s):
    if P in s: return s
    a = '"url": "https://qaziforextips.com/' + P1 + '", "name": "' + N1 + '"}'
    assert a in s
    s = s.replace(a, a + ', {"@type": "ListItem", "position": 21, "url": "' + U + '", "name": "' + NAME + '"}', 1)
    old = '<small>10:40 video + notes + cost calculator</small></span></a></div><details><summary>Coming next (1)</summary><ol start="4"><li>Deposits, withdrawals and legal position in Pakistan and India</li>'
    new = (f'<small>10:40 video + notes + cost calculator</small></span></a><a class="lnc" href="{P}"><img src="https://i.ytimg.com/vi/{VID}/mqdefault.jpg" alt="{NAME} – video thumbnail" loading="lazy" width="320" height="180"><span><b>{NAME}</b><small>{LEN} video + notes + withdrawal calculator</small></span></a></div>'
           '<details><summary>Coming next (1)</summary><ol start="5"><li>Is forex legal in Pakistan and India?</li>')
    assert old in s, 'hub card anchor'
    return s.replace(old, new, 1)
print('hub', rw('forex-basics-course.html', hub))

li = f'<li><a href="{P1}">{N1}</a></li>'
n = 0
for f in glob.glob('*.html'):
    if f == P: continue
    n += rw(f, lambda s: s.replace(li, li + f'<li><a href="{P}">{NAME}</a></li>', 1) if (li in s and f'href="{P}">' not in s) else s)
print('sidebars', n)

def l43(s):
    s = s.replace('<a class="nx" href="forex-basics-course.html"><small>Next lesson ›</small><b>Deposits, withdrawals and legal position (Lesson 4.4)</b></a>',
                  f'<a class="nx" href="{P}"><small>Next lesson ›</small><b>Forex deposit and withdrawal: Same Method Rule (Lesson 4.4)</b></a>')
    s = s.replace('<h2>Real account: KYC documents</h2>', '<h2 id="kyc">Real account: KYC documents</h2>', 1)
    a = '<h2>Your full path</h2>'
    if P not in s.split(a)[0] and a in s:
        s = s.replace(a, f'<p>KYC done? Before your first deposit, learn why withdrawals get rejected: <a href="{P}">Lesson 4.4 explains forex deposit and withdrawal and the Same Method Rule</a>, with a free withdrawal calculator and 5 account security steps.</p>\n' + a, 1)
    return s
print('l43', rw(P1, l43))

# old meta-description bug: a stray '"Not enough money".' after the text broke the attribute on a few lesson pages
def meta(s):
    head, sep, rest = s.partition('</head>')
    head = head.replace('"Not enough money".">', '">').replace('"Not enough money"."', '"')
    return head + sep + rest
fixed = sum(rw(f, meta) for f in glob.glob('lesson-*.html'))
print('meta fixes', fixed)

def sm(s):
    if P in s: return s
    e = (f'  <url><loc>{U}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority>'
         f'<image:image><image:loc>https://qaziforextips.com/{HERO}.webp</image:loc></image:image>'
         f'<image:image><image:loc>https://i.ytimg.com/vi/{VID}/maxresdefault.jpg</image:loc></image:image></url>\n')
    s = s.replace('</urlset>', e + '</urlset>')
    s = re.sub(r'(<loc>https://qaziforextips.com/forex-basics-course.html</loc><lastmod>)[^<]*', r'\g<1>' + DATE, s, 1)
    s = re.sub(r'(<loc>https://qaziforextips.com/' + re.escape(P1) + r'</loc><lastmod>)[^<]*', r'\g<1>' + DATE, s, 1)
    return s
print('sitemap', rw('sitemap.xml', sm))

def ll(s):
    if P in s: return s
    line = s[s.index('- [Lesson 4.3'):]; line = line[:line.index('\n')]
    return s.replace(line, line + f'\n- [Lesson 4.4: How to deposit and withdraw money in forex: Same Method Rule, scams and account security]({U}): deposit vs withdrawal methods (bank, card, e-wallet, crypto), payment details only from the broker\'s official site, KYC before deposit, the Same Method Rule / return to source (AML) with a $100 deposit + $50 profit example and a free withdrawal split calculator, withdrawal time and fees, USDT wrong network (TRC20 vs BEP20), 3 withdrawal scams ("come to inbox", "sell your balance", "recovery expert"), and 5 account security steps (2FA, strong password, official apps, MT5 master vs investor password, login alerts).', 1)
print('llms', rw('llms.txt', ll))

def bv(s):
    if P in s: return s
    k = '- YouTube: https://youtu.be/YRJ6z9-uS_8\n'
    blk = ('\nQ: forex deposit withdrawal video | forex withdrawal lesson | forex withdrawal kaise kare | forex se paise kaise nikale | withdrawal rejected | same method rule | forex account security 2fa\n'
           'A: Is par hamara free lesson hai: **How to Deposit & Withdraw Money in Forex | Avoid These 3 Scams! Lesson 4.4**\n'
           'Forex deposit aur withdrawal: withdrawal reject kyun hota hai, Same Method Rule ($100 deposit + $50 profit misal), USDT network ki ghalti, 3 withdrawal fraud, aur 2FA se account ki hifazat.\n'
           'Is mein: Same Method Rule, Free withdrawal calculator, 3 withdrawal scams, Account security in 5 steps.\n'
           f'- Video + mukammal notes: [Forex Deposit and Withdrawal]({U})\n'
           f'- YouTube: https://youtu.be/{VID}\n')
    assert k in s
    return s.replace(k, k + blk, 1)
print('bot videos', rw('qft-bot-videos.txt', bv))

def ba(s):
    if P in s: return s
    k = 'VIDEO: lesson-forex-account-types-demo-account-kyc.html | https://youtu.be/YRJ6z9-uS_8 | Forex Account Types Explained: Standard vs Raw Spread, Demo & KYC | Lesson 4.3\n'
    assert k in s
    return s.replace(k, k + f'VIDEO: {P} | https://youtu.be/{VID} | How to Deposit & Withdraw Money in Forex | Avoid These 3 Scams! Lesson 4.4 Urdu/Hindi\n', 1)
print('bot answers', rw('qft-bot-answers.txt', ba))
