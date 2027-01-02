"""Remember the Urdu/English choice on every course page (SMC + Supply & Demand) and the forex calendar.
Run from the repo root after adding new course pages; safe to run again."""
import re,glob
JS='''<script id="qf-lang">/* remembers the reader's course language: qft-course-lang = ur | en */
!function(){try{var K="qft-course-lang",L=location,P=L.pathname,me=/-en(\\.html)?$/.test(P)?"en":"ur",to=P.replace(/(-en)?(\\.html)?$/,(me==="en"?"":"-en")+"$2");
function go(){var s=localStorage.getItem(K);if((s==="ur"||s==="en")&&s!==me)L.replace(to+L.search+L.hash)}
if(document.referrer.split(/[?#]/)[0]===L.origin+to)localStorage.setItem(K,me);else go();
addEventListener("pageshow",function(e){if(e.persisted)try{go()}catch(x){}});
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(".lang-sw a[hreflang]");if(!a)return;try{localStorage.setItem(K,a.hreflang)}catch(x){return}if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(a.hreflang!==me)L.replace(a.href)},true)}catch(e){}}()</script>'''
n=0
for f in sorted(glob.glob('smc-*.html')+glob.glob('sd-*.html')+glob.glob('supply-demand-course*.html')+['forex-calendar.html','forex-calendar-en.html']):
    s=open(f,encoding='utf8',newline='').read()
    if 'class="lang-sw"' not in s: continue
    s0=s; s=re.sub(r'<script id="qf-lang">.*?</script>\r?\n','',s,flags=re.S)
    m=re.search(r'<script>try\{var t=localStorage\.getItem\("qft-theme"\).*?</script>\r?\n',s,re.S)
    assert m,f
    ur=f.replace('-en.html','.html'); en=ur.replace('.html','-en.html')
    assert 'href="%s" hreflang="ur"'%ur in s and 'href="%s" hreflang="en"'%en in s,f
    s=s[:m.end()]+JS+'\n'+s[m.end():]
    if s!=s0: open(f,'w',encoding='utf8',newline='').write(s); n+=1
print('pages updated',n)
