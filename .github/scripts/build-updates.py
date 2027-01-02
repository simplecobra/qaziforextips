#!/usr/bin/env python3
"""Live chart updates (2 Jan 2027). One list, three places:
     data/chart-updates.json  ->  qft-whatsnew.js (newest 10, the panel on the chart)
                              ->  live-chart-updates.html (every update, ready in the HTML so Google can read it)
                              ->  qft-live-chart.js (WNT = time of the newest update: red dot + address of the panel file)
   New update: add it on top of data/chart-updates.json
     t = time of release (epoch seconds), k = new | improved | fixed, h/d = English title/text, hu/du = Urdu (starts with an Urdu word),
     go = "Try it" (ind:<key>, replay, alerts, layout, community, news, analysis), p = guide page.  Only changes a student can see or use.
   Then run this script, build the chart (build-chart.mjs, stamp-chart.py) and minify:  npx terser qft-whatsnew.js -c -m -o qft-whatsnew.min.js"""
import datetime as D, html, json, re
E = html.escape; Z = D.timezone(D.timedelta(hours=5)); rd = lambda f: open(f, encoding="utf8", newline="").read()
def wr(f, s):
    if rd(f) != s: open(f, "w", encoding="utf8", newline="").write(s); print("wrote", f)
def sub1(a, b, s):
    s, n = re.subn(a, lambda m: b, s, flags=re.S); assert n == 1, (n, a); return s
U = json.load(open("data/chart-updates.json", encoding="utf8")); T = [x["t"] for x in U]; assert T == sorted(set(T), reverse=True), "newest first, every time once"
for x in U: assert x["k"] in ("new", "improved", "fixed") and re.match("[\u0600-\u06ff]", x["hu"]) and re.match("[\u0600-\u06ff]", x["du"]), x["h"]
s = rd("qft-whatsnew.js"); s = sub1(r"/\*LIST\*/.*?/\*END\*/", "/*LIST*/" + json.dumps(U[:10], ensure_ascii=False, separators=(",", ":")) + "/*END*/", s); wr("qft-whatsnew.js", sub1(r"/\*COUNT\*/.*?/\*END\*/", "/*COUNT*/" + str(len(U)) + "/*END*/", s))
wr("qft-live-chart.js", sub1(r"var WNT = \d+,", "var WNT = %d," % T[0], rd("qft-live-chart.js")))
NM = {"new": "New", "improved": "Improved", "fixed": "Fixed"}; out = []; month = day = ""
for x in U:
    d = D.datetime.fromtimestamp(x["t"], Z); m = d.strftime("%B %Y"); dd = d.strftime("%Y-%m-%d")
    if m != month: out.append(("</ol></section>" if month else "") + '<section class="lu-m"><h2>' + m + '</h2><ol>'); month = m
    g = x.get("go", ""); u = "chart.html?" + ("symbol=XAUUSDSPOT&tf=15m&ind=" + g[4:] if g.startswith("ind:") else "go=" + g)
    a = ('<a class="lu-try" href="%s">Try it on the chart</a>' % E(u) if g else "") + ('<a href="%s">Read the guide</a>' % E(x["p"]) if x.get("p") else "")
    when = d.strftime("%-d %b %Y")
    out.append('<li id="u%d" data-k="%s"><div class="lu-w">%s<time datetime="%s">%s</time></div><article><span class="lu-k %s">%s</span><h3>%s</h3><p>%s</p>%s</article></li>' % (x["t"], x["k"], "<b>" + when + "</b>" if dd != day else '<b class="same">' + when + "</b>", d.isoformat(), d.strftime("%H:%M"), x["k"], NM[x["k"]], E(x["h"], False), E(x["d"], False), '<div class="lu-a">' + a + "</div>" if a else "")); day = dd
P = "live-chart-updates.html"; n = D.datetime.fromtimestamp(T[0], Z); s = rd(P)
s = sub1(r"<!--LU-->.*?<!--/LU-->", "<!--LU-->" + "\n".join(out) + "</ol></section><!--/LU-->", s); s = sub1(r"<!--LUN-->.*?<!--/LUN-->", "<!--LUN-->%d updates since 30 November 2026. Last one: %s.<!--/LUN-->" % (len(U), n.strftime("%-d %B %Y")), s)
s = sub1(r'"dateModified": "[^"]*"', '"dateModified": "' + n.isoformat() + '"', s); wr(P, s)
m = rd("sitemap.xml"); wr("sitemap.xml", sub1(r"(?<=live-chart-updates\.html</loc><lastmod>)[^<]*", n.strftime("%Y-%m-%d"), m)); print(len(U), "updates")
