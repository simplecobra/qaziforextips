# -*- coding: utf-8 -*-
"""Builds gold-rate-history-pakistan.html: gold rate history in Pakistan, per tola, 1947 to today.
Data:
  data/gold-monthly.json   world gold price, USD per troy ounce, monthly average (datasets/gold-prices, from 1833).
  data/metals-daily.json   daily XAU and XAG in USD/oz from March 2024 (open currency API reference rates, weekdays,
                           isolated one-day spikes smoothed), extended every weekday by update-rates.py.
  data/usdpkr-annual.json + data/usdpkr-daily.json   dollar rate (see build-usd-history.py).
  data/gold-karachi-sbp.json   real Karachi market averages per fiscal year, 1951-52 to 2019-20 (State Bank of Pakistan,
                               Handbook of Statistics, Table 2.9). Per tola up to FY1970, per 10 g after that (already converted).
  data/gold-sarafa-yearend.json   sarafa rate at the end of each year since 2017 and the record high, from news reports.
                               From 2026 the last December rate is added here by itself; update "record" by hand
                               if a new high is made (until then the page uses the latest sarafa rate).
  data/market-rates.json       latest sarafa (APGJSA) rate.
World-price tola = USD per ounce x USD/PKR / 31.1035 x 11.6638. From 1973 it follows the Karachi market closely (within
about 0-5% since 2005); before 1973 the bazaar was about DOUBLE the world price, so the market figure leads there.
Also writes data/gold-rate-history-pakistan.csv (year table for download).
Layout is taken from the Silver Bullet guide so the page matches the site.
Run: python3 .github/scripts/build-gold-history.py   (called by the rates workflow; safe to run any time)."""
import json, os, re, html, math, datetime as dt, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hx

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SLUG = "gold-rate-history-pakistan.html"
URL = "https://qaziforextips.com/" + SLUG
HERO = "img/guides/hero/gold-rate-in-pakistan-year-wise-1952-2026"
CMP = "img/guides/inline/karachi-gold-rate-vs-world-price-1956-2020"
SPLIT = 1973   # first calendar year where the world-price figure is a fair guide to the bazaar
PKT = dt.timezone(dt.timedelta(hours=5))
OZ, TOLA = 31.1034768, 11.6638038
E = lambda s: html.escape(str(s), quote=True)
MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
UR_MON = ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"]


def load(name):
    return json.load(open(os.path.join(ROOT, "data", name), encoding="utf-8"))


def tola(usd, pkr):
    return usd * pkr / OZ * TOLA


def rs(v, dec=0):
    return f"Rs {v:,.{dec}f}"


