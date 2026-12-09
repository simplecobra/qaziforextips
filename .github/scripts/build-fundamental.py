#!/usr/bin/env python3
"""Rebuild the "today's fundamentals" card, the past-analyses list on the News
pages (forex-calendar.html / forex-calendar-en.html) and the archive page
fundamental-analysis.html from data/fundamental-analyses.json.

Add a new analysis: put a new object at the top of the JSON (date, url, img,
focus, title_en, title_ur, sum_en, sum_ur), then run:
    python3 .github/scripts/build-fundamental.py
Only the blocks between <!--FUND:...--> markers are rewritten.
"""
import html, json, os, re, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, "data", "fundamental-analyses.json")
HUB = "fundamental-analysis.html"
UR_MONTHS = ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"]
E = html.escape


def dfmt(d, lang):
    d = datetime.date.fromisoformat(d)
    return f"{d.day} {UR_MONTHS[d.month-1]} {d.year}" if lang == "ur" else d.strftime("%-d %B %Y")


def today_card(a, lang):
    ur = lang == "ur"
    head = "آج کا فنڈامینٹل کیا کہتا ہے؟" if ur else "What today's fundamentals say"
    btn = "پوری اینالیسس پڑھیں ←" if ur else "Read the full analysis →"
    by = "ڈاکٹر قاضی عبدالباسط" if ur else "Dr. Qazi Abdul Basit"
    t, s = (a["title_ur"], a["sum_ur"]) if ur else (a["title_en"], a["sum_en"])
    lh_t, lh_s, ff = ("2", "2", "font-family:var(--f-ur);") if ur else ("1.35", "1.5", "")
    return (f'<a href="{a["url"]}" class="fund-today" dir="{"rtl" if ur else "ltr"}" style="display:flex;gap:16px;align-items:center;margin:0 0 14px;padding:14px;border-radius:16px;border:2px solid #e9b43e;background:linear-gradient(135deg,rgba(233,180,62,.14),rgba(122,22,48,.10));text-decoration:none;color:inherit">'
            f'<img src="{a["img"]}" alt="{E(t)}" width="120" height="150" loading="lazy" style="width:120px;height:150px;object-fit:cover;border-radius:10px;flex:0 0 120px">'
            f'<span style="display:block;min-width:0"><span style="display:inline-block;font-size:13px;font-weight:700;letter-spacing:.04em;color:#7a1630;background:#ffe08a;border-radius:20px;padding:2px 12px">🔴 {head}</span>'
            f'<b style="display:block;margin:8px 0 4px;font-size:19px;line-height:{lh_t};{ff}">{E(t)}</b>'
            f'<span style="display:block;font-size:15px;line-height:{lh_s};opacity:.85;{ff}">{E(s)}</span>'
            f'<span style="display:block;margin-top:6px;font-size:13px;opacity:.7">{dfmt(a["date"], lang)} · {by}</span>'
            f'<span style="display:inline-block;margin-top:8px;font-weight:700;color:#b8831c">{btn}</span></span></a>')


def mini(a, lang):
    ur = lang == "ur"
    t = a["title_ur"] if ur else a["title_en"]
    ff = "font-family:var(--f-ur);line-height:1.9;" if ur else "line-height:1.35;"
    return (f'<a href="{a["url"]}" dir="{"rtl" if ur else "ltr"}" style="display:flex;gap:10px;align-items:center;padding:8px;border-radius:12px;border:1px solid rgba(233,180,62,.45);background:rgba(233,180,62,.06);text-decoration:none;color:inherit">'
            f'<img src="{a["img"]}" alt="{E(t)}" width="56" height="70" loading="lazy" style="width:56px;height:70px;object-fit:cover;border-radius:8px;flex:0 0 56px">'
            f'<span style="min-width:0"><span style="display:block;font-size:12px;opacity:.7">{dfmt(a["date"], lang)} · {E(a["focus"])}</span>'
            f'<b style="display:block;font-size:14px;{ff}">{E(t)}</b></span></a>')


def past_list(items, lang):
    ur = lang == "ur"
    head = "پچھلی فنڈامینٹل اینالیسس" if ur else "Previous fundamental analyses"
    more = "سب اینالیسس دیکھیں ←" if ur else "See all analyses →"
    if not items:
        return ""
    cards = "".join(mini(a, lang) for a in items[:6])
    return (f'<div class="fund-past" dir="{"rtl" if ur else "ltr"}" style="margin:0 0 26px">'
            f'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 8px"><b style="font-size:16px;{"font-family:var(--f-ur);" if ur else ""}">{head}</b>'
            f'<a href="{HUB}" style="font-size:14px;font-weight:700;color:#b8831c">{more}</a></div>'
            f'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px">{cards}</div></div>')


def put(s, key, val, anchor):
    pat = re.compile(r"<!--%s:start-->.*?<!--%s:end-->" % (key, key), re.S)
    block = f"<!--{key}:start-->{val}<!--{key}:end-->"
    if pat.search(s):
        return pat.sub(lambda m: block, s, 1)
    i = s.index(anchor)
    return s[:i] + block + "\n" + s[i:]


def hub_list(items):
    rows = []
    for a in items:
        rows.append(
            f'<a href="{a["url"]}" style="display:flex;gap:16px;align-items:center;padding:12px;margin:0 0 12px;border-radius:14px;border:1px solid rgba(233,180,62,.5);background:rgba(233,180,62,.06);text-decoration:none;color:inherit">'
            f'<img src="{a["img"]}" alt="{E(a["title_en"])}" width="96" height="120" loading="lazy" style="width:96px;height:120px;object-fit:cover;border-radius:10px;flex:0 0 96px">'
            f'<span style="min-width:0"><span style="display:block;font-size:13px;opacity:.7">{dfmt(a["date"], "en")} · {E(a["focus"])}</span>'
            f'<b style="display:block;font-size:18px;line-height:1.35;margin:2px 0">{E(a["title_en"])}</b>'
            f'<span lang="ur" dir="rtl" style="display:block;font-family:var(--f-ur);font-size:16px;line-height:2">{E(a["title_ur"])}</span>'
            f'<span style="display:block;font-size:14px;line-height:1.5;opacity:.85">{E(a["sum_en"])}</span></span></a>')
    return "".join(rows)


def main():
    items = json.load(open(DATA, encoding="utf-8"))
    items.sort(key=lambda a: a["date"], reverse=True)
    latest, past = items[0], items[1:]
    for f, lang in [("forex-calendar.html", "ur"), ("forex-calendar-en.html", "en")]:
        p = os.path.join(ROOT, f)
        s = open(p, encoding="utf-8").read()
        s = put(s, "FUND", today_card(latest, lang), '<h2 id="calendar"')
        s = put(s, "FUNDLIST", past_list(past, lang), '<h2 id="calendar"')
        open(p, "w", encoding="utf-8").write(s)
    hp = os.path.join(ROOT, HUB)
    if os.path.exists(hp):
        s = open(hp, encoding="utf-8").read()
        s = put(s, "FUNDHUB", hub_list(items), "<!--FUNDHUB:anchor-->")
        s = re.sub(r'"dateModified": ?"[^"]*"', '"dateModified": "%sT12:00:00+05:00"' % latest["date"], s)
        open(hp, "w", encoding="utf-8").write(s)
    print("fundamental blocks updated:", len(items), "analyses; latest", latest["date"])


if __name__ == "__main__":
    main()
