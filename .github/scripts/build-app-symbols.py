#!/usr/bin/env python3
"""Writes data/app-symbols.json (every forex, metal, energy, index, agriculture and bond symbol of the live chart, plus coin names)
from qft-live-chart.js, so the app's Markets tab always offers the same markets as the chart. Coins themselves come from data/crypto-pairs.json."""
import json, re, sys
s = open("qft-live-chart.js", encoding="utf8").read()
a = s.index("var TVSYMS = ["); b = s.index("].map(", a)
tv = re.findall(r'\["([A-Z0-9]+)", "[^"]+", "([^"]+)", "([a-z]+)"\]', s[a:b])
n = s.index("var NAMES = {"); names = re.findall(r'(?:"([A-Z0-9]+)"|\b([A-Z0-9]+)): "([^"]+)"', s[n:s.index("};", n)])
if len(tv) < 90 or len(names) < 50: sys.exit(f"found only {len(tv)} symbols / {len(names)} names: has qft-live-chart.js changed its format?")
out = json.dumps({"symbols": [list(x) for x in tv], "coins": {x or y: z for x, y, z in names}}, ensure_ascii=False, separators=(",", ":"))
p = "data/app-symbols.json"
try: old = open(p, encoding="utf8").read()
except FileNotFoundError: old = ""
if old != out: open(p, "w", encoding="utf8").write(out)
print(len(tv), "symbols,", len(names), "coin names,", "written" if old != out else "no change")
