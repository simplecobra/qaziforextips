#!/usr/bin/env python3
"""Refreshes data/crypto-pairs.json for the Live Market chart (xauusd-live-chart.html).
Every Binance spot /USDT pair that is trading, sorted by 24h volume, with price decimals.
Stablecoins, gold tokens and tokenized stocks (2-decimal tickers ending in B, e.g. NVDAB) are left out.
"btc": a few big coins priced in Bitcoin (ETH/BTC ...).
"fut" (28 Dec 2026): coins that Binance has only as a USDT perpetual (Monero, Kaspa ...). Their API does not answer GitHub's servers, so this part reads
Binance's public data archive (data.binance.vision): traded for more than 30 days, average turnover of the last 3 days above $1M (a coin already on the
list stays until it falls below $300K). The archive does not say what is a coin and what is a stock, so a new name is accepted only if it is also a spot
coin on Gate.io and is not in NOT_COIN (every non-coin contract on 28 Dec 2026).
If Binance cannot be reached the old file is kept."""
import json, re, sys, urllib.request, urllib.error, datetime, io, zipfile, time
from concurrent.futures import ThreadPoolExecutor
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
    if d == 2 and b.endswith("B") and b not in ("BNB", "TRB"): continue  # tokenized stocks / ETFs
    rows.append((b, d, vol.get(s["symbol"], 0)))
rows.sort(key=lambda r: -r[2])
if len(rows) < 150:
    print("Too few pairs (%d); keeping old list" % len(rows)); sys.exit(0)
old = {}
try: old = json.load(open("data/crypto-pairs.json"))
except Exception: pass

BTCQ = ["ETH", "SOL", "BNB", "XRP", "ADA", "DOGE", "TRX", "LTC", "SUI", "ZEC"]
bq = {s["baseAsset"]: dec(s) for s in ex["symbols"] if s["quoteAsset"] == "BTC" and s["status"] == "TRADING"}
btc = [[b, bq[b]] for b in BTCQ if b in bq]

NOT_COIN = set("""AAOI AAPL ABBV ACN ADBE AGPU AKAM ALAB ALL AMAT AMC AMD AMDL AMGN AMZN ANDD ANET ANT ANUU APLD APP ARM ARTY ASE ASML ASTS AVGO AXTI BABA BAC BBX BE BITO BMNR BNC BOT BRKB BSP BTCDOM BWET BX BYD BZ CAT CBRS CCJ CEG CIEN CL COHR COIN COPPER COST CRCL CRDO CRM CRML CRWD CRWV CSCO CSOPSAMSUNG2L CSOPSKHYNIX2L CVNA CXMT CYPH DAMD DDOG DELL DIS DJT DKNG DRAM EBAY EIDO EQT ETN EWJ EWT EWY EWZ EWZS FLEX FLNC FOXCONN FRHC FTNT FWDI GDX GEV GIGADEV GLW GME GOOGL GPRO GS GTLB HANMI HD HIMS HK0625 HK0700 HK0992 HK1810 HK1888 HOOD HPE HUT HYUNDAI IBIT IBKR IBM IGV INTC INTW IONQ IREN IVV IWM JD JNJ JPM KLAC KO KODEX200 KORU KSTR KUAISHOU LGELECTRONICS LITE LLY
LRCX LYTE MARA MCD MDB MDT MEDIATEK MEITUAN MELI META MINIMAX MOONSHOT MP MRK MRNA MRVL MSFT MSTR MSTU MU MUU MVLL NATGAS NAVER NBIS NET NFLX NIO NKE NOK NOW NU NVD NVDA NVDL NVO OKLO ONDS OPENAI ORCL OURA OXY PANW PATH PAYP PDD PENG PFE PLTR POPMART PYPL QCOM QNTX QQQ RAM RBLX RDDT RDW RIVN RKLB RUM SAMSUNG SAMSUNGEM SECZ SHAZ SHOP SKDD SKHY SKHYNIX SKUU SMCI SMH SMR SNDK SNOW SNPS SNXX SOFI SONY SOXL SOXS SOXX SPCX SPY SQQQ STM STRC STXX TBT TEAM TEM TENCENT TER TMF TQQQ TSLA TSLL TSM TSMC TTWO TWST TXN TZA UBER UNH UNITREE URNM USAR USDBRL USDEX UVXY V VKTX VRT VST WDC WEN WMT XAG XAU XBI XIAOMI XLE XOM XPD XPT ZCSH ZHIPU ZHONGJI ZM ZS""".split())
COIN_OK = set("XMR LUNA2 DODOX RAYSOL BROCCOLIF3B BULLA TAC PLAY TRUTH 4 RIVER APR FOLKS JCT COLLECT SPORTFUN SPACE FIGHT TRIA BSB BASED BILL PHAROS ARX CAP DATAIP GRVT".split())
ARC = "https://data.binance.vision/data/futures/um/daily/klines/"
def raw(u, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "qft-site"}), timeout=30) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
        except Exception: pass
        time.sleep(1 + k)
    raise RuntimeError("no answer: " + u)
