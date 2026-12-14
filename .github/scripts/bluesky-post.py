#!/usr/bin/env python3
"""Posts the next item of bluesky/queue.json to Bluesky (@qaziforextips.com), one per day.

Reads BLUESKY_APP_PASSWORD from the environment (a Bluesky *app password*, added by the owner as
a GitHub repository secret). Writes progress to bluesky/state.json so the same post never goes twice.
Only the Python standard library is used.
"""
import json, os, re, sys, datetime, urllib.request, urllib.error, html

HANDLE = os.environ.get("BLUESKY_HANDLE", "qaziforextips.com")
PDS = "https://bsky.social/xrpc/"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
QUEUE = os.path.join(ROOT, "bluesky", "queue.json")
STATE = os.path.join(ROOT, "bluesky", "state.json")
UA = "Mozilla/5.0 (compatible; QFT-Bluesky-Bot/1.0; +https://qaziforextips.com)"


def call(method, body=None, token=None, raw=None, ctype="application/json"):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(PDS + method, data=data, method="POST" if data is not None else "GET")
    req.add_header("Content-Type", ctype)
    if token:
        req.add_header("Authorization", "Bearer " + token)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def get(url, limit=3_000_000):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read(limit), r.headers.get("Content-Type", "")


def facets(text):
    out, b = [], text.encode("utf-8")
    for m in re.finditer(r"https?://[^\s]+", text):
        url = m.group(0).rstrip(".,)")
        s = len(text[: m.start()].encode()); e = s + len(url.encode())
        out.append({"index": {"byteStart": s, "byteEnd": e},
                    "features": [{"$type": "app.bsky.richtext.facet#link", "uri": url}]})
    for m in re.finditer(r"(?<!\w)#([A-Za-z][A-Za-z0-9_]{1,63})", text):
        s = len(text[: m.start()].encode()); e = s + len(m.group(0).encode())
        out.append({"index": {"byteStart": s, "byteEnd": e},
                    "features": [{"$type": "app.bsky.richtext.facet#tag", "tag": m.group(1)}]})
    return out


def card(url, token):
    """Builds an external link card (title, description, thumbnail) for url."""
    title = desc = thumb_url = ""
    yt = re.search(r"(?:youtu\.be/|v=)([\w-]{11})", url)
    try:
        if yt:
            o, _ = get("https://www.youtube.com/oembed?format=json&url=" + urllib.request.quote(url, safe=""))
            title = json.loads(o).get("title", "")
            desc = "Video lesson in Urdu/Hindi by Dr. Qazi Abdul Basit, Qazi Forex Tips"
            thumb_url = "https://i.ytimg.com/vi/%s/hqdefault.jpg" % yt.group(1)
        else:
            page, _ = get(url, 600_000)
            page = page.decode("utf-8", "ignore")
            def meta(p):
                m = re.search(r'<meta[^>]+(?:property|name)=["\']%s["\'][^>]+content=["\']([^"\']*)' % p, page, re.I) \
                    or re.search(r'<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']%s["\']' % p, page, re.I)
                return html.unescape(m.group(1)) if m else ""
            title = meta("og:title") or (re.search(r"<title>(.*?)</title>", page, re.S | re.I) or [None, ""])[1]
            desc = meta("og:description") or meta("description")
            thumb_url = meta("og:image")
            if thumb_url.startswith("/"):
                thumb_url = "https://qaziforextips.com" + thumb_url
    except Exception as ex:  # card is optional
        print("card info failed:", ex)
    ext = {"uri": url, "title": (title or url)[:300], "description": (desc or "")[:1000]}
    if thumb_url:
        try:
            img, ctype = get(thumb_url, 990_000)
            if len(img) < 976_000:
                blob = call("com.atproto.repo.uploadBlob", raw=img, token=token,
                            ctype=(ctype.split(";")[0] or "image/jpeg"))
                ext["thumb"] = blob["blob"]
        except Exception as ex:
            print("thumbnail failed:", ex)
    return {"$type": "app.bsky.embed.external", "external": ext}


def now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def main():
    pw = os.environ.get("BLUESKY_APP_PASSWORD", "").strip()
    if not pw:
        print("BLUESKY_APP_PASSWORD secret is not set; nothing posted."); return 0
    queue = json.load(open(QUEUE, encoding="utf-8"))
    state = json.load(open(STATE, encoding="utf-8")) if os.path.exists(STATE) else {"posted": {}}
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5))).strftime("%Y-%m-%d")
    force = os.environ.get("FORCE") == "1"
    if not force and any(v.get("date") == today for v in state["posted"].values()):
        print("Already posted today (%s)." % today); return 0
    item = next((q for q in queue if q["id"] not in state["posted"]), None)
    if not item:
        print("Queue finished; add more posts to bluesky/queue.json."); return 0

    s = call("com.atproto.server.createSession", {"identifier": HANDLE, "password": pw})
    tok, did = s["accessJwt"], s["did"]
    rec = {"$type": "app.bsky.feed.post", "text": item["text"], "createdAt": now(),
           "langs": ["en", "ur"], "facets": facets(item["text"])}
    if item.get("card"):
        rec["embed"] = card(item["card"], tok)
    post = call("com.atproto.repo.createRecord",
                {"repo": did, "collection": "app.bsky.feed.post", "record": rec}, token=tok)
    print("Posted:", item["id"], post["uri"])
    entry = {"date": today, "uri": post["uri"]}
    if item.get("reply"):
        ref = {"uri": post["uri"], "cid": post["cid"]}
        r = {"$type": "app.bsky.feed.post", "text": item["reply"], "createdAt": now(), "langs": ["en"],
             "facets": facets(item["reply"]), "reply": {"root": ref, "parent": ref}}
        try:
            rp = call("com.atproto.repo.createRecord",
                      {"repo": did, "collection": "app.bsky.feed.post", "record": r}, token=tok)
            entry["reply_uri"] = rp["uri"]; print("Reply:", rp["uri"])
        except Exception as ex:
            print("reply failed:", ex)
    state["posted"][item["id"]] = entry
    with open(STATE, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=1)
    left = sum(1 for q in queue if q["id"] not in state["posted"])
    print("Left in queue:", left)
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except urllib.error.HTTPError as e:
        print("Bluesky error:", e.code, e.read().decode()[:500]); sys.exit(1)
