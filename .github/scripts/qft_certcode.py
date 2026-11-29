"""Shared JavaScript for SMC certificate codes (used by patch-cert-v2.py and build-verify-page.py).

v3 code (29 Nov 2026): the certificate number itself carries the name, date and score, so typing only the number
on qaziforextips.com/verify shows the full details. Format: QFT-XXXXX-XXXXX-... (Crockford base32).
Bits: version(2) days-since-2026-01-01(13) score(7) | v0: len(6) + name chars(5 each, A-Z space . - ')
                                                   | v1: len(7) + UTF-8 bytes(8 each, any script)
      + check(20). Older codes (QFT-SMC-..., QFT-YYMMDD-SSS-...) are kept as cidOld / cidMid.
"""

JS = r"""function h32(str,seed){var h=seed>>>0;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
var QB32='0123456789ABCDEFGHJKMNPQRSTVWXYZ',QNA=" ABCDEFGHIJKLMNOPQRSTUVWXYZ.-'";
function qbits(v,n){var s=Number(v).toString(2);while(s.length<n)s='0'+s;return s}
function qchk(b){return h32(b+'|qft-cert-v3',2166136261)&1048575}
function cid(n,d,sc){n=String(n).replace(/\s+/g,' ').trim();var up=n.toUpperCase(),simple=up.length<=63,i;
 for(i=0;i<up.length&&simple;i++)if(QNA.indexOf(up[i])<0)simple=false;
 var p=String(d).split('-'),days=Math.round((Date.UTC(+p[0],+p[1]-1,+p[2])-Date.UTC(2026,0,1))/864e5);
 var b=(simple?'00':'01')+qbits(days,13)+qbits(+sc,7);
 if(simple){b+=qbits(up.length,6);for(i=0;i<up.length;i++)b+=qbits(QNA.indexOf(up[i]),5)}
 else{var u=new TextEncoder().encode(n).slice(0,127);b+=qbits(u.length,7);for(i=0;i<u.length;i++)b+=qbits(u[i],8)}
 b+=qbits(qchk(b),20);while(b.length%5)b+='0';var s='';for(i=0;i<b.length;i+=5)s+=QB32[parseInt(b.substr(i,5),2)];
 return 'QFT-'+s.match(/.{1,5}/g).join('-')}
function qdec(code){var s=String(code).toUpperCase().replace(/\s+/g,'').replace(/^QFT-?/,'').replace(/-/g,'').replace(/O/g,'0').replace(/[IL]/g,'1'),b='',i;
 if(s.length<8)return null;for(i=0;i<s.length;i++){var k=QB32.indexOf(s[i]);if(k<0)return null;b+=qbits(k,5)}
 var pos=0;function rd(n){if(pos+n>b.length)throw 0;var v=parseInt(b.substr(pos,n),2);pos+=n;return v}
 try{var ver=rd(2),days=rd(13),sc=rd(7),name='',L;
  if(ver===0){L=rd(6);for(i=0;i<L;i++){var c=rd(5);if(c>=QNA.length)return null;name+=QNA[c]}
   name=name.toLowerCase().replace(/(^|[ .\-'])([a-z])/g,function(m,a,c){return a+c.toUpperCase()})}
  else if(ver===1){L=rd(7);var u=new Uint8Array(L);for(i=0;i<L;i++)u[i]=rd(8);name=new TextDecoder().decode(u)}
  else return null;
  var body=b.substr(0,pos),ck=rd(20),rest=b.substr(pos);if(rest.length>=5||/1/.test(rest))return null;
  if(qchk(body)!==ck)return {bad:true};
  return {n:name,d:new Date(Date.UTC(2026,0,1)+days*864e5).toISOString().slice(0,10),s:sc,i:'QFT-'+s.match(/.{1,5}/g).join('-')}}catch(e){return null}}
function cidOld(n,d,sc){var k=String(n).trim().toLowerCase()+'|'+d+'|'+sc+'|qft-smc-2026';var a=h32(k,2166136261).toString(36),b=h32(k,3735928559).toString(36);return ('QFT-SMC-'+(a+b).toUpperCase()).slice(0,20)}
function cidMid(n,d,sc){var k=String(n).trim().toLowerCase()+'|'+d+'|'+sc+'|qft-smc-v2';var a=h32(k,2166136261).toString(36),b=h32(k,3735928559).toString(36),p=String(d).split('-');return 'QFT-'+p[0].slice(2)+p[1]+p[2]+'-'+('00'+sc).slice(-3)+'-'+((a+b).toUpperCase()+'00000000').slice(0,8)}
"""
