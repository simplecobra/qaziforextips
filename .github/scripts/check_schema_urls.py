"""Fail if any page's Article/VideoObject url or BreadcrumbList last item points to another page.
Run before every commit of a new lesson: python3 .github/scripts/check_schema_urls.py"""
import json,re,glob,sys
bad=[]
for f in sorted(glob.glob('*.html')):
    if f=='index.html': continue
    s=open(f,encoding='utf-8').read(); me='https://qaziforextips.com/'+f
    c=re.search(r'<link rel="canonical" href="([^"]+)"',s)
    if f.startswith('lesson-') and c and c.group(1)!=me: bad.append((f,'canonical',c.group(1)))
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):
        try: d=json.loads(m.group(1))
        except Exception: continue
        nodes=d.get('@graph',[d]) if isinstance(d,dict) else d
        for n in nodes:
            if not isinstance(n,dict): continue
            t=n.get('@type')
            if t in('Article','VideoObject','BlogPosting','LearningResource'):
                for k in('@id','url','mainEntityOfPage'):
                    v=n.get(k); v=v.get('@id') if isinstance(v,dict) else v
                    if isinstance(v,str) and v.startswith('https://qaziforextips.com/') and v.split('#')[0]!=me: bad.append((f,t+'.'+k,v))
            if t=='BreadcrumbList' and n.get('itemListElement'):
                v=n['itemListElement'][-1].get('item'); v=v.get('@id') if isinstance(v,dict) else v
                if isinstance(v,str) and v.split('#')[0]!=me: bad.append((f,'breadcrumb',v))
for b in bad: print(*b)
sys.exit(1 if bad else 0)
