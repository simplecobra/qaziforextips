#!/usr/bin/env python3
"""Trader sentiment for the live chart (21 Dec 2026).

Logs in to the Myfxbook API with the MYFXBOOK_EMAIL / MYFXBOOK_PASSWORD repository secrets,
reads the Community Outlook (all symbols in one call) and writes data/sentiment.json.
Runs from sentiment.yml: the workflow wakes every 5 minutes on weekdays, but the Myfxbook call is made
only once per 17-minute slot (about 85 calls a day, inside Myfxbook's free limit of 100 outlook calls
per 24 hours). FORCE=1 (manual run / Saturday close) skips the slot check. Without the secrets it does nothing.
"""
import json, os, sys, time, urllib.parse, urllib.request

EMAIL = os.environ.get("MYFXBOOK_EMAIL", "").strip()
PASSWORD = os.environ.get("MYFXBOOK_PASSWORD", "")
OUT = "data/sentiment.json"
API = "https://www.myfxbook.com/api/"


def get(path, **q):
    url = API + path + "?" + urllib.parse.urlencode(q)
    req = urllib.request.Request(url, headers={"User-Agent": "QaziForexTips-sentiment/1.0"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def num(v, nd=2):
    try:
        return round(float(v), nd)
    except (TypeError, ValueError):
        return None


def main():
    now_min = int(time.time() // 60)
    if os.environ.get("STALE") == "1":  # backup from the 30-minute rates workflow: only when the data is 16+ minutes old
        try:
            with open(OUT, encoding="utf-8") as f:
                if time.time() - json.load(f).get("t", 0) < 16 * 60:
                    print("Sentiment is fresh; backup skipped")
                    return 0
        except Exception:
            pass
    elif os.environ.get("FORCE") != "1":
        if now_min % 17 >= 5:  # one 5-minute window per 17-minute slot
            print("Not this slot; next Myfxbook call in", 17 - now_min % 17, "min")
            return 0
        try:
            with open(OUT, encoding="utf-8") as f:
                if time.time() - json.load(f).get("t", 0) < 12 * 60:  # a late/duplicate run in the same slot
                    print("Sentiment is fresh; skipped")
                    return 0
        except Exception:
            pass
    if not EMAIL or not PASSWORD:
        print("MYFXBOOK_EMAIL / MYFXBOOK_PASSWORD secrets are not set; sentiment skipped.")
        return 0
    try:
        lg = get("login.json", email=EMAIL, password=PASSWORD)
    except Exception as e:  # network or Myfxbook down: keep the last file
        print("::warning::Myfxbook login failed:", e)
        return 0
    if lg.get("error"):
        print("::warning::Myfxbook login error:", lg.get("message"))
        return 0
    ses = urllib.parse.unquote(lg.get("session", ""))
    try:
        co = get("get-community-outlook.json", session=ses)
    finally:
        try:
            get("logout.json", session=ses)
        except Exception:
            pass
    if co.get("error"):
        print("::warning::Myfxbook outlook error:", co.get("message"))
        return 0
    out = {}
    for s in co.get("symbols") or []:
        name = str(s.get("name", "")).upper().replace("/", "")
        if not name:
            continue
        lp, sp = num(s.get("longPercentage"), 0), num(s.get("shortPercentage"), 0)
        if lp is None or sp is None:
            continue
        out[name] = {
            "l": int(lp), "s": int(sp),
            "lv": num(s.get("longVolume")), "sv": num(s.get("shortVolume")),
            "lp": num(s.get("avgLongPrice"), 5), "sp": num(s.get("avgShortPrice"), 5),
            "n": int(s.get("totalPositions") or 0) or None,
        }
    if not out:
        print("::warning::Myfxbook returned no symbols")
        return 0
    data = {"t": int(time.time()), "src": "Myfxbook Community Outlook", "url": "https://www.myfxbook.com/community/outlook", "s": out}
    old = None
    try:
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)
    except Exception:
        pass
    if old and old.get("s") == out:
        print("Sentiment unchanged")
        return 0
    os.makedirs("data", exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"))
    print("Sentiment written for", len(out), "symbols")
    return 0


if __name__ == "__main__":
    sys.exit(main())
