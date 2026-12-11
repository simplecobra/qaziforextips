#!/usr/bin/env python3
"""Sitewide links to the 'best forex mentor / group / course in Pakistan' pages.

Run on every push (theme workflow), so pages made later by any builder get them too:
1. Footer: a <!--MENTOR--> line before the <!--SOCIAL--> line.
2. Author box (section id="author"): two more links in its link row.
Safe to run many times: the footer block is replaced, author links are added only once.
"""
import glob, re

FOOTER = ('<!--MENTOR--><p class="legal" style="font-size:13px;color:var(--muted);margin-top:6px">'
          'Learn with Dr. Qazi Abdul Basit: '
          '<a href="best-forex-mentor-pakistan.html" style="color:inherit">Best forex mentor in Pakistan</a> · '
          '<a href="forex-group-pakistan.html" style="color:inherit">Best forex group in Pakistan</a> · '
          '<a href="free-forex-course-price-action-batch.html" style="color:inherit">Best free forex course in Pakistan</a> · '
          '<a href="forex-basics-course.html" style="color:inherit">Forex course for beginners in Urdu</a>'
          '</p><!--/MENTOR-->')

AUTHOR_LINKS = (' · <a href="best-forex-mentor-pakistan.html">Best forex mentor in Pakistan: 7 checks</a>'
                ' · <a href="forex-group-pakistan.html">Free forex group in Pakistan</a>')

def apply(html):
    out = html
    if '<footer' in out:
        out = re.sub(r'<!--MENTOR-->.*?<!--/MENTOR-->', '', out, flags=re.S)
        if '<!--SOCIAL-->' in out:
            out = out.replace('<!--SOCIAL-->', FOOTER + '<!--SOCIAL-->', 1)
        else:
            m = re.search(r'</div>\s*</footer>', out)
            if m:
                out = out[:m.start()] + FOOTER + out[m.start():]
    m = re.search(r'(<section[^>]*id="author"[\s\S]*?<p class="au-ln">)([\s\S]*?)(</p>)', out)
    if m and 'best-forex-mentor-pakistan.html' not in m.group(2):
        out = out[:m.end(2)] + AUTHOR_LINKS + out[m.end(2):]
    return out

changed = 0
for f in sorted(glob.glob('*.html')):
    if f.startswith(('academy-admin', '404')):
        continue
    s = open(f, encoding='utf-8').read()
    n = apply(s)
    if n != s:
        open(f, 'w', encoding='utf-8').write(n)
        changed += 1
print('mentor links updated on', changed, 'pages')
