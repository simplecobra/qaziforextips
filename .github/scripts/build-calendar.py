#!/usr/bin/env python3
"""Forex economic calendar for qaziforextips.com (7 Dec 2026).

Fetches the free weekly economic-calendar feed (Forex Factory / Fair Economy JSON),
merges it into data/calendar.json (keeps the last 21 days so "yesterday" and
"last week" still show), adds Urdu + English names, explanations and the usual
effect on the currency and on gold, then writes everything between the
<!--CAL:...--> markers of forex-calendar.html (Urdu) and forex-calendar-en.html.

Run by .github/workflows/calendar.yml every hour. Without network it simply
re-renders the pages from data/calendar.json.
"""
import json, os, re, sys, time, urllib.request, html
from datetime import datetime, timezone, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, "data", "calendar.json")
PAGES = {"ur": os.path.join(ROOT, "forex-calendar.html"), "en": os.path.join(ROOT, "forex-calendar-en.html")}
FEEDS = ["https://nfs.faireconomy.media/ff_calendar_thisweek.json",
         "https://nfs.faireconomy.media/ff_calendar_nextweek.json"]
UA = "Mozilla/5.0 (compatible; QaziForexTipsCalendar/1.0; +https://qaziforextips.com/forex-calendar-en.html)"
PKT = timezone(timedelta(hours=5))
KEEP_DAYS = 21

# ------------------------------------------------------------------ dictionary
# order matters: first match wins. better = which way is good for the currency:
# "up" (higher than forecast = stronger currency), "down" (lower = stronger), None (speech / meeting).
CUR_UR = {"USD": "امریکی ڈالر", "EUR": "یورو", "GBP": "برطانوی پاؤنڈ", "JPY": "جاپانی ین", "AUD": "آسٹریلین ڈالر",
          "CAD": "کینیڈین ڈالر", "CHF": "سوئس فرانک", "NZD": "نیوزی لینڈ ڈالر", "CNY": "چینی یوآن", "ALL": "تمام مارکیٹس"}
CUR_EN = {"USD": "US dollar", "EUR": "Euro", "GBP": "British pound", "JPY": "Japanese yen", "AUD": "Australian dollar",
          "CAD": "Canadian dollar", "CHF": "Swiss franc", "NZD": "New Zealand dollar", "CNY": "Chinese yuan", "ALL": "All markets"}

