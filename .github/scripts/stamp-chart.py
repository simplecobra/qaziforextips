#!/usr/bin/env python3
"""Writes the real SHA-256 (first 16 hex) of the heavy chart files into the pages that load them (?h=...).
sw.js keeps a copy of such a file only when its content matches this hash, so an old version can never be kept under a new address."""
import hashlib, re, sys
FILES = ["qft-live-chart.min.js", "lightweight-charts-5.3.0.js"]
PAGES = ["chart.html", "live-chart-embed.html"]
changed = False
for page in PAGES:
    s = o = open(page, encoding="utf8", newline="").read()
    for f in FILES:
        h = hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]
        def fix(m):
            q = [x for x in (m.group(2) or "").lstrip("?").split("&") if x and not x.startswith("h=")]
            return m.group(1) + "?" + "&".join(q + ["h=" + h]) + '"'
        s, n = re.subn(r'(<script src="/?' + re.escape(f) + r')(\?[^"]*)?"', fix, s)
        if n != 1: sys.exit(f"{page}: {f} found {n} times")
    if s != o:
        open(page, "w", encoding="utf8", newline="").write(s); changed = True; print("stamped", page)
print("changed" if changed else "already right")
