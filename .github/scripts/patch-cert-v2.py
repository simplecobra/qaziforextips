#!/usr/bin/env python3
"""Certificate v2/v3 (29 Nov 2026): short self-checking certificate code + "Verify" button on the certificate page.

- New ID format QFT-YYMMDD-SSS-XXXXXXXX (date + score + 8-char check). Anyone verifies it at
  qaziforextips.com/verify with just the code and the name printed on the certificate.
- Old QFT-SMC-... IDs still verify (link, or full details on the verify page).
- Certificate image prints "Verify at qaziforextips.com/verify"; verification links open verify-certificate.html.
- A "Verify a certificate" button above the hero image on smc-certificate(.html|-en.html).

Usage: python3 patch-cert-v2.py <file> [<file> ...]   (works on the built HTML pages and on smc/cert.py; idempotent)
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qft_certcode import JS as QJS
QJS_NOH32 = QJS.split("\n", 1)[1].strip()

OLD_CID = ("function cid(n,d,sc){var k=n.trim().toLowerCase()+'|'+d+'|'+sc+'|qft-smc-2026';var a=h32(k,2166136261)"
           ".toString(36),b=h32(k,3735928559).toString(36);return ('QFT-SMC-'+(a+b).toUpperCase()).slice(0,20)}")
NEW_CID = ("function cidOld(n,d,sc){var k=n.trim().toLowerCase()+'|'+d+'|'+sc+'|qft-smc-2026';var a=h32(k,2166136261)"
           ".toString(36),b=h32(k,3735928559).toString(36);return ('QFT-SMC-'+(a+b).toUpperCase()).slice(0,20)}\n"
           "function cid(n,d,sc){var k=String(n).trim().toLowerCase()+'|'+d+'|'+sc+'|qft-smc-v2';var a=h32(k,2166136261)"
           ".toString(36),b=h32(k,3735928559).toString(36),p=String(d).split('-');"
           "return 'QFT-'+p[0].slice(2)+p[1]+p[2]+'-'+('00'+sc).slice(-3)+'-'+((a+b).toUpperCase()+'00000000').slice(0,8)}")
REPL = [
    (OLD_CID, NEW_CID),
    ("ok=o.i===cid(o.n,o.d,o.s);", "ok=o.i===cid(o.n,o.d,o.s)||o.i===cidOld(o.n,o.d,o.s);"),
    ("x.fillText('Verify: qaziforextips.com/smc-certificate',W-190,1145);",
     "x.fillText('Verify at qaziforextips.com/verify',W-190,1145);"),
    ("function vlink(c){return C.url+'?v='+", "function vlink(c){return 'https://qaziforextips.com/verify-certificate.html?v='+"),
    ("'QFT-SMC-XXXXXXXXXX'", "'QFT-YYMMDD-085-XXXXXXXX'"),
]

BTN_STYLE = ("display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 14px;padding:13px 18px;"
             "border-radius:14px;background:#7a1426;color:#fff;font-weight:700;font-size:17px;text-decoration:none;"
             "border:2px solid #d4a017;box-shadow:0 8px 22px rgba(122,20,38,.18)")
BTN_UR = ('<a class="ce-vbtn" href="verify-certificate.html" style="' + BTN_STYLE + '">✓ <span lang="ur" '
          'style="font-family:\'Noto Nastaliq Urdu\',serif;line-height:1.6">سرٹیفکیٹ ویری فائی کریں</span>'
          '<small style="opacity:.8;font-weight:600">· Verify Certificate</small></a>')
BTN_EN = ('<a class="ce-vbtn" href="verify-certificate.html" style="' + BTN_STYLE + '">✓ Verify a Certificate</a>')
FIG = '<figure class="qa-art"><img src="img/smc/smc-certificate.webp"'


def patch(path):
    s = open(path, encoding="utf-8").read()
    o = s
    for a, b in REPL:
        if b in s:
            continue
        if a not in s:
            print("  !! not found in", path, ":", a[:60]); continue
        s = s.replace(a, b)
    # v3: self-contained certificate number (name, date and score inside the code)
    if "function qdec(" not in s and NEW_CID in s:
        s = s.replace(NEW_CID, QJS_NOH32, 1)
    elif "function qdec(" in s:
        i = s.index("var QB32="); j = s.index("function cidMid("); j = s.index("\n", j) + 1
        s = s[:i] + QJS_NOH32[QJS_NOH32.index("var QB32="):] + "\n" + s[j:]
    for a, b in [("ok=o.i===cid(o.n,o.d,o.s)||o.i===cidOld(o.n,o.d,o.s);",
                  "ok=o.i===cid(o.n,o.d,o.s)||o.i===cidOld(o.n,o.d,o.s)||o.i===cidMid(o.n,o.d,o.s);"),
                 ("'QFT-YYMMDD-085-XXXXXXXX'", "'QFT-XXXXX-XXXXX-XXXXX-XXXXX'"),
                 ("if(CERT&&ok){show(CERT)}", "if(CERT&&ok){var nid=cid(CERT.name,CERT.date,CERT.score);if(CERT.id!==nid){CERT.id=nid;s('smc-cert',CERT)}show(CERT)}")]:
        if a in s:
            s = s.replace(a, b)
    if "ce-vbtn" not in s and FIG in s:
        if path.endswith(".py"):
            anchor = "EXAM_N, EXAM_PASS, COOLDOWN_H = 40, 80, 24\n"
            s = s.replace(anchor, anchor + "VBTN_UR = " + repr(BTN_UR) + "\nVBTN_EN = " + repr(BTN_EN) + "\n", 1)
            btn = "{VBTN_EN if L == 'en' else VBTN_UR}"
        else:
            btn = BTN_EN if path.endswith("-en.html") else BTN_UR
        s = s.replace(FIG, FIG.replace("<img", btn + "<img", 1), 1)
    if s != o:
        open(path, "w", encoding="utf-8").write(s)
    print(path, "changed" if s != o else "unchanged")


if __name__ == "__main__":
    for f in sys.argv[1:]:
        patch(f)