EV = [
 ("nfp", r"non-farm employment change|non-farm payrolls|nonfarm payrolls", r"adp", "up",
  "نان فارم پے رولز (NFP)", "Non-Farm Payrolls (NFP)",
  "امریکہ میں پچھلے مہینے کتنی نئی نوکریاں بنیں، زراعت کے علاوہ۔ یہ سب سے بڑی نیوز ہے: گولڈ (XAUUSD) میں چند منٹ میں 20 سے 40 ڈالر کی موومنٹ عام ہے۔",
  "How many new US jobs were created last month outside farming. The biggest scheduled release for gold: a 20-40 dollar move in XAUUSD within minutes is common."),
 ("adp", r"adp non-farm", None, "up",
  "اے ڈی پی نوکریوں کی رپورٹ", "ADP Non-Farm Employment",
  "پرائیویٹ کمپنی ADP کی نوکریوں کی رپورٹ، NFP سے دو دن پہلے۔ NFP کا اندازہ لگانے کے لیے دیکھی جاتی ہے۔",
  "Private payroll report by ADP, two days before NFP. Traders use it as a hint for NFP."),
 ("unemp", r"unemployment rate", None, "down",
  "بے روزگاری کی شرح", "Unemployment Rate",
  "کتنے فیصد لوگ کام ڈھونڈ رہے ہیں مگر نوکری نہیں ملی۔ شرح کم آئے تو کرنسی مضبوط ہوتی ہے۔",
  "Share of people looking for work who have no job. A lower rate is good for the currency."),
 ("claims", r"unemployment claims|jobless claims|claimant count", None, "down",
  "بے روزگاری الاؤنس کی درخواستیں", "Unemployment Claims",
  "پچھلے ہفتے کتنے لوگوں نے پہلی بار بے روزگاری الاؤنس مانگا۔ ہر جمعرات آتی ہے، تعداد کم ہو تو کرنسی کے لیے اچھا ہے۔",
  "How many people filed for jobless benefits for the first time last week. Released every Thursday; a lower number is good for the currency."),
 ("ahe", r"average hourly earnings|average earnings", None, "up",
  "اوسط تنخواہ میں اضافہ", "Average Hourly Earnings",
  "تنخواہیں کتنی بڑھیں۔ تنخواہ بڑھے تو انفلیشن بڑھنے کا خدشہ، اس لیے ریٹ اونچے رہنے کی توقع اور کرنسی مضبوط۔",
  "How fast wages are rising. Faster wage growth means more inflation pressure, higher rates for longer and a stronger currency."),
 ("corecpi", r"core cpi", None, "up",
  "کور انفلیشن (Core CPI)", "Core CPI",
  "کھانے اور فیول کے علاوہ مہنگائی۔ سینٹرل بینک اسی کو سب سے زیادہ دیکھتا ہے۔ زیادہ آئے تو ریٹ کٹ دور ہو جاتا ہے۔",
  "Inflation without food and energy, the measure central banks watch most. A higher number pushes rate cuts further away."),
 ("cpi", r"\bcpi\b|consumer price index|inflation rate", None, "up",
  "انفلیشن / مہنگائی (CPI)", "Consumer Price Index (CPI)",
  "عام چیزوں کی قیمتیں کتنی بڑھیں۔ مہنگائی زیادہ آئے تو سینٹرل بینک ریٹ اونچا رکھتا ہے اور کرنسی مضبوط ہوتی ہے۔",
  "How much everyday prices rose. Higher inflation keeps the central bank's rate high and supports the currency."),
 ("pce", r"pce price index", None, "up",
  "پی سی ای انفلیشن (فیڈ کی پسندیدہ)", "Core PCE Price Index",
  "فیڈ کا اپنا پسندیدہ انفلیشن پیمانہ۔ زیادہ آئے تو ڈالر مضبوط اور گولڈ پر دباؤ۔",
  "The Fed's preferred inflation gauge. Higher means a stronger dollar and pressure on gold."),
 ("ppi", r"\bppi\b|producer price", None, "up",
  "پروڈیوسر پرائس انڈیکس (PPI)", "Producer Price Index (PPI)",
  "فیکٹریوں اور کمپنیوں کی قیمتیں۔ یہ بعد میں عام مہنگائی (CPI) میں آتی ہیں۔",
  "Prices that producers charge. They tend to pass into consumer inflation later."),
 ("rate", r"federal funds rate|main refinancing rate|official bank rate|policy rate|cash rate|overnight rate|official cash rate|interest rate decision|deposit facility rate|bank rate", None, "up",
  "انٹرسٹ ریٹ کا فیصلہ", "Interest Rate Decision",
  "سینٹرل بینک کا ریٹ کا فیصلہ۔ ریٹ بڑھے یا توقع سے کم کٹ ہو تو کرنسی مضبوط ہوتی ہے۔ اصل موومنٹ اکثر ساتھ آنے والے بیان اور پریس کانفرنس سے آتی ہے۔",
  "The central bank's interest-rate decision. A hike, or a smaller cut than expected, strengthens the currency. The bigger move often comes from the statement and press conference that follow."),
 ("fomc", r"fomc|monetary policy statement|monetary policy assessment|policy assessment|press conference|meeting minutes|monetary policy summary|rate statement", None, None,
  "سینٹرل بینک کا بیان / پریس کانفرنس", "Central bank statement / press conference",
  "ریٹ کے فیصلے کے بعد بینک بتاتا ہے کہ آگے کیا کرے گا۔ اس میں کوئی نمبر نہیں ہوتا، اس لیے مارکیٹ الفاظ پر دونوں طرف تیز موومنٹ کر سکتی ہے۔",
  "After the rate decision the bank explains what it plans next. There is no number, so the market can whip both ways on the wording."),
 ("speech", r"speaks|testifies|testimony|speech", None, None,
  "سینٹرل بینک عہدیدار کی تقریر", "Central bank official speaks",
  "گورنر یا بڑے عہدیدار کی تقریر۔ اگر ریٹ کے بارے میں نیا اشارہ دیں تو مارکیٹ تیز چل سکتی ہے۔",
  "A speech by a governor or senior official. If it hints at a new rate path the market can move fast."),
 ("gdp", r"\bgdp\b|gross domestic product", None, "up",
  "جی ڈی پی (معیشت کی گروتھ)", "GDP (economic growth)",
  "ملک کی پوری معیشت کتنی بڑھی۔ گروتھ زیادہ ہو تو کرنسی مضبوط۔",
  "How fast the whole economy grew. Stronger growth supports the currency."),
 ("retail", r"retail sales", None, "up",
  "ریٹیل سیلز (دکانوں کی سیل)", "Retail Sales",
  "لوگوں نے دکانوں پر کتنی خریداری کی۔ خریداری زیادہ ہو تو معیشت مضبوط اور کرنسی اوپر۔",
  "How much consumers spent in shops. More spending means a stronger economy and currency."),
 ("ism", r"ism manufacturing|ism services|ism non-manufacturing", None, "up",
  "آئی ایس ایم پی ایم آئی", "ISM PMI",
  "امریکی کمپنیوں کے پرچیزنگ مینیجرز کا سروے۔ 50 سے اوپر مطلب بزنس بڑھ رہا ہے، نیچے مطلب سست۔",
  "Survey of US purchasing managers. Above 50 means business is expanding, below 50 means it is shrinking."),
 ("pmi", r"\bpmi\b", None, "up",
  "پی ایم آئی (بزنس سروے)", "PMI (business survey)",
  "کمپنیوں کا سروے۔ 50 سے اوپر مطلب گروتھ، 50 سے نیچے مطلب سست روی۔",
  "Business survey. Above 50 means growth, below 50 means contraction."),
 ("jolts", r"jolts", None, "up",
  "جولٹس خالی نوکریاں", "JOLTS Job Openings",
  "امریکہ میں کتنی نوکریاں خالی ہیں۔ زیادہ ہوں تو جاب مارکیٹ مضبوط۔",
  "How many US jobs are open. More openings means a strong job market."),
 ("sentiment", r"consumer sentiment|consumer confidence", None, "up",
  "صارفین کا اعتماد", "Consumer Confidence / Sentiment",
  "لوگ معیشت کے بارے میں کتنے پرامید ہیں۔ اعتماد زیادہ ہو تو آگے خرچ زیادہ ہوتا ہے۔",
  "How optimistic consumers feel. Higher confidence usually means more spending ahead."),
 ("durable", r"durable goods", None, "up",
  "ڈیوریبل گڈز آرڈرز", "Durable Goods Orders",
  "مہنگی اور لمبا چلنے والی چیزوں (مشینیں، گاڑیاں) کے آرڈر۔ زیادہ ہوں تو بزنس پرامید ہے۔",
  "Orders for long-lasting goods such as machines and cars. Higher orders show business confidence."),
 ("mfg", r"empire state|philly fed|manufacturing index", None, "up",
  "مینوفیکچرنگ سروے", "Manufacturing survey",
  "فیکٹریوں کا علاقائی سروے۔ زیرو سے اوپر مطلب بہتری۔",
  "Regional factory survey. Above zero means improving conditions."),
 ("employ", r"employment change", None, "up",
  "نوکریوں میں تبدیلی", "Employment Change",
  "اس ملک میں کتنی نئی نوکریاں بنیں۔ زیادہ ہوں تو کرنسی مضبوط۔",
  "How many jobs that country added. More jobs support the currency."),
 ("trade", r"trade balance|current account", None, "up",
  "تجارتی توازن", "Trade Balance",
  "ایکسپورٹ اور امپورٹ کا فرق۔ عام طور پر چھوٹی موومنٹ۔",
  "Exports minus imports. Usually a small mover."),
 ("oil", r"crude oil inventories|natural gas storage", None, None,
  "تیل کے ذخائر", "Crude Oil Inventories",
  "امریکہ میں تیل کے ذخیرے۔ آئل اور کینیڈین ڈالر (USD/CAD) پر اثر، گولڈ پر کم۔",
  "US oil stockpiles. Moves oil and the Canadian dollar (USD/CAD) more than gold."),
 ("auction", r"bond auction|note auction", None, None,
  "بانڈ آکشن", "Bond auction",
  "حکومتی بانڈز کی نیلامی۔ زیادہ تر چھوٹی موومنٹ۔",
  "Government bond sale. Usually a small mover."),
 ("holiday", r"bank holiday|holiday", None, None,
  "بینک ہالیڈے (چھٹی)", "Bank Holiday",
  "اس ملک کی مارکیٹ بند ہے۔ لیکویڈیٹی کم، سپریڈ زیادہ اور مارکیٹ عجیب حرکت کر سکتی ہے۔",
  "That country's banks are closed. Thin liquidity, wider spreads and odd moves are possible."),
]
EV_RX = [(k, re.compile(rx, re.I), re.compile(nx, re.I) if nx else None, b, nu, ne, wu, we) for k, rx, nx, b, nu, ne, wu, we in EV]


