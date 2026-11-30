#!/usr/bin/env python3
"""Refreshes data/crypto-pairs.json for the Live Market chart (xauusd-live-chart.html).
Every Binance spot /USDT pair that is trading, sorted by 24h volume, with price decimals.
Stablecoins, gold tokens and tokenized stocks (2-decimal tickers ending in B, e.g. NVDAB) are left out.
If Binance cannot be reached the old file is kept."""
import json, re, sys, urllib.request, datetime
HOSTS = ["https://data-api.binance.vision", "https://api.binance.com"]
SKIP = {"USDC", "FDUSD", "TUSD", "USDP", "DAI", "EUR", "EURI", "USD1", "XUSD", "BFUSD", "RLUSD", "U", "AEUR",
        "PAXG", "XAUT", "USDE", "RWUSD", "USDS", "FRAX", "WBETH", "BNSOL", "WBTC"}
def get(path):
    for h in HOSTS:
        try:
            with urllib.request.urlopen(urllib.request.Request(h + path, headers={"User-Agent": "qft-site"}), timeout=30) as r:
                return json.load(r)
        except Exception as e:
            print("fail", h, e, file=sys.stderr)
    return None
ex, tk = get("/api/v3/exchangeInfo?permissions=SPOT"), get("/api/v3/ticker/24hr?type=MINI")
if not ex or not tk:
    print("Binance not reachable; keeping old list"); sys.exit(0)
vol = {t["symbol"]: float(t.get("quoteVolume") or 0) for t in tk}
def dec(s):
    f = next((f for f in s["filters"] if f["filterType"] == "PRICE_FILTER"), None)
    t = (f["tickSize"] if f else "0.01").rstrip("0")
    return len(t.split(".")[1]) if "." in t else 0
rows = []
for s in ex["symbols"]:
    b = s["baseAsset"]
    if s["status"] != "TRADING" or s["quoteAsset"] != "USDT" or b in SKIP or not re.fullmatch(r"[A-Z0-9]+", b): continue
    d = dec(s)
    if d == 2 and b.endswith("B") and b != "BNB": continue  # tokenized stocks / ETFs
    rows.append((b, d, vol.get(s["symbol"], 0)))
rows.sort(key=lambda r: -r[2])
if len(rows) < 150:
    print("Too few pairs (%d); keeping old list" % len(rows)); sys.exit(0)
out = {"updated": datetime.date.today().isoformat(),
       "source": "Binance spot USDT pairs, sorted by 24h volume; stablecoins and tokenized stocks removed",
       "pairs": [[b, d] for b, d, _ in rows]}
open("data/crypto-pairs.json", "w").write(json.dumps(out, separators=(",", ":")))
print("pairs:", len(rows))
