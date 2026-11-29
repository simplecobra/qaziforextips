import re, sys, json, html, ssl, urllib.request, urllib.parse, concurrent.futures as cf
CTX=ssl.create_default_context(); CTX.check_hostname=False; CTX.verify_mode=ssl.CERT_NONE
UA={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36","Accept-Language":"en"}
EM=re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}")
BAD=re.compile(r"(example\.|sentry|wixpress|\.png|\.jpg|\.webp|\.gif|\.svg|domain\.com|email\.com|yourname|u003e|@2x|@3x)",re.I)
def get(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20,context=CTX)
        return r.read(800000).decode("utf-8","ignore"),r.geturl(),r.status
    except Exception as e:
        return "",u,str(e)[:60]
def cf_decode(h):
    out=[]
    for x in re.findall(r'data-cfemail="([0-9a-f]+)"',h):
        k=int(x[:2],16); out.append("".join(chr(int(x[i:i+2],16)^k) for i in range(2,len(x),2)))
    return out
def emails(h):
    t=html.unescape(h); t=re.sub(r"\s*[\[\(]\s*at\s*[\]\)]\s*","@",t,flags=re.I); t=re.sub(r"\s*[\[\(]\s*dot\s*[\]\)]\s*",".",t,flags=re.I)
    es=set(e.strip(".").lower() for e in EM.findall(t)+cf_decode(h))
    return sorted(e for e in es if not BAD.search(e) and len(e)<60)
def hints(h):
    t=re.sub(r"<[^>]+>"," ",h); t=re.sub(r"\s+"," ",t)
    price=re.findall(r"[^.]{0,60}(?:\$\s?\d{2,4}|USD\s?\d{2,4}|\d{2,4}\s?USD|fee|paid post|sponsored post|price)[^.]{0,60}",t,re.I)[:2]
    dof="dofollow" if re.search(r"do-?follow",t,re.I) else ("nofollow" if re.search(r"no-?follow",t,re.I) else "")
    return [p.strip()[:140] for p in price], dof
def scan(u):
    h,final,st=get(u); es=emails(h); pr,dof=hints(h); tried=[]
    if not es:
        p=urllib.parse.urlparse(final if final else u); base=f"{p.scheme}://{p.netloc}"
        for path in ["/write-for-us/","/contact/","/contact-us/","/contact-us-2/","/about/","/about-us/","/advertise/","/advertise-with-us/","/submit/"]:
            h2,_,_=get(base+path); tried.append(path)
            es=emails(h2)
            if es: break
    return {"url":u,"status":st,"emails":es[:4],"price":pr,"link":dof}
urls=[l.strip() for l in open(sys.argv[1]) if l.strip()]
with cf.ThreadPoolExecutor(16) as ex:
    for r in ex.map(scan,urls): print("@@ROW@@"+json.dumps(r),flush=True)