def classify(title):
    for k, rx, nx, b, nu, ne, wu, we in EV_RX:
        if rx.search(title) and not (nx and nx.search(title)):
            return k
    return ""


def info_for(k, cur):
    for kk, rx, nx, b, nu, ne, wu, we in EV_RX:
        if kk != k:
            continue
        cu, ce = CUR_UR.get(cur, cur), CUR_EN.get(cur, cur)
        if b == "up":
            eu = "ایکچوئل، فورکاسٹ سے زیادہ آئے تو %s (%s) عموماً مضبوط، کم آئے تو کمزور۔" % (cu, cur)
            ee = "Actual above forecast is usually good for the %s (%s); below forecast is bad for it." % (ce, cur)
        elif b == "down":
            eu = "ایکچوئل، فورکاسٹ سے کم آئے تو %s (%s) عموماً مضبوط، زیادہ آئے تو کمزور۔" % (cu, cur)
            ee = "Actual below forecast is usually good for the %s (%s); above forecast is bad for it." % (ce, cur)
        else:
            eu = "اس میں نمبر نہیں، الفاظ اہم ہیں: ریٹ اونچے رکھنے کا اشارہ (Hawkish) کرنسی کو مضبوط، ریٹ کٹ کا اشارہ (Dovish) کمزور کرتا ہے۔" if k in ("fomc", "speech") else ""
            ee = "No number here, the wording matters: a hawkish tone (rates stay high) lifts the currency, a dovish tone (cuts ahead) weakens it." if k in ("fomc", "speech") else ""
        gu = ge = ""
        if cur == "USD" and k not in ("oil", "auction", "trade"):
            if b == "up":
                gu = "گولڈ (XAUUSD): ڈالر مضبوط ہو تو گولڈ عموماً نیچے، ڈالر کمزور ہو تو گولڈ اوپر جاتا ہے۔"
                ge = "Gold (XAUUSD): a stronger dollar usually pushes gold down, a weaker dollar lifts it."
            elif b == "down":
                gu = "گولڈ (XAUUSD): یہ نمبر کم آئے تو ڈالر مضبوط اور گولڈ عموماً نیچے، زیادہ آئے تو گولڈ اوپر۔"
                ge = "Gold (XAUUSD): a lower number means a stronger dollar and usually lower gold; a higher number lifts gold."
            elif k in ("fomc", "speech"):
                gu = "گولڈ (XAUUSD): Hawkish بیان پر گولڈ عموماً نیچے، Dovish پر اوپر۔ پہلی موومنٹ اکثر جھوٹی ہوتی ہے۔"
                ge = "Gold (XAUUSD): hawkish words usually push gold down, dovish words lift it. The first spike is often fake."
            elif k == "holiday":
                gu = "گولڈ (XAUUSD): امریکی چھٹی میں والیوم بہت کم ہوتا ہے، بڑی ٹریڈ سے پرہیز کریں۔"
                ge = "Gold (XAUUSD): US holiday volume is very thin, avoid big positions."
        bb = {"up": 1, "down": -1}.get(b, 0)
        return {"ur": {"n": nu, "w": wu, "e": eu, "g": gu, "b": bb}, "en": {"n": ne, "w": we, "e": ee, "g": ge, "b": bb}}
    return None