def main():
    gm = {r["m"]: r["usd"] for r in load("gold-monthly.json")}
    md = sorted(load("metals-daily.json"), key=lambda h: h["d"])
    ann = {a["y"]: a["pkr"] for a in load("usdpkr-annual.json")}
    upd = {h["d"]: h["pkr"] for h in load("usdpkr-daily.json")}
    bis = {r["m"]: r["pkr"] for r in load("usdpkr-monthly.json")}   # monthly USD/PKR from 1957 (BIS)
    sbp = {r["fy"]: r["tola"] for r in load("gold-karachi-sbp.json")["rows"]}   # year to June -> Rs per tola
    sf = load("gold-sarafa-yearend.json")
    ye = {r["y"]: r for r in sf["rows"]}
    rec, aft = sf["record"], sf["after"]
    mr = load("market-rates.json").get("gold") or {}
    now = dt.datetime.now(PKT)

    # ---- daily rows (gold + silver in PKR) ----
    days, last_pkr = [], None
    for h in md:
        p = upd.get(h["d"])
        if p is None:   # nearest earlier dollar rate
            k = dt.date.fromisoformat(h["d"])
            for _ in range(7):
                k -= dt.timedelta(days=1)
                if k.isoformat() in upd:
                    p = upd[k.isoformat()]
                    break
        if p is None:
            continue
        t24 = tola(h["xau"], p)
        sv = tola(h["xag"], p) if h.get("xag") else None
        days.append({"d": h["d"], "xau": h["xau"], "xag": h.get("xag"), "pkr": p, "t24": t24, "sv": sv})
    last = days[-1]
    ld = dt.date.fromisoformat(last["d"])
    cy = ld.year
    first_d = dt.date.fromisoformat(days[0]["d"])
    dmon = {}
    for x in days:
        dmon.setdefault(x["d"][:7], []).append(x)

    # yearly dollar rate (annual file, current year from daily data)
    def year_pkr(y):
        if y in ann:
            return ann[y]
        v = [p for d, p in upd.items() if d.startswith(str(y))]
        return sum(v) / len(v) if v else None

    # ---- monthly gold series from Aug 1947 ----
    months = []
    y, m = 1947, 8
    while (y, m) <= (ld.year, ld.month):
        k = f"{y}-{m:02d}"
        if k in dmon:
            rows = dmon[k]
            usd = sum(r["xau"] for r in rows) / len(rows)
            t24 = sum(r["t24"] for r in rows) / len(rows)
            pkr = sum(r["pkr"] for r in rows) / len(rows)
            src = "daily"
        elif k in gm and (bis.get(k) or year_pkr(y)):
            usd, pkr = gm[k], bis.get(k) or year_pkr(y)
            t24, src = tola(usd, pkr), "est"
        else:
            usd = None
        if usd:
            months.append({"k": k, "y": y, "m": m, "usd": usd, "pkr": pkr, "t24": t24, "src": src})
        m += 1
        if m == 13:
            y, m = y + 1, 1
    mk = {x["k"]: x for x in months}

    # ---- yearly averages ----
    years = {}
    for x in months:
        years.setdefault(x["y"], []).append(x)
    yrs = sorted(years)
    Y = {y: {"usd": sum(r["usd"] for r in v) / len(v), "pkr": sum(r["pkr"] for r in v) / len(v),
             "t24": sum(r["t24"] for r in v) / len(v), "n": len(v)} for y, v in years.items()}

    # ---- facts ----
    cur = last["t24"]
    t47, t00, t10, t20 = Y[1947]["t24"], Y[2000]["t24"], Y[2010]["t24"], Y[2020]["t24"]
    t24y, t25y = Y[2024]["t24"], Y[2025]["t24"]
    top = max(days, key=lambda r: r["t24"])
    top_usd = max(days, key=lambda r: r["xau"])
    m80 = max((x for x in months if x["y"] in (1979, 1980, 1981)), key=lambda x: x["usd"])
    m01 = min((x for x in months if 1998 <= x["y"] <= 2002), key=lambda x: x["usd"])
    m11 = max((x for x in months if x["y"] in (2011, 2012)), key=lambda x: x["usd"])
    m20 = max((x for x in months if x["y"] == 2020), key=lambda x: x["usd"])
    g_mult = last["xau"] / Y[2000]["usd"]
    d_mult = last["pkr"] / Y[2000]["pkr"]
    iso = dt.date.fromisoformat
    lastye = max(ye)
    sar, sar_d = (mr["tola"], iso(mr["date"])) if mr.get("tola") else (ye[lastye]["tola"], iso(ye[lastye]["d"]))
    if sar_d.month == 12 and sar_d.day >= 20 and ye.get(sar_d.year, {}).get("d", "") < sar_d.isoformat():   # keep the last December rate as year-end
        ye[sar_d.year] = {"y": sar_d.year, "d": sar_d.isoformat(), "tola": sar, "source": mr.get("via") or mr.get("source", ""), "url": mr.get("url", "")}
        sf["rows"] = [ye[y] for y in sorted(ye)]
        json.dump(sf, open(os.path.join(ROOT, "data", "gold-sarafa-yearend.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    newrec = sar > rec["tola"]
    if newrec:   # a new record: use it until the json is updated
        rec = {"d": sar_d.isoformat(), "tola": sar, "source": mr.get("source", ""), "url": mr.get("url", "")}
    fyl = lambda y: f"Jul {y - 1}–Jun {y}"
    best = lambda y: (Y[y]["t24"] if y >= SPLIT else sbp.get(y))      # figure to quote for a year
    lakh00 = 100000 / sbp[2000] * sar
    # how far the Karachi market average was from the world-price figure of the same 12 months
    def gap(a, b):
        r = []
        for fy in range(a, b + 1):
            v = [mk[k]["t24"] for k in [f"{fy - 1}-{m:02d}" for m in range(7, 13)] + [f"{fy}-{m:02d}" for m in range(1, 7)]]
            r.append(sbp[fy] / (sum(v) / 12) - 1)
        return sum(r) / len(r) * 100, min(r) * 100, max(r) * 100
    fy_world = lambda fy: sum(mk[k]["t24"] for k in [f"{fy - 1}-{m:02d}" for m in range(7, 13)] + [f"{fy}-{m:02d}" for m in range(1, 7)]) / 12
    fd = lambda d: d.strftime("%-d %B %Y")
    fm = lambda x: f"{MON[x['m'] - 1]} {x['y']}"

    # ---- year-wise table (newest first); each year opens to show its months ----
    rows, csv = [], ["year,market_rate_per_tola_rs,market_rate_basis,world_price_24k_tola_rs,gold_usd_per_oz,usd_pkr"]
    for y in yrs:
        a = Y[y]
        if y in sbp:
            mv, mb = sbp[y], fyl(y)
        elif y == sar_d.year:
            mv, mb = sar, sar_d.strftime("%-d %b")
        elif y in ye:
            mv, mb = ye[y]["tola"], iso(ye[y]["d"]).strftime("%-d %b")
        else:
            mv, mb = None, ""
        # 22K and Change follow the world-price column in every row (State Bank does not give a purity, and bazaar rows mix averages with year-end rates)
        ch = f"{(a['t24'] / Y[y - 1]['t24'] - 1) * 100:+.1f}%" if y - 1 in Y else "–"
        k22 = round(a["t24"]) * 22 / 24
        note = " (Aug–Dec)" if y == 1947 else (f" (Jan–{MON[ld.month - 1][:3]})" if y == cy and ld.month < 12 else "")
        subs = []
        if y < SPLIT:
            subs.append(f'<tr><td colspan="5">Months below are the world gold price in rupees. The Karachi bazaar was much higher in these years'
                        + (f': <b>{rs(mv)}</b> a tola on average, {mb}.' if mv else '.') + '</td></tr>')
        subs += [f'<tr><th scope="row">{MON[x["m"] - 1]} {y}</th><td>{rs(x["t24"])}</td><td>{rs(round(x["t24"]) * 22 / 24)}</td>'
                 f'<td>${x["usd"]:,.0f}</td><td>{x["pkr"]:,.2f}</td></tr>' for x in reversed(years[y])]
        rows.append((str(y), [f'<td><b>{rs(mv)}</b><small class="mb">{mb}</small></td>' if mv else '<td><small class="mb">no official figure</small></td>',
                              f'<td>{rs(a["t24"])}{note}</td>', f'<td>{rs(k22)}</td>', f'<td>{ch}</td>', f'<td>${a["usd"]:,.0f}</td>',
                              f'<td>{a["pkr"]:,.2f}</td>'], subs))
        basis = "" if not mv else ("average " + mb if y in sbp else mb + " " + str(iso(ye[y]["d"]).year if y in ye else y))
        csv.append(f'{y},{mv or ""},{basis},{a["t24"]:.0f},{a["usd"]:.2f},{a["pkr"]:.4f}')
    yt = hx.year_table(["Year", 'Bazaar rate<small class="mb">1 tola</small>', 'World 24K<small class="mb">avg price</small>', 'World 22K<small class="mb">avg price</small>',
                        'Change<small class="mb">world avg</small>', "Gold $/oz", "USD/PKR"], list(reversed(rows)),
                       ["Month", "24K tola", "22K tola", "Gold $/oz", "USD/PKR"])
    # the current year can rise on average while the bazaar rate is below the last year-end: say why
    ynote, _pe = "", ye.get(cy - 1)
    if _pe and sar_d.year == cy and cy - 1 in Y:
        _a, _b = Y[cy]["t24"] / Y[cy - 1]["t24"] - 1, sar / _pe["tola"] - 1
        if _a * _b < 0:
            ynote = (f'<p><b>Why {cy} shows {_a * 100:+.1f}%:</b> that compares the average of {cy} so far with the average of {cy - 1}. The sarafa rate itself went from {rs(_pe["tola"])} '
                     f'on {iso(_pe["d"]).strftime("%-d %B %Y")} to {rs(sar)} on {sar_d.strftime("%-d %B %Y")}, which is {abs(_b) * 100:.1f}% {"lower" if _b < 0 else "higher"}.</p>\n')
    _cp, _ct = os.path.join(ROOT, "data", "gold-rate-history-pakistan.csv"), "\n".join(csv) + "\n"
    if not os.path.exists(_cp) or open(_cp, encoding="utf-8").read() != _ct:
        open(_cp, "w", encoding="utf-8").write(_ct)
    # ---- decades (Karachi market; last row runs to the latest sarafa rate) ----
    dec = "".join(f'<tr><th scope="row">{a} to {b}</th><td>{rs(sbp[a])}</td><td>{rs(sbp[b])}</td><td>{sbp[b] / sbp[a]:.1f}×</td></tr>'
                  for a, b in ((1952, 1960), (1960, 1970), (1970, 1980), (1980, 1990), (1990, 2000), (2000, 2010), (2010, 2020)))
    dec += f'<tr><th scope="row">2020 to {sar_d.strftime("%b %Y")}</th><td>{rs(sbp[2020])}</td><td>{rs(sar)}</td><td>{sar / sbp[2020]:.1f}×</td></tr>'
    # ---- "N years ago" table ----
    ago = ""
    for n in (1, 2, 5, 10, 15, 18, 20, 25, 30, 40, 50):
        x = mk.get(f"{ld.year - n}-{ld.month:02d}")
        if x:
            ago += (f'<tr><th scope="row">{n} year{"s" if n > 1 else ""} ago</th><td>{MON[x["m"] - 1]} {x["y"]}</td><td><b>{rs(x["t24"])}</b></td>'
                    f'<td>{rs(x["t24"] * 22 / 24)}</td><td>{cur / x["t24"]:.1f}×</td></tr>')
    # ---- change over the last days/months ----
    chg = ""
    for lab, n in (("7 days", 7), ("10 days", 10), ("30 days", 30), ("3 months", 91), ("6 months", 182), ("1 year", 365), ("2 years", 730)):
        t = (ld - dt.timedelta(days=n)).isoformat()
        p = [r for r in days if r["d"] <= t]
        if p:
            p = p[-1]
            win = [r["t24"] for r in days if r["d"] >= p["d"]]
            chg += (f'<tr><th scope="row">Last {lab}</th><td>{rs(p["t24"])} <small class="mb">{iso(p["d"]).strftime("%-d %b %Y")}</small></td><td>{rs(cur)}</td>'
                    f'<td>{"+" if cur >= p["t24"] else "−"}{rs(abs(cur - p["t24"]))} ({(cur / p["t24"] - 1) * 100:+.1f}%)</td><td>{rs(max(win))}</td><td>{rs(min(win))}</td></tr>')
    # ---- year-end sarafa table ----
    yet, pv = "", None
    for y in sorted(ye):
        if y >= now.year:
            continue
        r = ye[y]
        yc = "–" if pv is None else f"{(r['tola'] / pv - 1) * 100:+.1f}%"
        yet += (f'<tr><th scope="row">{y}</th><td>{iso(r["d"]).strftime("%-d %b %Y")}</td><td><b>{rs(r["tola"])}</b></td><td>{yc}</td>'
                f'<td><a href="{E(r["url"])}" rel="nofollow noopener" target="_blank">{E(r["source"])}</a></td></tr>')
        pv = r["tola"]
    # ---- daily gold tables, one per month, shown one at a time ----
    dp = []
    for k in sorted(dmon, reverse=True):
        y, m = int(k[:4]), int(k[5:])
        body = "".join(f'<tr><th scope="row">{dt.date.fromisoformat(r["d"]).strftime("%a %-d %b")}</th><td>{rs(r["t24"])}</td>'
                       f'<td>{rs(r["t24"] * 22 / 24)}</td><td>{rs(r["t24"] * 21 / 24)}</td><td>{rs(r["t24"] / TOLA * 10)}</td><td>${r["xau"]:,.0f}</td>'
                       f'<td>{r["pkr"]:,.2f}</td></tr>'
                       for r in reversed(dmon[k]))
        dp.append((k, f"{MON[m - 1]} {y}", f"Gold rate in {MON[m - 1]} {y} (daily)",
                   f'<div class="tbl"><table><thead><tr><th>Date</th><th>24K tola</th><th>22K tola</th><th>21K tola</th><th>24K 10 g</th><th>Gold $/oz</th><th>USD/PKR</th></tr></thead>'
                   f'<tbody>{body}</tbody></table></div>'))
    dd = hx.explorer("Choose a month", dp, groups=True, keep=13,
                     frag_path=os.path.join(ROOT, "data", "hx", "gold-daily-older.html"), frag_url="/data/hx/gold-daily-older.html")
    # ---- chart 1: yearly 24K tola, log scale ----
    W, H, L, B = 760, 320, 64, 30
    lo, hi = math.log10(10), math.log10(max(Y[y]["t24"] for y in yrs) * 1.4)
    xs = lambda i: L + i * (W - L - 12) / (len(yrs) - 1)
    yv = lambda v: H - B - (math.log10(v) - lo) / (hi - lo) * (H - B - 12)
    pts = " ".join(f"{xs(i):.1f},{yv(Y[y]['t24']):.1f}" for i, y in enumerate(yrs))
    grid = "".join(f'<line x1="{L}" x2="{W - 12}" y1="{yv(v):.1f}" y2="{yv(v):.1f}"/><text x="4" y="{yv(v) + 4:.1f}">{lab}</text>'
                   for v, lab in ((10, "Rs 10"), (100, "Rs 100"), (1000, "Rs 1k"), (10000, "Rs 10k"), (100000, "Rs 1 lakh"), (1000000, "Rs 10 lakh")) if v < 10 ** hi)
    xl = "".join(f'<text x="{xs(i):.1f}" y="{H - 8}" text-anchor="middle">{y}</text>' for i, y in enumerate(yrs) if y % 10 == 0)
    mpts = " ".join(f"{xs(fy - 1947 - .5):.1f},{yv(v):.1f}" for fy, v in sorted(sbp.items()))
    mpts2 = " ".join(f"{xs(min(iso(r['d']).year + iso(r['d']).timetuple().tm_yday / 366 - 1947 - .5, len(yrs) - 1)):.1f},{yv(r['tola']):.1f}" for r in sorted(list(ye.values()), key=lambda r: r["d"]) if r["y"] >= 2020)
    mpts += " " + mpts2
    svg1 = (f'<figure style="margin:18px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-labelledby="ghT1" style="width:100%;height:auto;background:var(--surface);border:1px solid var(--line);border-radius:14px">'
            f'<title id="ghT1">Gold price per tola in Pakistan 1947–{cy}: Karachi bazaar rate and world price (log scale)</title>'
            f'<g stroke="currentColor" stroke-opacity=".12" font-size="11" fill="currentColor" fill-opacity=".6">{grid}</g>'
            f'<g font-size="11" fill="currentColor" fill-opacity=".6">{xl}</g>'
            f'<polyline points="{pts}" fill="none" stroke="#c9971f" stroke-width="3" stroke-linejoin="round"/>'
            f'<polyline points="{mpts}" fill="none" stroke="#2f7fc1" stroke-width="2.5" stroke-linejoin="round"/>'
            f'<g font-size="13" font-weight="700"><line x1="{L + 14}" x2="{L + 40}" y1="22" y2="22" stroke="#2f7fc1" stroke-width="3"/><text x="{L + 46}" y="26" fill="currentColor">Bazaar rate (Karachi / sarafa)</text>'
            f'<line x1="{L + 14}" x2="{L + 40}" y1="42" y2="42" stroke="#c9971f" stroke-width="3"/><text x="{L + 46}" y="46" fill="currentColor">World price in rupees (24K)</text></g></svg>'
            f'<figcaption style="color:var(--muted);font-size:14px;margin-top:6px">Gold price per tola in Pakistan, 1947–{cy}. Blue: Karachi market average (State Bank of Pakistan) to 2020, then year-end sarafa rates. Gold: world price × dollar rate. '
            f'Every gridline is 10 times the one below it.</figcaption></figure>')

    # ---- chart 2: daily gold and silver since 2024 ----
    def line_chart(key, color, tid, title, cap, step):
        W2, H2, L2 = 760, 240, 70
        vals = [r[key] for r in days if r[key]]
        dd_ = [r for r in days if r[key]]
        mn, mx = min(vals) * 0.95, max(vals) * 1.03
        x2 = lambda i: L2 + i * (W2 - L2 - 12) / (len(dd_) - 1)
        y2 = lambda v: H2 - 28 - (v - mn) / (mx - mn) * (H2 - 40)
        p2 = " ".join(f"{x2(i):.1f},{y2(r[key]):.1f}" for i, r in enumerate(dd_))
        g0 = math.ceil(mn / step) * step
        gr = "".join(f'<line x1="{L2}" x2="{W2 - 12}" y1="{y2(v):.1f}" y2="{y2(v):.1f}"/><text x="4" y="{y2(v) + 4:.1f}">{rs(v)}</text>'
                     for v in range(int(g0), int(mx), step))
        seen, xl2 = set(), ""
        for i, r in enumerate(dd_):
            if r["d"][5:7] in ("01", "07") and r["d"][:7] not in seen:
                seen.add(r["d"][:7])
                xl2 += f'<text x="{x2(i):.1f}" y="{H2 - 8}" text-anchor="middle">{MON[int(r["d"][5:7]) - 1][:3]} {r["d"][:4]}</text>'
        return (f'<figure style="margin:18px 0"><svg viewBox="0 0 {W2} {H2}" role="img" aria-labelledby="{tid}" style="width:100%;height:auto;background:var(--surface);border:1px solid var(--line);border-radius:14px">'
                f'<title id="{tid}">{E(title)}</title><g stroke="currentColor" stroke-opacity=".12" font-size="11" fill="currentColor" fill-opacity=".6">{gr}</g>'
                f'<g font-size="11" fill="currentColor" fill-opacity=".6">{xl2}</g><polyline points="{p2}" fill="none" stroke="{color}" stroke-width="2.2" stroke-linejoin="round"/></svg>'
                f'<figcaption style="color:var(--muted);font-size:14px;margin-top:6px">{E(cap)}</figcaption></figure>')
    svg2 = line_chart("t24", "#c9971f", "ghT2", f"Daily 24K gold price per tola in Pakistan since {fd(first_d)}",
                      f"Daily 24K gold price per tola in Pakistan, {fd(first_d)} to {fd(ld)}.", 100000)
    title = f"Gold Rate in Pakistan by Year 1947–{cy}: Tola Price Table"
    desc = (f"Gold rate in Pakistan for every year 1947–{cy}: Karachi bazaar rates from State Bank data, "
            f"year-end sarafa rates, monthly prices and a year lookup.")
    h1 = f"Gold rate history in Pakistan: tola price from 1947 to {cy}"
    fell = "" if newrec else (f' The next day the rate fell to {rs(aft["tola"])}, a drop of {rs(rec["tola"] - aft["tola"])} in one session '
                              f'(<a href="{E(aft["url"])}" rel="nofollow noopener" target="_blank">{E(aft["source"])}</a>).')
    near = lambda y: f"about {rs(Y[y]['t24'])}"
    g50, g73, g05 = gap(1952, 1971), gap(1973, 1999), gap(2005, 2020)
    drop = (1 - sar / rec["tola"]) * 100
    recd, sard = fd(iso(rec["d"])), fd(sar_d)
    faq = [
        ("What was the gold rate in Pakistan in 1947?",
         f"There is no official market figure for 1947. State Bank of Pakistan data starts in 1951–52, at an average of {rs(sbp[1952])} per tola in Karachi. The world price in 1947 ($35 an ounce at Rs 3.31 to the dollar) works out to about {rs(t47)} per tola. Lists on social media say Rs 57, but we could not find an official source for that number."),
        ("What was the 1 tola gold rate in Pakistan in 1998, 2000 and 2008?",
         f"As calendar-year averages from the world price and the dollar rate: {near(1998)} in 1998, {near(2000)} in 2000 and {near(2008)} in 2008. The State Bank's Karachi market averages for the years to June were {rs(sbp[1998])} (1998), {rs(sbp[2000])} (2000) and {rs(sbp[2008])} (2008)."),
        ("What was the gold rate in Pakistan in 2020?",
         f"The Karachi market averaged {rs(sbp[2020])} per tola from July 2019 to June 2020 (State Bank of Pakistan). The rate then crossed Rs 1 lakh and ended December 2020 at {rs(ye[2020]['tola'])} per tola."),
        ("What was the gold rate in Pakistan in 2024 and 2025?",
         f"The sarafa rate closed 2024 at {rs(ye[2024]['tola'])} per tola and 2025 at {rs(ye[2025]['tola'])}. The average for the whole year, worked out from the world price, was about {rs(t24y)} in 2024 and {rs(t25y)} in 2025."),
        ("What is the highest gold rate in Pakistan's history?",
         f"The record sarafa rate is {rs(rec['tola'])} per tola for 24K gold, on {recd}. On {sard} the sarafa rate was {rs(sar)} per tola, {drop:.0f}% below that record."),
        ("What was the gold rate 10 and 20 years ago in Pakistan?",
         f"In {MON[ld.month - 1]} {ld.year - 10} one tola of 24K gold was about {rs(mk[f'{ld.year - 10}-{ld.month:02d}']['t24'])}, and in {MON[ld.month - 1]} {ld.year - 20} about {rs(mk[f'{ld.year - 20}-{ld.month:02d}']['t24'])} (monthly averages from the world price and the dollar rate)."),
        ("Why do websites show different old gold rates for the same year?",
         "They mix different things: a yearly average, a year-end rate, a fiscal year (July to June) or a world price converted to rupees. A price per 10 grams is also about 14% lower than a price per tola. On this page every figure says which one it is."),
        ("How is the world-price figure calculated?",
         "Gold price in US dollars per ounce × USD/PKR ÷ 31.1035 × 11.6638 = price per tola of 24K gold. 22K is that price × 22/24. It has no local premium, duty or making charges in it."),
        ("Where can I see the silver (chandi) rate history?",
         "Silver has its own page: the silver rate history in Pakistan, with daily chandi rates per tola, 10 gram and kg since March 2024, monthly averages and a date lookup."),
        ("1998 mein sone ka rate kya tha?",
         f"1998 mein 1 tola 24K sona taqreeban {rs(Y[1998]['t24'])} ka tha (international qeemat se). State Bank ke mutabiq Karachi market ka average (July 1997 se June 1998) {rs(sbp[1998])} fi tola tha."),
        ("2020 mein sone ka rate kya tha?",
         f"2020 ke aakhir mein sarafa rate {rs(ye[2020]['tola'])} fi tola tha. Poore saal ka average (international qeemat se) taqreeban {rs(t20)} tha."),
        ("Pakistan mein sone ka sab se zyada rate kab tha?",
         f"{recd} ko 24K sone ka sarafa rate {rs(rec['tola'])} fi tola tak gaya. Yeh ab tak ka record hai."),
    ]
    faq_h = "".join(f"<details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in faq)
    kj = json.dumps({**{str(y): [v, "Karachi market average, July " + str(y - 1) + " to June " + str(y)] for y, v in sbp.items()},
                     **{str(y): [r["tola"], "sarafa rate on " + fd(iso(r["d"]))] for y, r in ye.items() if y not in sbp and y != sar_d.year},
                     **({str(sar_d.year): [sar, "sarafa rate on " + sard]})}, separators=(",", ":"))
    yj = json.dumps({str(y): round(Y[y]["t24"]) for y in yrs}, separators=(",", ":"))
    yopt = "".join(f"<option{' selected' if y == 2000 else ''}>{y}</option>" for y in reversed(yrs))
    mopt = "".join(f'<option value="{i + 1:02d}">{m}</option>' for i, m in enumerate(MON))
    chips = "".join(f'<a href="#y{y}" class="gy"><b>{y}</b><span>{rs(best(y))}</span></a>'
                    for y in [1952, 1960, 1965, 1970, 1975, 1980, 1985, 1990, 1995, 1998, 2000, 2002, 2004, 2006, 2008, 2010, 2012, 2014, 2016, 2018, 2020, 2022, 2024, 2025] if y in Y and best(y))
    dj = json.dumps([[r["d"], round(r["t24"]), 0] for r in days], separators=(",", ":"))
    mj = json.dumps({x["k"]: round(x["t24"]) for x in months}, separators=(",", ":"))

    body = hx.CSS + hx.YR_CSS + f'''<style>.ls-art .nw th,.ls-art .nw td{{white-space:nowrap}}.ls-art .nw td.w{{white-space:normal;min-width:190px}}.ls-art .gl-n{{font-size:14px}}.mb{{display:block;font-size:12.5px;color:var(--muted);font-weight:400;white-space:nowrap}}td .mb{{margin-top:2px}}.gy-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin:12px 0 24px}}.gy{{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);text-decoration:none;color:var(--ink)}}.gy b{{font-size:15px}}.gy span{{font-size:14px;color:var(--muted);font-variant-numeric:tabular-nums}}.gy:hover{{border-color:var(--gold)}}
.gl{{border:1px solid var(--line);border-radius:14px;padding:16px;background:var(--surface);margin:14px 0 8px}}.gl-f{{display:flex;flex-wrap:wrap;gap:10px}}.gl-f label{{flex:1 1 130px;font-weight:600;font-size:15px}}.gl select,.gl input{{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:11px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;font-size:16px;background:var(--bg);color:var(--ink)}}
.gl-o{{margin:14px 0 0;font-size:17px;line-height:1.6}}.gl-o .big{{display:block;font-size:26px;font-weight:800;color:var(--ink);line-height:1.25}}.gl-o p{{margin:0 0 6px}}.gl-n{{font-size:13.5px;color:var(--muted);margin:8px 0 0}}.gdl{{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 22px}}.gdl .btn{{margin:0}}.yr-sub td[colspan="5"]{{white-space:normal!important;font-size:14px;color:var(--muted)}}
@media(max-width:600px){{.gy-grid{{grid-template-columns:repeat(3,1fr)}}.gy{{padding:9px 8px}}.gy span{{font-size:13px}}}}</style>
<div class="qa"><b class="k">Quick answer</b><p>One tola of gold in the Karachi market averaged <b>{rs(sbp[1952])} in 1951–52</b>, <b>{rs(sbp[1980])} in 1979–80</b>, <b>{rs(sbp[2000])} in 1999–2000</b>, <b>{rs(sbp[2010])} in 2009–10</b> and <b>{rs(sbp[2020])} in 2019–20</b> (State Bank of Pakistan). The sarafa rate closed 2025 at <b>{rs(ye[2025]["tola"])}</b>, reached a record <b>{rs(rec["tola"])}</b> on {recd} and was <b>{rs(sar)}</b> on {sard}.</p></div>
<h2 id="lookup">Find the gold rate of any year or month</h2>
<div class="gl"><div class="gl-f"><label>Year<select id="glY">{yopt}</select></label><label>Month<select id="glM"><option value="">Whole year</option>{mopt}</select></label><label>Or an exact date<input type="date" id="ghD" min="1947-08-01" max="{last['d']}"></label></div>
<div class="gl-o" id="ghR" aria-live="polite"><p>Year 2000<span class="big">{rs(t00)}</span>per tola, 24K, average of the year (world price × dollar rate)</p><p>Bazaar: <b>{rs(sbp[2000])}</b> (Karachi market average, July 1999 to June 2000)</p><p>22K: <b>{rs(round(t00) * 22 / 24)}</b> · 10 grams 24K: <b>{rs(t00 / TOLA * 10)}</b></p></div>
<p class="gl-n">Exact dates have a daily rate from {fd(first_d)}. Older dates show the average of that month.</p></div>
<h2 id="by-year">Gold rate in Pakistan by year: quick list</h2>
<p>Price of 1 tola, average of the year. Tap a year to open its 12 months in the full table. 1952 to 1970 are Karachi bazaar averages for the year to June. From 1975 the figure is the world price in rupees, which was about 10% below the bazaar in the 1980s and 1990s and very close to it from 2002 to 2020.</p>
<div class="gy-grid">{chips}</div>
<script>(function(){{function go(){{var m=/^#y(\\d{{4}})$/.exec(location.hash);if(!m)return;var b=document.querySelector('button[aria-controls="yr-'+m[1]+'"]');if(b&&b.getAttribute('aria-expanded')!=='true')b.click()}}window.addEventListener('hashchange',go);window.addEventListener('load',go)}})();</script>
<h2 id="years">Gold rate in Pakistan year-wise (1947–{cy})</h2>
<p><b>Bazaar rate</b> is what gold sold for here: the State Bank's Karachi market average for the year to June up to 2020, and the sarafa rate on the last trading day from 2021. <b>World 24K</b> is the world price: the international gold price turned into rupees, averaged from January to December. <b>World 22K</b> and <b>Change</b> follow that same yearly average in every row, not the bazaar rate. All prices are for 1 tola.</p>
{ynote}<p class="yr-hint"><b>Click any year</b> to open its month-by-month rates right below it; click again to close.</p>
{yt}
<div class="gdl"><a class="btn gold" href="downloads/gold-rate-history-pakistan-1947-2025.pdf" target="_blank" rel="noopener">Download the table (PDF)</a><a class="btn" href="data/gold-rate-history-pakistan.csv" download>Excel / CSV file</a></div>
<h2 id="years-ago">Gold rate 5, 10, 20 and 25 years ago</h2>
<p>What 1 tola cost in the same month of an earlier year, and how many times more it costs now ({rs(cur)} by the world price on {fd(ld)}).</p>
<div class="tbl nw"><table><thead><tr><th>How long ago</th><th>Month</th><th>24K tola</th><th>22K tola</th><th>Now</th></tr></thead><tbody>{ago}</tbody></table></div>
<h2 id="highest">Highest gold rate in Pakistan, and year-end sarafa rates</h2>
<p>The record sarafa rate is <b>{rs(rec["tola"])}</b> per tola for 24K, set on {recd} (<a href="{E(rec["url"])}" rel="nofollow noopener" target="_blank">{E(rec["source"])}</a>).{fell} On {sard} it was {rs(sar)}, {drop:.0f}% below the record. The world price in rupees had its own highest day on {fd(iso(top["d"]))}, at {rs(top["t24"])}; that is a calculated figure and not a bazaar rate.</p>
<div class="tbl nw"><table><thead><tr><th>Year</th><th>Date</th><th>Sarafa rate, 1 tola 24K</th><th>Change</th><th>Reported by</th></tr></thead><tbody>{yet}</tbody></table></div>
<h2 id="price-chart">Gold price graph: Pakistan 1947 to {cy}</h2>
<p>Two lines, because they were not always the same. In the 1950s and 1960s the Karachi bazaar paid about double the world price. From 1973 the two lines run close together.</p>
{svg1}
<h2 id="accuracy">Bazaar rate or world price: which old figure should you trust?</h2>
<p>We compared the State Bank's Karachi averages with the world price converted at the dollar rate, for the same 12 months, for all {len(sbp)} years from 1951–52 to 2019–20.</p>
<div class="tbl nw"><table><thead><tr><th>Period (years to June)</th><th>Bazaar compared with world price</th><th>What it means</th></tr></thead><tbody>
<tr><th scope="row">1952 to 1971</th><td>{g50[0]:+.0f}% on average</td><td class="w">The bazaar was about twice the world price. Use the bazaar column.</td></tr>
<tr><th scope="row">1973 to 1999</th><td>{g73[0]:+.0f}% on average (from {g73[1]:+.0f}% to {g73[2]:+.0f}%)</td><td class="w">The world price gives the right idea, usually a little low.</td></tr>
<tr><th scope="row">2005 to 2020</th><td>{g05[0]:+.0f}% on average (from {g05[1]:+.0f}% to {g05[2]:+.0f}%)</td><td class="w">Both columns are close.</td></tr></tbody></table></div>
<p>The gap can come back when the rupee is under pressure. On 31 December 2022 the sarafa rate was {(ye[2022]['tola'] / mk['2022-12']['t24'] - 1) * 100:.0f}% above that month's average world price.</p>
<figure class="gfig"><a href="{CMP}.webp" target="_blank" rel="noopener" title="Open full size"><img src="{CMP}.webp" srcset="{CMP}-800.webp 800w, {CMP}.webp 1600w" sizes="(min-width:900px) 760px, 100vw" width="1600" height="900" alt="Karachi gold rate per tola compared with the world gold price in rupees: 1956, 1965, 1980, 2000, 2010 and 2020" loading="lazy" decoding="async"></a><figcaption>Karachi market average against the world price in rupees for the same 12 months. In 1955–56 a tola was {rs(sbp[1956])} in Karachi and {rs(fy_world(1956))} by the world price.</figcaption></figure>
<p>This is also why lists disagree about 1947. The famous "Rs 57" is copied from post to post, but the State Bank table starts in 1951–52 and we found no official source for 1947. All we can say with a source is that the world price was about {rs(t47)} a tola in 1947, and the Karachi bazaar was {rs(sbp[1952])} four years later.</p>
<h2 id="decades">Decade by decade</h2>
<p>How many times the price of 1 tola grew. Karachi market averages for the year to June; the last row runs to the latest sarafa rate.</p>
<div class="tbl nw"><table><thead><tr><th>Years</th><th>From</th><th>To</th><th>Growth</th></tr></thead><tbody>{dec}</tbody></table></div>
<h2 id="moments">Key moments in gold's history</h2>
<ul><li><b>1952–1971:</b> the world price was fixed near <b>$35 an ounce</b>. In Karachi a tola moved between {rs(min(sbp[y] for y in range(1952, 1972)))} and {rs(max(sbp[y] for y in range(1952, 1972)))}.</li>
<li><b>August 1971:</b> the US ended the dollar's convertibility into gold and the price was set free. The Karachi average went from {rs(sbp[1972])} in 1971–72 to {rs(sbp[1975])} in 1974–75.</li>
<li><b>{fm(m80)}:</b> the first big peak, a monthly average of about <b>${m80['usd']:,.0f}</b> an ounce, after high inflation and the oil shocks. Karachi averaged {rs(sbp[1981])} a tola in 1980–81, then {rs(sbp[1982])} the year after.</li>
<li><b>{fm(m01)}:</b> the lowest world price in about 20 years, near <b>${m01['usd']:,.0f}</b> an ounce, about {rs(m01['t24'])} a tola.</li>
<li><b>{fm(m11)}:</b> a new high near <b>${m11['usd']:,.0f}</b> after the 2008 crisis, about {rs(m11['t24'])} a tola.</li>
<li><b>{fm(m20)}:</b> the COVID-19 high near <b>${m20['usd']:,.0f}</b>. With the dollar above Rs 160, a tola went past Rs 1 lakh.</li>
<li><b>2022–2023:</b> the interbank dollar closed above Rs 300 for the first time on 24 August 2023 (<a href="https://www.dawn.com/news/1772097" rel="nofollow noopener" target="_blank">Dawn</a>) and stayed there for about two weeks, so the September average is just under Rs 300. The sarafa rate rose with it, from {rs(ye[2021]["tola"])} at the end of 2021 to {rs(ye[2023]["tola"])} at the end of 2023.</li>
<li><b>2025:</b> the sarafa rate rose {rs(ye[2025]["tola"] - ye[2024]["tola"])} a tola in one year.</li>
<li><b>January 2026:</b> the record sarafa rate of {rs(rec["tola"])} on {recd}, followed by a sharp fall.</li></ul>
<h2 id="growth">What Rs 1 lakh of gold bought in 2000 is worth now</h2>
<p>At the 1999–2000 Karachi average of {rs(sbp[2000])} a tola, Rs 100,000 (1 lakh) bought about <b>{100000 / sbp[2000]:.1f} tola</b>. At the sarafa rate of {sard} that gold is worth about <b>{rs(lakh00)}</b>. The same Rs 1 lakh kept in dollars would be worth about {rs(100000 * d_mult)}. This is a look back and not a forecast: gold also had long flat and falling periods (1980–2001, 2012–2018).</p>
<h2 id="daily">Daily gold rate in Pakistan: last 7, 10 and 30 days</h2>
<p>These are daily world prices in rupees, 24K per tola, and not sarafa rates. So the highest figure here can differ from the <a href="#highest">sarafa record</a> of {rs(rec["tola"])}.</p>
<div class="tbl nw"><table><thead><tr><th>Period</th><th>Then</th><th>{ld.strftime("%-d %b %Y")}</th><th>Change</th><th>Highest<small class="mb">world price</small></th><th>Lowest<small class="mb">world price</small></th></tr></thead><tbody>{chg}</tbody></table></div>
<p>Every weekday from {fd(first_d)} is below: pick a month, or use ‹ ›. For the live rate and the sarafa rate, see <a href="gold-rate-pakistan.html">gold rate in Pakistan today</a>.</p>
{svg2}
{dd}
<h2 id="why">Why gold keeps rising in rupees</h2>
<p>A tola in Pakistan is priced from the world gold price in dollars. So the local rate rises when gold rises abroad (inflation, interest-rate cuts, wars, central banks buying), and also when the rupee falls. Since 2000 gold rose about <b>{g_mult:.1f} times</b> in dollars while the dollar rose about <b>{d_mult:.1f} times</b> in rupees (see the <a href="usd-to-pkr-history.html">USD to PKR history</a>). Together that is about {g_mult * d_mult:.0f} times. Traders follow the same driver on charts as XAUUSD: see the <a href="guide-gold-trading.html">gold trading guide</a> or the free <a href="xauusd-live-chart.html">XAUUSD live chart</a>.</p>
<div class="khulasa" id="roman"><h2>Pakistan mein sone ka purana rate (Roman Urdu)</h2><ul>
<li><b>1952:</b> 1 tola {rs(sbp[1952])} (Karachi market average, State Bank)</li>
<li><b>1986 mein sone ka rate:</b> {rs(sbp[1986])} fi tola (July 1985 se June 1986 ka average)</li>
<li><b>1998 mein sone ka rate:</b> taqreeban {rs(Y[1998]["t24"])} fi tola</li>
<li><b>2001 mein sone ka rate:</b> taqreeban {rs(Y[2001]["t24"])} fi tola</li>
<li><b>2010 mein sone ka rate:</b> taqreeban {rs(Y[2010]["t24"])} fi tola</li>
<li><b>2020 ke aakhir mein:</b> {rs(ye[2020]["tola"])} fi tola</li>
<li><b>25 saal pehle:</b> {MON[ld.month - 1]} {ld.year - 25} mein taqreeban {rs(mk[f"{ld.year - 25}-{ld.month:02d}"]["t24"])} fi tola</li>
<li><b>Sab se zyada sarafa rate:</b> {rs(rec["tola"])} fi tola, {recd}</li>
<li><b>Sarafa rate {sard}:</b> {rs(sar)} fi tola</li>
<li>Kisi aur saal ka rate chahiye to upar wale box mein saal aur mahina chunein.</li></ul></div>
<section class="gr-ur" id="urdu" lang="ur" dir="rtl" style="font-family:var(--f-ur);line-height:2.1;margin:18px 0"><h2>پاکستان میں سونے کے پرانے ریٹ</h2><p>سٹیٹ بینک آف پاکستان کے مطابق کراچی مارکیٹ میں ایک تولہ سونے کا اوسط ریٹ 1952 میں {sbp[1952]:,} روپے، 1980 میں {sbp[1980]:,} روپے، 2000 میں {sbp[2000]:,} روپے، 2010 میں {sbp[2010]:,} روپے اور 2020 میں {sbp[2020]:,} روپے تھا (ہر سال جولائی سے جون تک کا اوسط)۔ سب سے زیادہ صرافہ ریٹ {iso(rec["d"]).day} {UR_MON[iso(rec["d"]).month - 1]} {iso(rec["d"]).year} کو {rec["tola"]:,} روپے فی تولہ رہا۔ {sar_d.day} {UR_MON[sar_d.month - 1]} {sar_d.year} کو صرافہ ریٹ {sar:,} روپے فی تولہ تھا۔</p><p>قیامِ پاکستان کے سال 1947 کا کوئی سرکاری مارکیٹ ریٹ ہمیں نہیں ملا۔ سوشل میڈیا پر 57 روپے لکھا جاتا ہے، لیکن اس کا سرکاری حوالہ موجود نہیں۔ کسی بھی سال یا مہینے کا ریٹ دیکھنے کے لیے اوپر والے باکس میں سال چنیں۔</p></section>
<div class="ls-faq" id="faq"><h2>Questions</h2>{faq_h}</div>
<h2 id="sources">Sources and method</h2>
<ul style="font-size:14.5px"><li><b>Bazaar rate 1952–2020:</b> State Bank of Pakistan, <a href="https://www.sbp.org.pk/departments/stats/PakEconomy_HandBook/Chap-2.9.pdf" rel="noopener" target="_blank">Handbook of Statistics on Pakistan Economy, Table 2.9</a>, yearly averages for Karachi (July to June). The table is per tola up to 1970 and per 10 grams after that; we converted 10 grams to a tola with 11.6638 grams. It does not state the purity.</li>
<li><b>Bazaar rate from 2021:</b> sarafa rates on the last trading day of the year, as reported by the newspapers linked above. Latest: {E(mr.get("source") or "sarafa association")}.</li>
<li><b>World gold price:</b> monthly average in US dollars per ounce from the open <a href="https://github.com/datasets/gold-prices" rel="noopener" target="_blank">gold-prices dataset</a>. Daily from March 2024: reference rates from an open currency data service (one isolated bad day smoothed), and from 21 November 2026 the prices on our <a href="gold-rate-pakistan.html">live gold rate page</a>.</li>
<li><b>Dollar rate:</b> World Bank yearly averages, BIS monthly averages from 1957 and daily rates, as on our <a href="usd-to-pkr-history.html">USD to PKR history</a>.</li>
<li><b>Changed on 27 December 2026:</b> added the State Bank and sarafa figures. Before that this page showed only the world price, which is too low for the 1950s and 1960s.</li></ul>
<p style="font-size:14.5px">Updated {fd(now.date())}. Found a mistake or have an old rate with proof? <a href="contact.html">Tell us</a>.</p>
<nav class="pn" aria-label="Rates"><a href="gold-rate-pakistan.html"><small>‹ Live</small><b>Gold rate in Pakistan today</b></a><a class="nx" href="silver-rate-history-pakistan.html"><small>Next ›</small><b>Silver rate history</b></a></nav>
<p class="ls-disc">For information only; not an offer to buy or sell gold, and not financial advice. Gold prices can fall as well as rise.</p>
''' + hx.JS + hx.YR_JS + '''<script>fetch('/data/hx/gold-lookup.json').then(function(r){return r.json()}).then(function(D){
var $=function(i){return document.getElementById(i)},Y=$('glY'),M=$('glM'),I=$('ghD'),o=$('ghR'),days={};D.d.forEach(function(r){days[r[0]]=r[1]});
var N=['January','February','March','April','May','June','July','August','September','October','November','December'];
function f(n){return 'Rs '+Math.round(n).toLocaleString('en-US')}
function kz(y,m){y=+y;if(!m)return D.k[y];m=+m;var q=m>6?y+1:y;return q<=2020?D.k[q]:(m===12&&y>2020?D.k[y]:0)}
function out(t,v,b,y,m){var k=y?kz(y,m):0,old=y&&+y<1973,h='<p>'+t+'<span class="big">'+f(old&&k?k[0]:v)+'</span>per tola, '+(old&&k?'bazaar rate ('+k[1]+')':'24K, '+b)+'</p>';
if(old&&k)h+='<p>World price in rupees: <b>'+f(v)+'</b> ('+b+')</p>';else if(old)h+='<p>No official bazaar figure for this time.</p>';else if(k)h+='<p>Bazaar: <b>'+f(k[0])+'</b> ('+k[1]+')</p>';
var c=old&&k?k[0]:v;h+='<p>'+(old&&k?'':'22K: <b>'+f(c*22/24)+'</b> · ')+'10 grams: <b>'+f(c/11.6638*10)+'</b></p>';o.innerHTML=h}
function ym(){I.value='';var y=Y.value,m=M.value;if(m){var v=D.m[y+'-'+m];if(!v){o.innerHTML='<p>No data for '+N[m-1]+' '+y+'.</p>';return}out(N[m-1]+' '+y,v,'average of the month (world price × dollar rate)',y,m);return}
var n=0;for(var i=1;i<13;i++)if(D.m[y+'-'+('0'+i).slice(-2)])n++;out('Year '+y,D.y[y],'average of '+(n<12?n+' months':'the year')+' (world price × dollar rate)',y)}
function dt(){var v=I.value;if(!v||v.length!==10)return;var d=new Date(v+'T00:00:00Z'),y=v.slice(0,4),t=d.getUTCDate()+' '+N[d.getUTCMonth()]+' '+y,k=v;for(var j=0;j<6&&!days[k];j++){d.setUTCDate(d.getUTCDate()-1);k=d.toISOString().slice(0,10)}
if(days[k]){out(t,days[k],k===v?'daily rate (world price × dollar rate)':'nearest earlier rate, '+k,'');return}
var a=D.m[v.slice(0,7)];if(a){Y.value=y;M.value=v.slice(5,7);out(t,a,'average of '+N[+v.slice(5,7)-1]+' '+y+' (world price × dollar rate)',y,v.slice(5,7))}else o.innerHTML='<p>No data for this date.</p>'}
Y.addEventListener('change',ym);M.addEventListener('change',ym);I.addEventListener('change',dt)}).catch(function(){});</script>'''

    _lk = f'{{"d":{dj},"m":{mj},"k":{kj},"y":{yj}}}'
    _lp = os.path.join(ROOT, "data", "hx", "gold-lookup.json")
    os.makedirs(os.path.dirname(_lp), exist_ok=True)
    if not os.path.exists(_lp) or open(_lp, encoding="utf-8").read() != _lk:
        open(_lp, "w", encoding="utf-8").write(_lk)
    T = open(os.path.join(ROOT, "guide-ict-silver-bullet-time-in-pakistan.html"), encoding="utf-8").read()
    s = T
    a = s.index('<div class="wrap ls-body">'); b = s.index('<aside class="ls-side">')
    toc = "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in (("lookup", "Rate of any year or month"), ("by-year", "Quick list by year"), ("years", f"Full table 1947–{cy}"),
        ("years-ago", "10, 20, 25 years ago"), ("highest", "Highest rate and year-end rates"), ("price-chart", "Graph"), ("accuracy", "Bazaar or world price?"), ("decades", "Decade by decade"),
        ("daily", "Last 7, 10 and 30 days"), ("roman", "Roman Urdu"), ("urdu", "اردو"), ("faq", "Questions"), ("sources", "Sources")))
    aside = (f'<aside class="ls-side gh-side"><style>.ls-side.gh-side{{position:static;display:block;align-self:stretch}}.gh-side .box{{margin-bottom:16px}}</style>\n'
             f'    <div class="box"><h3>Rates in Pakistan</h3><ol style="list-style:none;padding:0"><li><a href="gold-rate-pakistan.html">Gold rate today</a></li><li><a href="{SLUG}" aria-current="page">Gold rate history</a></li>'
             f'<li><a href="silver-rate-pakistan.html">Silver rate today</a></li><li><a href="silver-rate-history-pakistan.html">Silver rate history</a></li><li><a href="dollar-rate-pakistan.html">Dollar rate today</a></li>'
             f'<li><a href="usd-to-pkr-history.html">Dollar rate history</a></li><li><a href="bitcoin-price-pakistan.html">Bitcoin price</a></li></ol></div>\n'
             f'    <div class="box"><h3>Gold price calculator</h3><p>Turn tola, gram, masha and ratti into rupees at the live rate, for 24K, 22K, 21K and 18K.</p><a class="btn gold" href="gold-rate-pakistan.html#calculator">Open the calculator</a></div>\n'
             f'    <div class="box"><h3>Learn gold trading</h3><ol style="list-style:none;padding:0"><li><a href="xauusd-live-chart.html">XAUUSD live chart (free)</a></li><li><a href="guide-gold-trading.html">Gold (XAUUSD) trading guide</a></li><li><a href="lesson-gold-lot-size-leverage-margin.html">Gold lot size and margin</a></li>'
             f'<li><a href="guide-forex-trading-sessions.html">Market timings in Pakistan</a></li><li><a href="forex-basics-course.html">Forex Basics course (free)</a></li></ol></div>\n'
             f'    <div style="position:sticky;top:96px"><div class="box"><h3>On this page</h3><ol style="list-style:none;padding:0">{toc}</ol></div>\n'
             f'    <div class="box"><h3>Questions?</h3><p>Ask Dr. Qazi\'s team on WhatsApp, in Urdu, Hindi or English.</p><a class="btn" id="waL" href="#" target="_blank" rel="noopener">WhatsApp</a></div></div>\n  </aside>')
    s = s[:a] + '<div class="wrap ls-body">\n  <article class="ls-art">\n' + body + '\n  </article>\n  ' + aside + s[s.index('</aside>', b) + len('</aside>'):]
    hs = s.index('<section class="ls-hero">'); he = s.index('</section>', hs) + len('</section>')
    hero = (f'<section class="ls-hero"><div class="wrap gh-grid"><div class="gh-txt">\n'
            f'  <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>›<a href="gold-rate-pakistan.html">Gold Rate</a>›<span>Gold rate history</span></nav>\n'
            f'  <div class="ls-meta">Rates · history 1947–{cy}</div>\n  <h1>{E(h1)}</h1>\n'
            f'  <p class="ur" lang="ur" style="font-family:var(--f-ur);font-size:20px;line-height:2.1;margin:4px 0">پاکستان میں سونے کے ریٹ کی تاریخ: 1947 سے آج تک</p>\n'
            f'  <p class="ls-lead">What 1 tola of gold cost in Pakistan, year by year: Karachi bazaar rates from State Bank of Pakistan data, year-end sarafa rates, and monthly prices back to 1947.</p>\n'
            f'  <div class="byline"><img src="logo-128.webp" alt="Qazi Forex Tips" width="46" height="46"><div>By the <b>Qazi Forex Tips</b> team, led by <a href="about.html"><b>Dr. Qazi Abdul Basit</b></a>, Ph.D<br>Updated {fd(now.date())}</div></div>\n</div>\n'
            f'  <figure class="gh-art"><img src="{HERO}.webp" srcset="{HERO}-800.webp 800w, {HERO}.webp 1600w" sizes="(min-width:1000px) 560px, 100vw" width="1600" height="1280" '
            f'alt="Gold rate in Pakistan by year: 1 tola from {rs(sbp[1952])} in 1952 to a record {rs(rec["tola"])} in January 2026" fetchpriority="high" decoding="async"></figure>\n</div></section>')
    s = s[:hs] + hero + s[he:]
    s = re.sub(r"<title>.*?</title>", f"<title>{E(title)}</title>", s, count=1)
    for attr, val in (('name="description"', desc), ('property="og:title"', title), ('property="og:description"', desc),
                      ('name="twitter:title"', title), ('name="twitter:description"', desc)):
        s = re.sub(r'(<meta ' + attr + r' content=")[^"]*(")', lambda mm: mm.group(1) + E(val) + mm.group(2), s, count=1)
    s = s.replace("https://qaziforextips.com/guide-ict-silver-bullet-time-in-pakistan.html", URL)
    s = re.sub(r'(<meta property="og:image" content=")[^"]*', r'\g<1>https://qaziforextips.com/' + HERO + '.jpg', s)
    s = re.sub(r'(<meta name="twitter:image" content=")[^"]*', r'\g<1>https://qaziforextips.com/' + HERO + '.jpg', s)
    ldj = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "@id": URL + "#article", "headline": h1, "description": desc, "url": URL, "mainEntityOfPage": URL,
         "image": [{"@type": "ImageObject", "url": "https://qaziforextips.com/" + HERO + ".webp", "width": 1600, "height": 1280,
                    "caption": f"Gold rate in Pakistan by year: price of 1 tola from 1952 to {cy}"},
                   {"@type": "ImageObject", "url": "https://qaziforextips.com/" + CMP + ".webp", "width": 1600, "height": 900,
                    "caption": "Karachi gold rate per tola compared with the world gold price in rupees"}],
         "datePublished": "2026-11-21T00:00:00+05:00", "dateModified": now.strftime("%Y-%m-%dT%H:%M:%S+05:00"), "inLanguage": "en",
         "keywords": "gold rate history in pakistan, gold rate in pakistan by year, gold rate in pakistan 1947 to 2026, 1 tola gold price in 2000 in pakistan, gold rate in 2008 in pakistan per tola, gold rate in 1998 in pakistan, highest gold rate in pakistan, sone ka purana rate",
         "author": {"@type": "Organization", "@id": "https://qaziforextips.com/#org", "name": "Qazi Forex Tips", "url": "https://qaziforextips.com/"},
         "publisher": {"@type": "Organization", "@id": "https://qaziforextips.com/#org", "name": "Qazi Forex Tips", "logo": {"@type": "ImageObject", "url": "https://qaziforextips.com/logo.png"}}},
        {"@type": "Dataset", "name": f"Gold price history in Pakistan (1947–{cy})",
         "description": f"Gold price per tola in Pakistani rupees: Karachi market yearly averages 1952 to 2020 (State Bank of Pakistan), year-end sarafa rates from 2017, and the world gold price in rupees, yearly and monthly from 1947 and daily from {days[0]['d']}.",
         "url": URL, "temporalCoverage": "1947-08/" + last["d"], "creator": {"@type": "Organization", "name": "Qazi Forex Tips", "url": "https://qaziforextips.com/"},
         "isBasedOn": ["https://www.sbp.org.pk/departments/stats/PakEconomy_HandBook/Chap-2.9.pdf", "https://github.com/datasets/gold-prices", "https://data.worldbank.org/indicator/PA.NUS.FCRF?locations=PK"],
         "distribution": [{"@type": "DataDownload", "encodingFormat": "text/csv", "contentUrl": "https://qaziforextips.com/data/gold-rate-history-pakistan.csv"},
                          {"@type": "DataDownload", "encodingFormat": "application/json", "contentUrl": "https://qaziforextips.com/data/metals-daily.json"},
                          {"@type": "DataDownload", "encodingFormat": "application/json", "contentUrl": "https://qaziforextips.com/data/gold-monthly.json"}],
         "license": "https://qaziforextips.com/terms.html"},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": "https://qaziforextips.com/"},
                                                        {"@type": "ListItem", "position": 2, "name": "Gold Rate in Pakistan", "item": "https://qaziforextips.com/gold-rate-pakistan.html"},
                                                        {"@type": "ListItem", "position": 3, "name": "Gold rate history", "item": URL}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}]}
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda mm: '<script type="application/ld+json">' + json.dumps(ldj, ensure_ascii=False) + '</script>', s, count=1, flags=re.S)
    path = os.path.join(ROOT, SLUG)
    old = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
    norm = lambda t: re.sub(r"Updated \d+ \w+ \d{4}|\"dateModified\": \"[^\"]*\"", "", t)
    if norm(old) != norm(s):
        open(path, "w", encoding="utf-8").write(s)
        print("gold history page written:", len(days), "days,", len(months), "months, title", len(title), "desc", len(desc))
    else:
        print("gold history page unchanged")


if __name__ == "__main__":
    main()