def csv(sym, tf, day):
    z = raw("%s%s/%s/%s-%s-%s.zip" % (ARC, sym, tf, sym, tf, day))
    if z is None: return None
    f = zipfile.ZipFile(io.BytesIO(z)); return [l.split(",") for l in f.read(f.namelist()[0]).decode().split() if l[0].isdigit()]
def futures():
    names, mark = [], ""
    while True:
        x = raw("https://s3-ap-northeast-1.amazonaws.com/data.binance.vision?delimiter=/&prefix=data/futures/um/daily/klines/" + ("&marker=" + mark if mark else "")).decode()
        got = re.findall(r"<Prefix>(data/futures/um/daily/klines/([^/<]+)/)</Prefix>", x); names += [g[1] for g in got]
        if "<IsTruncated>true" not in x or not got: break
        mark = got[-1][0]
    gate = {t["currency_pair"][:-5] for t in json.loads(raw("https://api.gateio.ws/api/v4/spot/tickers")) if t["currency_pair"].endswith("_USDT")}
    unit = lambda b: re.sub(r"^(1000000|1000|1M)(?=[A-Z])", "", b)
    spot, was, today = {r[0] for r in rows}, {p[0] for p in old.get("fut", [])}, datetime.date.today()
    cand = [n[:-4] for n in names if re.fullmatch(r"[A-Z0-9]+USDT", n)]
    cand = [b for b in cand if b and not ({b, unit(b)} & (spot | SKIP | NOT_COIN)) and (b in COIN_OK or b in was or unit(b) in gate)]
    day = lambda k: (today - datetime.timedelta(days=k)).isoformat()
    def look(b):
        y, last = b + "USDT", None
        q = []
        for k in range(1, 6):
            c = csv(y, "1d", day(k))
            if c: last = last or day(k); q.append(float(c[0][7]))
            if len(q) == 3: break
        if not q or csv(y, "1d", day(35)) is None: return None
        v = sum(q) / len(q)
        if v < (3e5 if b in was else 1e6): return None
        d = max(len(p.rstrip("0").split(".")[1]) if "." in p else 0 for r in csv(y, "1h", last) for p in r[1:5])
        return [b, d, v]
    with ThreadPoolExecutor(12) as ex_: res = [r for r in ex_.map(look, cand) if r]
    res.sort(key=lambda r: -r[2]); print("futures candidates", len(cand), "kept", len(res), "new", sorted({r[0] for r in res} - was)[:200], "gone", sorted(was - {r[0] for r in res}))
    return [[b, d] for b, d, _ in res]
try:
    fut = futures()
    if len(fut) < 60: raise RuntimeError("only %d futures coins" % len(fut))
except Exception as e:
    print("futures list kept as it was:", e, file=sys.stderr); sp = {r[0] for r in rows}; fut = [p for p in old.get("fut", []) if p[0] not in sp]

out = {"updated": datetime.date.today().isoformat(),
       "source": "Binance spot USDT pairs, sorted by 24h volume; stablecoins and tokenized stocks removed. btc: priced in Bitcoin. fut: only as a Binance USDT perpetual",
       "pairs": [[b, d] for b, d, _ in rows], "btc": btc, "fut": fut}
open("data/crypto-pairs.json", "w").write(json.dumps(out, separators=(",", ":")))
print("pairs:", len(rows), "btc:", len(btc), "fut:", len(fut))