# ------------------------------------------------------------------ data
def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def norm_impact(s):
    s = (s or "").strip().lower()
    return {"high": "H", "medium": "M", "low": "L", "holiday": "X", "non-economic": "N"}.get(s, "L")


def parse_ts(s):
    try:
        return int(datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp())
    except Exception:
        return None


def load():
    try:
        with open(DATA, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {"updated": 0, "events": []}


def merge(old, feed_rows):
    ev = {}
    for e in old.get("events", []):
        ev[e["id"]] = e
    for r in feed_rows:
        t = parse_ts(r.get("date", ""))
        if t is None:
            continue
        title = (r.get("title") or "").strip()
        cur = (r.get("country") or "").strip().upper()
        if not title or not cur:
            continue
        iid = "%s|%s|%s" % (cur, title, datetime.fromtimestamp(t, timezone.utc).strftime("%Y-%m-%d"))
        e = ev.get(iid, {})
        e.update({"id": iid, "t": t, "c": cur, "i": norm_impact(r.get("impact")), "n": title,
                  "f": (r.get("forecast") or "").strip(), "p": (r.get("previous") or "").strip()})
        a = (r.get("actual") or "").strip() if isinstance(r.get("actual"), str) else ""
        if a:
            e["a"] = a
        # whole-day items (holidays) come at 00:00 local; mark them
        e["d"] = 1 if r.get("impact", "").lower() == "holiday" else 0
        e["k"] = classify(title)
        ev[iid] = e
    cut = int(time.time()) - KEEP_DAYS * 86400
    out = sorted((e for e in ev.values() if e["t"] >= cut), key=lambda e: (e["t"], "HMLXN".find(e["i"]), e["c"]))
    return out


# ------------------------------------------------------------------ official US actuals (FRED: BLS / BEA / DOL / Fed)
# The free calendar feed has no "actual" numbers, so for the US releases that move gold most we read the
# official figure from FRED's public CSV (no key) once it is published, and write it in the same style as the feed.
FRED = [
    (r"^non-farm employment change$", "PAYEMS", "chgK", "month"),
    (r"^unemployment rate$", "UNRATE", "lvl1", "month"),
    (r"^average hourly earnings m/m$", "CES0500000003", "mom", "month"),
    (r"^cpi m/m$", "CPIAUCSL", "mom", "month"),
    (r"^cpi y/y$", "CPIAUCNS", "yoy", "month"),
    (r"^core cpi m/m$", "CPILFESL", "mom", "month"),
    (r"^core cpi y/y$", "CPILFENS", "yoy", "month"),
    (r"^core pce price index m/m$", "PCEPILFE", "mom", "month"),
    (r"^core pce price index y/y$", "PCEPILFE", "yoy", "month"),
    (r"^ppi m/m$", "PPIFIS", "mom", "month"),
    (r"^unemployment claims$", "ICSA", "claims", "week"),
    (r"^retail sales m/m$", "RSAFS", "mom", "month"),
    (r"^core retail sales m/m$", "RSFSXMV", "mom", "month"),
    (r"^(advance|prelim|final) gdp q/q$", "A191RL1Q225SBEA", "lvl1", "quarter"),
    (r"^federal funds rate$", "DFEDTARU", "rate2", "day"),
]
FRED_RX = [(re.compile(a, re.I), b, c, d) for a, b, c, d in FRED]


def fred_series(sid, cache):
    if sid in cache:
        return cache[sid]
    start = (datetime.now(timezone.utc) - timedelta(days=500)).strftime("%Y-%m-%d")
    url = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=%s&cosd=%s" % (sid, start)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    rows = []
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            for line in r.read().decode("utf-8").strip().splitlines()[1:]:
                d, _, v = line.partition(",")
                try:
                    rows.append((datetime.strptime(d, "%Y-%m-%d").date(), float(v)))
                except ValueError:
                    pass
    except Exception as ex:
        print("fred failed:", sid, ex)
    cache[sid] = rows
    return rows


def fred_value(rows, kind):
    if len(rows) < 2:
        return None
    d, v = rows[-1]
    if kind == "chgK":
        return "%dK" % round(v - rows[-2][1])
    if kind == "lvl1":
        return "%.1f%%" % v
    if kind == "rate2":
        return "%.2f%%" % v
    if kind == "claims":
        return "%dK" % round(v / 1000.0)
    if kind == "mom":
        return "%.1f%%" % ((v / rows[-2][1] - 1) * 100)
    if kind == "yoy":
        prev = [x for x in rows if x[0].year == d.year - 1 and x[0].month == d.month]
        return "%.1f%%" % ((v / prev[0][1] - 1) * 100) if prev else None
    return None


def ref_ok(obs, ev_date, ref):
    if ref == "month":
        m = ev_date.month - 1 or 12
        y = ev_date.year if ev_date.month > 1 else ev_date.year - 1
        return obs.year == y and obs.month == m
    if ref == "week":
        return 3 <= (ev_date - obs).days <= 9
    if ref == "quarter":
        return 30 <= (ev_date - obs).days <= 200
    if ref == "day":
        return obs >= ev_date
    return False


def fill_actuals(events, now):
    cache, n = {}, 0
    et = timezone(timedelta(hours=-5))
    for e in events:
        if e.get("a") or e["c"] != "USD" or e["t"] > now or now - e["t"] > 3 * 86400:
            continue
        for rx, sid, kind, ref in FRED_RX:
            if not rx.search(e["n"].strip()):
                continue
            rows = fred_series(sid, cache)
            if rows and ref_ok(rows[-1][0], datetime.fromtimestamp(e["t"], et).date(), ref):
                val = fred_value(rows, kind)
                if val:
                    e["a"], e["src"] = val, "FRED:" + sid
                    n += 1
            break
    print("official actuals filled:", n)


# ------------------------------------------------------------------ rendering
IMP_UR = {"H": "ہائی", "M": "میڈیم", "L": "لو", "X": "چھٹی", "N": "—"}
IMP_EN = {"H": "High", "M": "Medium", "L": "Low", "X": "Holiday", "N": "—"}
DAY_UR = ["پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ", "اتوار"]
MON_UR = ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"]
esc = lambda s: html.escape(str(s or ""), quote=True)


def day_label(d, lang):
    if lang == "ur":
        return "%s، %d %s %d" % (DAY_UR[d.weekday()], d.day, MON_UR[d.month - 1], d.year)
    return d.strftime("%A, %-d %B %Y")


def render_rows(events, info, lang, now):
    """Static (no-JS) table: today and the coming days in Pakistan time, high + medium impact first view."""
    today = datetime.fromtimestamp(now, PKT).date()
    L3 = ["ایکچوئل", "فورکاسٹ", "پریویس"] if lang == "ur" else ["Actual", "Forecast", "Previous"]
    rows, last = [], None
    shown = [e for e in events if datetime.fromtimestamp(e["t"], PKT).date() >= today - timedelta(days=1)]
    for e in shown:
        dt = datetime.fromtimestamp(e["t"], PKT)
        if dt.date() != last:
            last = dt.date()
            rows.append('<tr class="cal-day"><th colspan="7" scope="rowgroup">%s</th></tr>' % esc(day_label(last, lang)))
        inf = info.get(e["k"] + "|" + e["c"]) if e.get("k") else None
        name = esc(e["n"])
        sub = ""
        if lang == "ur" and inf:
            sub = '<span class="cal-ur">%s</span>' % esc(inf["ur"]["n"])
        tm = ("سارا دن" if lang == "ur" else "All day") if e.get("d") else dt.strftime("%I:%M %p").lstrip("0")
        tmh = '<span class="cal-ad">%s</span>' % esc(tm) if e.get("d") else esc(tm)
        imp = (IMP_UR if lang == "ur" else IMP_EN)[e["i"]]
        rows.append('<tr class="imp-%s"><td class="cal-t">%s</td><td><b class="cur">%s</b></td><td><span class="imp imp-%s" title="%s">%s</span></td><td class="cal-n">%s%s</td><td class="cal-v" data-l="%s">%s</td><td class="cal-v" data-l="%s">%s</td><td class="cal-v" data-l="%s">%s</td></tr>' % (
            e["i"], tmh, esc(e["c"]), e["i"], esc(imp), esc(imp), name, sub, L3[0], esc(e.get("a", "")), L3[1], esc(e["f"]), L3[2], esc(e["p"])))
    if not rows:
        rows.append('<tr><td colspan="7">%s</td></tr>' % ("اس ہفتے کا کیلنڈر ابھی لوڈ ہو رہا ہے۔" if lang == "ur" else "This week's calendar is loading."))
    return "\n".join(rows)


def put(s, key, val):
    return re.sub(r"(<!--CAL:%s-->).*?(<!--/CAL:%s-->)" % (key, key), lambda m: m.group(1) + val + m.group(2), s, flags=re.S)


def main():
    old = load()
    rows, ok = [], False
    if "--offline" not in sys.argv:
        for u in FEEDS:
            try:
                j = fetch(u)
                if isinstance(j, list):
                    rows += j
                    ok = True
            except Exception as ex:
                print("feed failed:", u, ex)
    events = merge(old, rows) if rows else old.get("events", [])
    now = int(time.time())
    if "--offline" not in sys.argv:
        fill_actuals(events, now)
    updated = now if ok else old.get("updated", 0)
    info = {}
    for e in events:
        if e.get("k"):
            key = e["k"] + "|" + e["c"]
            if key not in info:
                x = info_for(e["k"], e["c"])
                if x:
                    info[key] = x
    data = {"updated": updated, "events": events}
    os.makedirs(os.path.dirname(DATA), exist_ok=True)
    with open(DATA, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    upd = datetime.fromtimestamp(updated or now, PKT)
    for lang, path in PAGES.items():
        if not os.path.exists(path):
            continue
        with open(path, encoding="utf-8") as f:
            s = f.read()
        payload = {"updated": updated, "info": {k: v[lang] for k, v in info.items()},
                   "events": [[e["t"], e["c"], e["i"], e["n"], e.get("a", ""), e["f"], e["p"], e.get("k", ""), e.get("d", 0)] for e in events]}
        js = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
        s = put(s, "json", js)
        s = put(s, "rows", render_rows(events, info, lang, now))
        if lang == "ur":
            stamp = "%d %s %d، %s (پاکستان ٹائم)" % (upd.day, MON_UR[upd.month - 1], upd.year, upd.strftime("%I:%M %p").lstrip("0"))
        else:
            stamp = upd.strftime("%-d %B %Y, %I:%M %p PKT").replace(" 0", " ")
        s = put(s, "upd", esc(stamp))
        s = re.sub(r'"dateModified": ?"[^"]*"', '"dateModified": "%s"' % upd.strftime("%Y-%m-%dT%H:%M:%S+05:00"), s)
        with open(path, "w", encoding="utf-8") as f:
            f.write(s)
    print("events:", len(events), "feed ok:", ok)


if __name__ == "__main__":
    main()
