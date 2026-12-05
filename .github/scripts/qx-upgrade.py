#!/usr/bin/env python3
"""Upgrade 'crawled - not indexed' pages (5 Dec 2026): quick answer, interactive tool, self-check quiz,
extra FAQs (visible + FAQPage schema), differentiation note, optional new title, dateModified. Idempotent."""
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qx_content import P

MOD = "2026-12-05T16:00:00+05:00"
HEAD = '<link rel="stylesheet" href="qx-tools.css?v=1">\n<script src="qx-tools.js?v=1" defer></script>\n'
E = lambda s: html.escape(s, quote=False)


def add_faq_schema(s, faqs):
    def fix(m):
        raw = m.group(1)
        try:
            data = json.loads(raw)
        except Exception:
            return m.group(0)
        changed = [False]

        def walk(o):
            if isinstance(o, dict):
                if o.get("@type") == "FAQPage" and isinstance(o.get("mainEntity"), list):
                    have = {q.get("name") for q in o["mainEntity"]}
                    for q, a in faqs:
                        if q not in have:
                            o["mainEntity"].append({"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}})
                            changed[0] = True
                for k in ("dateModified",):
                    if k in o and o[k] != MOD:
                        o[k] = MOD; changed[0] = True
                for v in o.values():
                    walk(v)
            elif isinstance(o, list):
                for v in o:
                    walk(v)
        walk(data)
        if not changed[0]:
            return m.group(0)
        return m.group(0).replace(raw, json.dumps(data, ensure_ascii=False))
    return re.sub(r'<script type="application/ld\+json">(.*?)</script>', fix, s, flags=re.S)


def upgrade(slug):
    p = slug + ".html"
    s = open(p, encoding="utf-8").read()
    o = s
    c = P[slug]
    if "qx-tools.css" not in s:
        s = s.replace("</head>", HEAD + "</head>", 1)

    # 1) quick answer (+ how this page differs)
    if 'class="qx-quick"' not in s:
        has_quick = "Quick answer" in s
        inner = '<b class="qx-k">' + ("How this page differs" if has_quick else "Quick answer") + "</b>"
        if not has_quick:
            inner += "<p>" + E(c["quick"]) + "</p>"
        if c.get("diff"):
            inner += '<p class="qx-diff">' + c["diff"] + "</p>"
        box = '<div class="qx-quick">' + inner + "</div>\n"
        m = re.search(r'<div class="qa-q">.*?</div>\s*', s, re.S)
        if m:
            s = s[:m.end()] + box + s[m.end():]
        else:
            s = s.replace('<article class="ls-art">', '<article class="ls-art">\n    ' + box, 1)

    # 2) tool + quiz, before the Roman Urdu summary (or the FAQ)
    if 'class="qx-tool"' not in s:
        quiz = "".join("<li><p>" + E(q) + "</p><details><summary>Show answer</summary><p>" + E(a) + "</p></details></li>" for q, a in c["quiz"])
        block = ('<section class="qx-box"><h2>' + E(c["th"]) + "</h2><p>" + E(c["tp"]) + '</p><div class="qx-tool" data-tool="' + c["tool"] +
                 '"><noscript>This calculator needs JavaScript.</noscript></div></section>\n'
                 '    <section class="qx-box qx-quiz"><h2>Test yourself: 4 quick questions</h2><ol>' + quiz + "</ol></section>\n    ")
        anchor = '<div class="urdu">' if '<div class="urdu">' in s else '<div class="ls-faq">'
        s = s.replace(anchor, block + anchor, 1)

    # 3) extra FAQs: visible + schema
    vis = "".join("<details><summary>" + E(q) + "</summary><p>" + E(a) + "</p></details>" for q, a in c["faq"] if E(q) not in s)
    if vis:
        s = re.sub(r'(<div class="ls-faq"><h2>[^<]*</h2>)', lambda m: m.group(1) + vis, s, count=1)
    s = add_faq_schema(s, c["faq"])

    # 4) new title where the lesson competed with an older guide
    if c.get("newtitle"):
        nt = E(c["newtitle"])
        s = re.sub(r"<title>.*?</title>", "<title>" + nt + "</title>", s, count=1)
        s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + nt.replace('"', "&quot;"), s, count=1)
        s = re.sub(r'(<meta name="twitter:title" content=")[^"]*', lambda m: m.group(1) + nt.replace('"', "&quot;"), s, count=1)

    # 5) modified date (schema handled above), meta tag and visible note
    s = re.sub(r'(<meta property="article:modified_time" content=")[^"]*', lambda m: m.group(1) + MOD, s)
    if "Updated 5 Dec 2026" not in s:
        s = re.sub(r'(<div class="ls-meta">)([^<]*)', lambda m: m.group(1) + m.group(2).rstrip() + " · Updated 5 Dec 2026", s, count=1)

    if s != o:
        open(p, "w", encoding="utf-8").write(s)
    print(p, "changed" if s != o else "unchanged")


if __name__ == "__main__":
    for slug in (sys.argv[1:] or list(P)):
        upgrade(slug)
