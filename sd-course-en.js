(()=>{'use strict';
/* ---------- rng + candle generator ---------- */
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* spec: {seed, side:'demand'|'supply', base:k, out:'strong'|'weak', baseKind:'ok'|'big', pre, post, future:'react'|'break'|null, futN, inLeg:'rally'|'drop'} */
function gen(sp){
  const r=rng(sp.seed), u=3, C=[]; let p=2600+Math.floor(r()*300);
  const R=(a,b)=>a+(b-a)*r();
  const mk=(o,c,wu,wd)=>{C.push({o,c,h:Math.max(o,c)+wu,l:Math.min(o,c)-wd});return c;};
  const pre=Math.max(30,(sp.pre??14)+22);
  // pre: normal market swings (small trends + pullbacks), like a real chart
  let dir=r()<.5?1:-1,left=0;
  for(let i=0;i<pre;i++){
    if(left<=0){dir=-dir;left=3+Math.floor(r()*5);} left--;
    const b=(dir*R(.15,.75)+R(-.55,.55))*u;
    p=mk(p,p+b,Math.abs(R(.1,.7))*u,Math.abs(R(.1,.7))*u);
  }
  const inUp=(sp.inLeg||'rally')==='rally';
  const li0=C.length; const nIn=2+Math.floor(r()*2);
  for(let i=0;i<nIn;i++){const b=R(1.3,2.1)*u*(inUp?1:-1);p=mk(p,p+b,R(.05,.3)*u,R(.05,.3)*u);}
  const b0=C.length; const k=sp.base||2;
  const mid=p;
  for(let i=0;i<k;i++){
    if(sp.baseKind==='big'){const b=(i%2?-1:1)*R(1.0,1.4)*u;p=mk(p,p+b,R(.1,.3)*u,R(.1,.3)*u);}
    else{const tgt=mid+R(-.3,.3)*u;let b=tgt-p;if(Math.abs(b)>.42*u)b=Math.sign(b)*.38*u;if(Math.abs(b)<.1*u)b=(i%2?-1:1)*.18*u;p=mk(p,p+b,R(.65,1.2)*u,R(.65,1.2)*u);}
  }
  const b1=C.length-1;
  const lo0=C.length; const strong=sp.out!=='weak';
  const nOut=strong?2+Math.floor(r()*2):4;
  for(let i=0;i<nOut;i++){
    if(strong){const b=R(1.4,2.1)*u;p=mk(p,p+b,R(.05,.25)*u,i===0?R(.02,.08)*u:R(.05,.2)*u);}
    else{const b=(i===2?-.3:R(.35,.7))*u;p=mk(p,p+b,R(.4,.8)*u,R(.4,.8)*u);}
  }
  const lo1=C.length-1;
  // zone (demand orientation)
  let prox=-1e9,dist=1e9;for(let i=b0;i<=b1;i++){prox=Math.max(prox,C[i].o,C[i].c);dist=Math.min(dist,C[i].l);}
  // post: continuation then partial pullback that stays above prox
  const post=Math.max(14,(sp.post??10)+6); const top0=p;
  if(!strong&&!sp.future){for(let i=0;i<post;i++){const b=R(-.9,.5)*u;p=mk(p,p+b,R(.3,.7)*u,R(.3,.7)*u);}}
  else for(let i=0;i<post;i++){
    const ph=i/post; let b= ph<.45? R(-.2,.9)*u : R(-.9,.3)*u;
    let np=p+b; const floor=prox+(prox-dist)*1.2+u*1.6; if(np<floor) np=floor+R(0,.4)*u;
    const wd=Math.min(R(.15,.5)*u,Math.min(p,np)-(prox+u*.9));
    p=mk(p,np,R(.15,.5)*u,Math.max(.05,wd));
  }
  const fut0=C.length;
  if(sp.future){
    // approach zone
    while(p>prox+u*.4){const b=-R(.6,1.3)*u;p=mk(p,Math.max(p+b,prox-u*.1),R(.1,.4)*u,R(.1,.3)*u);if(C.length-fut0>8)break;}
    if(sp.future==='react'){
      p=mk(p,p-R(.2,.5)*u,R(.1,.3)*u,Math.max(.1,(p-dist)*.55));
      for(let i=0;i<(sp.futN||7);i++){const b=R(.9,2)*u;p=mk(p,p+b,R(.1,.35)*u,R(.05,.25)*u);}
    }else{
      for(let i=0;i<(sp.futN||7);i++){const b=-R(1,2)*u;p=mk(p,p+b,R(.1,.3)*u,R(.1,.35)*u);}
    }
  }
  let key={side:'demand',b0,b1,li0,li1:b0-1,lo0,lo1,prox,dist,fut0:sp.future?fut0:null,valid:sp.out!=='weak'&&sp.baseKind!=='big',pattern:inUp?'RBR':'DBR',u};
  if(sp.side==='supply'){
    const P0=C[0].o;
    for(const c of C){const o=2*P0-c.o,cc=2*P0-c.c,h=2*P0-c.l,l=2*P0-c.h;c.o=o;c.c=cc;c.h=h;c.l=l;}
    key.side='supply';key.prox=2*P0-prox;key.dist=2*P0-dist;key.pattern=inUp?'DBD':'RBD';
  }
  key.why=sp.out==='weak'?'weak':(sp.baseKind==='big'?'big':null);
  return {C,key,sym:'EXAMPLE CHART'};
}

/* ---------- chart renderer ---------- */
const URF="'Source Sans 3',Arial,sans-serif";
const TV={bg:'#131722',grid:'#1e222d',axis:'#2a2e39',txt:'#b2b5be',up:'#089981',dn:'#f23645',cross:'#9598a1'};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
class Chart{
  constructor(cv,data,opt={}){(window.__charts=window.__charts||[]).push(this);this.cv=cv;this.d=data;this.C=data.C;this.k=data.key;this.o=Object.assign({hideFrom:null,sym:data.sym||'XAUUSD · 1h'},opt);this.ov=[];this.box=null;this.show=this.C.length;
    if(!data.T){const t0=Date.UTC(2026,9,5,1)/1000;data.T=this.C.map((c,i)=>t0+i*3600);} this.T=data.T;
    if(!cv._tv){cv._tv=1;cv.addEventListener('pointermove',e=>{const ch=cv._chart;if(!ch)return;const r=cv.getBoundingClientRect();ch.mx=e.clientX-r.left;ch.my=e.clientY-r.top;ch.draw();});cv.addEventListener('pointerleave',()=>{const ch=cv._chart;if(ch){ch.mx=null;ch.draw();}});}
    cv._chart=this;this.resize();}
  resize(){const r=this.cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;const w=Math.max(260,r.width||this.cv.parentElement.clientWidth||600);const h0=+this.cv.getAttribute('height');const vh=window.innerHeight||800;const h=this.o.fixedH?h0:Math.round(Math.min(Math.max(260,Math.min(420,w*0.45)),Math.max(240,vh*0.5),this.o.maxH?Math.max(240,Math.min(this.o.maxH,vh*0.42)):1e9));this.W=w;this.H=h;this.cv.width=w*dpr;this.cv.height=h*dpr;this.cv.style.height=h+'px';this.ctx=this.cv.getContext('2d');this.ctx.setTransform(dpr,0,0,dpr,0,0);this.calc();this.draw();}
  calc(){const n=this.C.length;this.pl=4;this.pr=62;this.pt=8;this.pb=24;const pw=this.W-this.pl-this.pr;const sp=(window.innerWidth||1200)<600?9:13;const vis=Math.max(20,Math.floor(pw/sp));let s0=Math.max(0,n-vis);const k=this.k;const keepI=k?(k.keep!=null?k.keep:k.li0):null;if(keepI!=null)s0=Math.min(s0,Math.max(0,keepI-4));const mob=(window.innerWidth||1200)<600;const maxN=Math.floor(pw/(mob?6.5:9));if(n-s0>maxN){s0=n-maxN;if(this.o&&this.o.fit&&keepI!=null&&keepI-2<s0)s0=Math.max(0,keepI-2);}this.s0=s0;let hi=-1e9,lo=1e9;for(let i=s0;i<n;i++){const c=this.C[i];hi=Math.max(hi,c.h);lo=Math.min(lo,c.l);}if(k&&k.prox!=null){hi=Math.max(hi,k.prox,k.dist);lo=Math.min(lo,k.prox,k.dist);}if(k&&k.yx){for(const v of k.yx){hi=Math.max(hi,v);lo=Math.min(lo,v);}}const pd=(hi-lo)*.08;this.hi=hi+pd;this.lo=lo-pd;this.cw=pw/(n-s0+2);}
  x(i){return this.pl+(i-this.s0+.5)*this.cw;} y(p){return this.pt+(this.hi-p)/(this.hi-this.lo)*(this.H-this.pt-this.pb);}
  iAt(x){return Math.max(this.s0,Math.min(this.C.length-1,Math.floor((x-this.pl)/this.cw)+this.s0));} pAt(y){return this.hi-(y-this.pt)/(this.H-this.pt-this.pb)*(this.hi-this.lo);}
  tl(t){if(this.o.sym==='EXAMPLE CHART'){const i=Math.round((t-this.T[0])/3600);return {d:'',h:'',day:Math.floor(i/24)};}const d=new Date(t*1000+5*3600e3);return {d:d.getUTCDate()+' '+MON[d.getUTCMonth()],h:String(d.getUTCHours()).padStart(2,'0')+':00',day:d.getUTCDate()};}
  draw(){
    const g=this.ctx,W=this.W,H=this.H,cb=H-this.pb,ce=W-this.pr;g.fillStyle=TV.bg;g.fillRect(0,0,W,H);
    // watermark
    g.save();g.fillStyle='rgba(255,255,255,.045)';g.font='700 '+Math.round(Math.min(46,W/12))+'px "Source Sans 3", Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(this.o.sym,ce/2,(this.pt+cb)/2);g.restore();
    // grid + price axis
    const step=niceStep((this.hi-this.lo)/6);g.font='11px "Source Sans 3", Arial, sans-serif';g.textAlign='left';g.textBaseline='middle';
    for(let p=Math.ceil(this.lo/step)*step;p<=this.hi;p+=step){const y=this.y(p);g.strokeStyle=TV.grid;g.lineWidth=1;g.beginPath();g.moveTo(0,y);g.lineTo(ce,y);g.stroke();g.fillStyle=TV.txt;g.fillText(p.toFixed(step<1?2:(step<10?1:0)),ce+8,y);}
    // time axis
    const n=Math.min(this.show,this.C.length);let lastDay=null,lastX=-99;g.textAlign='center';
    for(let i=this.s0;i<this.C.length;i++){const t=this.tl(this.T[i]);const x=this.x(i);if(t.day!==lastDay){lastDay=t.day;if(x-lastX>46){g.strokeStyle=TV.grid;g.beginPath();g.moveTo(x,this.pt);g.lineTo(x,cb);g.stroke();g.fillStyle=TV.txt;g.fillText(t.d,x,cb+12);lastX=x;}}}
    g.strokeStyle=TV.axis;g.beginPath();g.moveTo(ce+.5,0);g.lineTo(ce+.5,cb);g.lineTo(0,cb+.5);g.stroke();
    g.save();g.beginPath();g.rect(0,0,ce,cb);g.clip();
    for(const o of this.ov) if(o.under) o.f(g,this);
    const bw=Math.max(1.5,this.cw*.7);
    for(let i=this.s0;i<n;i++){
      if(this.o.hideFrom!=null&&i>=this.o.hideFrom)break;
      const c=this.C[i],x=Math.round(this.x(i))+.5,up=c.c>=c.o;g.strokeStyle=g.fillStyle=up?TV.up:TV.dn;
      g.beginPath();g.moveTo(x,this.y(c.h));g.lineTo(x,this.y(c.l));g.lineWidth=1;g.stroke();
      const y1=this.y(Math.max(c.o,c.c)),y2=this.y(Math.min(c.o,c.c));g.fillRect(Math.round(x-bw/2),y1,Math.max(1,Math.round(bw)),Math.max(1,y2-y1));
    }
    let lastI=(this.o.hideFrom!=null?Math.min(this.o.hideFrom,n):n)-1;
    if(this.o.hideFrom!=null){const x0=this.x(this.o.hideFrom)-this.cw/2;g.fillStyle='rgba(30,34,45,.92)';g.fillRect(x0,this.pt,ce-x0,cb-this.pt);g.fillStyle='#e7b94f';g.font='700 40px "Source Sans 3", Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('?',(x0+ce)/2,(this.pt+cb)/2);}
    for(const o of this.ov) if(!o.under) o.f(g,this);
    if(this.box) this.drawBox(this.box,'user');
    g.restore();
    // last price label
    if(lastI>=0){const c=this.C[lastI],y=this.y(c.c),col=c.c>=c.o?TV.up:TV.dn;g.setLineDash([1,2]);g.strokeStyle=col;g.beginPath();g.moveTo(this.x(lastI),y);g.lineTo(ce,y);g.stroke();g.setLineDash([]);g.fillStyle=col;g.fillRect(ce+1,y-9,this.pr-2,18);g.fillStyle='#fff';g.font='600 11px "Source Sans 3", Arial';g.textAlign='left';g.textBaseline='middle';g.fillText(c.c.toFixed(2),ce+6,y);}
    // crosshair
    if(this.mx!=null&&this.mx<ce&&this.my<cb){const i=this.iAt(this.mx),x=this.x(i),y=this.my;g.setLineDash([4,4]);g.strokeStyle=TV.cross;g.lineWidth=1;g.beginPath();g.moveTo(x,this.pt);g.lineTo(x,cb);g.moveTo(0,y);g.lineTo(ce,y);g.stroke();g.setLineDash([]);
      g.fillStyle='#363a45';g.fillRect(ce+1,y-9,this.pr-2,18);g.fillStyle='#fff';g.font='600 11px "Source Sans 3", Arial';g.textAlign='left';g.textBaseline='middle';g.fillText(this.pAt(y).toFixed(2),ce+6,y);
      const t=this.tl(this.T[i]);const lab=t.d+' '+t.h;g.font='600 11px "Source Sans 3", Arial';const tw=g.measureText(lab).width+12;g.fillStyle='#363a45';g.fillRect(x-tw/2,cb+1,tw,this.pb-2);g.fillStyle='#fff';g.textAlign='center';g.fillText(lab,x,cb+12);
      const cc=this.C[i];if(cc&&(this.o.hideFrom==null||i<this.o.hideFrom)){g.textAlign='left';g.font='11px "Source Sans 3", Arial';const col=cc.c>=cc.o?TV.up:TV.dn;const s=[['O',cc.o],['H',cc.h],['L',cc.l],['C',cc.c]];let xx=8;s.forEach(([k,v])=>{g.fillStyle=TV.txt;g.fillText(k,xx,16);xx+=10;g.fillStyle=col;const tx=v.toFixed(2);g.fillText(tx,xx,16);xx+=g.measureText(tx).width+8;});}}
  }
  drawBox(b,kind){const g=this.ctx;const x1=this.x(Math.min(b.i0,b.i1))-this.cw/2, x2=kind==='user'?this.x(Math.max(b.i0,b.i1))+this.cw/2:this.W-this.pr;const y1=this.y(Math.max(b.top,b.bot)),y2=this.y(Math.min(b.top,b.bot));
    const col=b.side==='supply'?'242,54,69':'8,153,129';g.fillStyle=kind==='user'?'rgba(231,185,79,.18)':`rgba(${col},.2)`;g.strokeStyle=kind==='user'?'#e7b94f':`rgb(${col})`;g.lineWidth=1.4;g.setLineDash(kind==='user'?[6,4]:[]);g.fillRect(x1,y1,x2-x1,y2-y1);g.strokeRect(x1,y1,x2-x1,y2-y1);g.setLineDash([]);}
  add(f,under){this.ov.push({f,under});return this;} clear(){this.ov=[];return this;}
}
function niceStep(r){const p=Math.pow(10,Math.floor(Math.log10(r)));const m=r/p;return (m<1.5?1:m<3?2:m<7?5:10)*p;}
function label(g,ch,x,y,t,col,size){size=size||14;g.save();g.font=`${size}px ${URF}`;g.textAlign='center';g.textBaseline='middle';g.direction='ltr';const w=g.measureText(t).width+16;const h=size*2.3;g.fillStyle='rgba(8,14,28,.88)';g.strokeStyle=col||'#e7b94f';g.lineWidth=1;g.beginPath();g.roundRect?g.roundRect(x-w/2,y-h/2,w,h,7):g.rect(x-w/2,y-h/2,w,h);g.fill();g.stroke();g.fillStyle=col||'#e7b94f';g.fillText(t,x,y-size*.12);g.restore();}
function band(i0,i1,col){return (g,c)=>{g.fillStyle=col;g.fillRect(c.x(i0)-c.cw/2,c.pt,c.x(i1)-c.x(i0)+c.cw,c.H-c.pt-c.pb);};}
function zoneOv(k,full){return (g,c)=>{c.drawBox({i0:k.b0,i1:c.C.length-1,top:k.prox,bot:k.dist,side:k.side},'answer');if(full){g.save();g.setLineDash([4,3]);g.strokeStyle='#f1c86a';const yp=c.y(k.prox),yd=c.y(k.dist);g.beginPath();g.moveTo(c.x(k.b0)-c.cw/2,yp);g.lineTo(c.W-c.pr,yp);g.moveTo(c.x(k.b0)-c.cw/2,yd);g.lineTo(c.W-c.pr,yd);g.stroke();g.restore();label(g,c,c.W-c.pr-48,yp+(k.side==='demand'?-16:22),'Proximal','#f1c86a',12);label(g,c,c.W-c.pr-48,yd+(k.side==='demand'?22:-16),'Distal','#f1c86a',12);}};}
function legsOv(k){return (g,c)=>{const top=k.side==='demand';
  const yy=i=>top?c.y(c.C[i].h)-22:c.y(c.C[i].l)+26;
  const mi=(a,b)=>Math.round((a+b)/2);
  label(g,c,c.x(mi(k.li0,k.li1)),Math.min(c.H-30,Math.max(24,top?c.y(Math.max(...c.C.slice(k.li0,k.li1+1).map(x=>x.h)))-20:c.y(Math.min(...c.C.slice(k.li0,k.li1+1).map(x=>x.l)))+26)),'Leg-in','#9aa8c3',12);
  label(g,c,c.x(mi(k.b0,k.b1)),Math.min(c.H-30,Math.max(24,top?c.y(k.dist)+28:c.y(k.dist)-24)),'Base','#f1c86a',13);
  label(g,c,c.x(mi(k.lo0,k.lo1)),Math.min(c.H-30,Math.max(24,yy(k.lo1))),'Leg-out',top?'#2fbf7f':'#e5535f',12);};}


function hlineOv(p,i0,txt,col,dash){return (g,c)=>{const y=c.y(p);g.save();g.strokeStyle=col;g.lineWidth=2;if(dash)g.setLineDash(dash);g.beginPath();g.moveTo(c.x(i0)-c.cw/2,y);g.lineTo(c.W-c.pr,y);g.stroke();g.restore();if(txt)label(g,0,c.W-c.pr-70,y+(txt.up?-18:20),txt.t,col,12);};}
function arrowOv(i0,p0,i1,p1,col){return (g,c)=>{const x0=c.x(i0),y0=c.y(p0),x1=c.x(i1),y1=c.y(p1);g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=2.5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();const a=Math.atan2(y1-y0,x1-x0);g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-12*Math.cos(a-.4),y1-12*Math.sin(a-.4));g.lineTo(x1-12*Math.cos(a+.4),y1-12*Math.sin(a+.4));g.fill();g.restore();};}
function letterOv(i,p,ch,col,below){return (g,c)=>{const x=c.x(i),y=c.y(p)+(below?26:-26);g.save();g.fillStyle=col;g.beginPath();g.arc(x,y,14,0,7);g.fill();g.fillStyle='#0b1324';g.font='800 15px "Source Sans 3", Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,x,y+1);g.restore();};}
function bodyPctOv(i0,i1){return (g,c)=>{for(let i=i0;i<=i1;i++){const k=c.C[i],r=k.h-k.l,b=Math.abs(k.c-k.o),pct=Math.round(b/r*100);const x=c.x(i)+c.cw*.55;g.save();g.strokeStyle='#e7b94f';g.lineWidth=1.2;g.beginPath();g.moveTo(x,c.y(k.h));g.lineTo(x+5,c.y(k.h));g.moveTo(x,c.y(k.l));g.lineTo(x+5,c.y(k.l));g.moveTo(x+5,c.y(k.h));g.lineTo(x+5,c.y(k.l));g.stroke();g.restore();label(g,0,x+26,c.y(k.h)-14-(i-i0)*24,'Body '+pct+'%','#f1c86a',11);}};}
const lo=(C,a,b)=>Math.min(...C.slice(a,b+1).map(x=>x.l)), hi=(C,a,b)=>Math.max(...C.slice(a,b+1).map(x=>x.h));

/* ---------- extra overlays ---------- */
function ringOv(i,col,txt){return (g,c)=>{const k=c.C[i];if(!k)return;const x=c.x(i),y1=c.y(k.h)-6,y2=c.y(k.l)+6;g.save();g.strokeStyle=col||'#e7b94f';g.lineWidth=2;g.beginPath();g.ellipse(x,(y1+y2)/2,Math.max(9,c.cw*.75),(y2-y1)/2+4,0,0,7);g.stroke();g.restore();if(txt)label(g,0,x,y1-18,txt,col||'#e7b94f',12);};}
function dotOv(i,p,col){return (g,c)=>{if(!c.C[i])return;g.save();g.fillStyle=col||'#e7b94f';g.strokeStyle='#131722';g.lineWidth=2;g.beginPath();g.arc(c.x(i),c.y(p),5.5,0,7);g.fill();g.stroke();g.restore();};}
function regionOv(a,b){return band(a,b,'rgba(79,143,224,.13)');}
function textOv(i,p,t,col,size){return (g,c)=>label(g,0,c.x(i),c.y(p),t,col||'#f1c86a',size||12);}
function boxOv(i0,i1,top,bot,col){return (g,c)=>{const x1=c.x(i0)-c.cw/2,x2=c.x(i1)+c.cw/2,y1=c.y(top),y2=c.y(bot);g.save();g.strokeStyle=col;g.fillStyle=col.replace('rgb','rgba').replace(')',',.12)');g.lineWidth=1.5;g.setLineDash([5,4]);g.fillRect(x1,y1,x2-x1,y2-y1);g.strokeRect(x1,y1,x2-x1,y2-y1);g.restore();};}
/* big candle diagrams for anatomy: spec {cs:[{o,h,l,c,t}], show:['ohlc','body','wick','range','pct']} */
function candleDiag(g,W,H,spec){const cs=spec.cs;let hi_=-1e9,lo_=1e9;cs.forEach(c=>{hi_=Math.max(hi_,c.h);lo_=Math.min(lo_,c.l);});const pad=(hi_-lo_)*.12;hi_+=pad;lo_-=pad;
  const y=p=>20+(hi_-p)/(hi_-lo_)*(H-50);const n=cs.length;const sh=spec.show||[];
  cs.forEach((c,i)=>{const x=W*(i+1)/(n+1);const up=c.c>=c.o;const col=up?TV.up:TV.dn;const bw=Math.min(90,W/(n+1)*.35);
    g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.moveTo(x,y(c.h));g.lineTo(x,y(c.l));g.stroke();g.fillStyle=col;const yb=y(Math.max(c.o,c.c)),yb2=y(Math.min(c.o,c.c));g.fillRect(x-bw/2,yb,bw,Math.max(2,yb2-yb));
    const lab=(yy,t,side,cl)=>{g.save();g.strokeStyle=cl||'#9aa8c3';g.setLineDash([3,3]);g.lineWidth=1;const x2=side>0?x+bw/2+34:x-bw/2-34;g.beginPath();g.moveTo(side>0?x+bw/2+4:x-bw/2-4,yy);g.lineTo(x2,yy);g.stroke();g.restore();label(g,0,side>0?x2+44:x2-44,yy,t,cl||'#cfd6e6',12);};
    const sd=n>1?(i<n/2?-1:1):1;if(sh.includes('ohlc')){lab(y(c.h),'High',sd,'#e7b94f');lab(y(c.l),'Low',sd,'#e7b94f');lab(y(c.o),'Open',n>1?sd:-1);lab(y(c.c),'Close',n>1?sd:-1,col);}
    if(sh.includes('body')){g.save();g.strokeStyle='#e7b94f';g.lineWidth=2;g.strokeRect(x-bw/2-6,yb-6,bw+12,(yb2-yb)+12);g.restore();label(g,0,x,(yb+yb2)/2,'Body','#f1c86a',12);}
    if(sh.includes('wick')){if(y(c.h)<yb-8)label(g,0,x+bw/2+56,(y(c.h)+yb)/2,'Upper wick','#4f8fe0',11);if(y(c.l)>yb2+8)label(g,0,x+bw/2+56,(y(c.l)+yb2)/2,'Lower wick','#4f8fe0',11);}
    if(sh.includes('range')){const xr=x-bw/2-30;g.save();g.strokeStyle='#9aa8c3';g.lineWidth=1.5;g.beginPath();g.moveTo(xr,y(c.h));g.lineTo(xr,y(c.l));g.moveTo(xr-5,y(c.h));g.lineTo(xr+5,y(c.h));g.moveTo(xr-5,y(c.l));g.lineTo(xr+5,y(c.l));g.stroke();g.restore();label(g,0,xr-34,(y(c.h)+y(c.l))/2,'Range','#cfd6e6',11);}
    if(sh.includes('pct')){const pct=Math.round(Math.abs(c.c-c.o)/(c.h-c.l)*100);label(g,0,x,H-14,(c.t?c.t+' · ':'')+'Body '+pct+'%','#f1c86a',12);}
    else if(c.t)label(g,0,x,H-14,c.t,'#cfd6e6',12);});}
function polyOv(pts,col,labels){return (g,c)=>{if(!pts.length)return;g.save();g.strokeStyle=col||'#e7b94f';g.lineWidth=2;g.beginPath();pts.forEach(([i,p],j)=>{const x=c.x(i),y=c.y(p);j?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();g.restore();
  if(labels!==false)pts.forEach(([i,p,t,up])=>{if(!t)return;const isH=up!=null?up:(t==='HH'||t==='LH'||t==='H'||t==='SH');const col2=(t==='HH'||t==='HL')?'#089981':(t==='LH'||t==='LL')?'#f23645':'#e7b94f';label(g,0,c.x(i),c.y(p)+(isH?-18:20),t,col2,12);});};}
/* realistic walk generator for non-zone charts: {seed,n,trend:'up'|'down'|'range',u} */
function walk(sp){const r=rng(sp.seed),u=sp.u||3,n=sp.n||60,C=[];let p=2600+Math.floor(r()*300);const R=(a,b)=>a+(b-a)*r();
  const drift=sp.trend==='up'?.28:sp.trend==='down'?-.28:0;const mid=p;let dir=1,left=0;
  for(let i=0;i<n;i++){if(left<=0){dir=-dir;left=3+Math.floor(r()*4);}left--;
    let b=(dir*R(.2,.8)+R(-.5,.5)+drift*(dir>0?1.6:.4)*(sp.trend==='down'?-1:1)*(sp.trend?1:0))*u;
    if(sp.trend==='range'){b=(dir*R(.25,.8)+R(-.45,.45))*u;if((p-mid)>4*u)b=-Math.abs(b);if((mid-p)>4*u)b=Math.abs(b);}
    const o=p;p=p+b;C.push({o,c:p,h:Math.max(o,p)+R(.1,.7)*u,l:Math.min(o,p)-R(.1,.7)*u});}
  return {C,key:{u},sym:'EXAMPLE CHART'};}
function D(x){if(!x)return null;if(x.sp)return gen(x.sp);if(x.walk)return walk(x.walk);if(x.data)return JSON.parse(JSON.stringify(L.DATA[x.data]));if(x.C)return JSON.parse(JSON.stringify(x));return JSON.parse(JSON.stringify(x));}

/* ---------- storage (per lesson + global) ---------- */
const L=window.LESSON_FN({band,zoneOv,legsOv,label,hlineOv,arrowOv,letterOv,bodyPctOv,ringOv,regionOv,textOv,boxOv,lo,hi,TV,candleDiag,polyOv,dotOv});const KEY='qft_sd_'+L.id;const GKEY='qft_sd_global';
let S={xp:0,pass:{},best:{},quiz:{},quizXp:{},pred:{},cmp:false,own:'',ownSaved:false,fc:{},fcXp:{},conf:[],journal:[],badges:{},speedBest:0,once:{}};
let G={xp:0,days:[],lessons:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)S=Object.assign(S,s);}catch(e){}
try{const g=JSON.parse(localStorage.getItem(GKEY)||'null');if(g)G=Object.assign(G,g);}catch(e){}
const TASKS=L.TASKS||[];
function save(){G.lessons[L.id]={pass:Object.values(S.pass).filter(Boolean).length,total:TASKS.length,xp:S.xp};try{localStorage.setItem(KEY,JSON.stringify(S));localStorage.setItem(GKEY,JSON.stringify(G));}catch(e){}}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
function toast(t){const e=$('#toast');if(!e)return;e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),2400);}
function today(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function streak(){const set=new Set(G.days);let n=0;const d=new Date();for(;;){const k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(set.has(k)){n++;d.setDate(d.getDate()-1);}else break;}return n;}
function touch(){const t=today();if(!G.days.includes(t)){G.days.push(t);}}
function addXP(n,why){if(!n)return;S.xp+=n;G.xp+=n;touch();save();hud();if(why)toast('+'+n+' XP · '+why);checkBadges();}
function once(key,n,why){if(S.once[key])return false;S.once[key]=1;addXP(n,why);return true;}
function hud(){const lv=Math.floor(G.xp/100)+1;$('#hLv').textContent=lv;$('#hXp').textContent=G.xp;$('#hBar').style.width=(G.xp%100)+'%';$('#hStreak').textContent=streak();$('#hPass').textContent=Object.values(S.pass).filter(Boolean).length+'/'+TASKS.length;}
function esc(s){return String(s).replace(/</g,'&lt;');}

/* ---------- animation ---------- */
let anC=null,anD=null,anI=0,anTimer=null;
function anRender(){const st=L.ANIM.steps[anI];anC.show=st.n?st.n(anD.key,anD.C):anD.C.length;anC.clear();(st.ov?st.ov(anD.key,anD.C):[]).forEach((f,j)=>anC.add(f,j===0&&st.under!==false));anC.draw();$('#capAnim').innerHTML=(anI+1)+'/'+L.ANIM.steps.length+' — '+st.t;}
function stopAn(){clearInterval(anTimer);anTimer=null;$('#anPlay').textContent='▶ Play';}
function anDone(){if(anI>=L.ANIM.steps.length-1)once('anim',5,'Animation complete');}
function anInit(){if(!L.ANIM||!$('#cvAnim'))return;anD=D(L.ANIM.data);anC=new Chart($('#cvAnim'),anD);anI=0;anRender();
  $('#anPlay').onclick=()=>{if(anTimer){stopAn();return;}if(anI>=L.ANIM.steps.length-1)anI=0;anRender();$('#anPlay').textContent='⏸ Pause';anTimer=setInterval(()=>{if(anI<L.ANIM.steps.length-1){anI++;anRender();}if(anI>=L.ANIM.steps.length-1){stopAn();anDone();}},2800);};
  $('#anStep').onclick=()=>{stopAn();if(anI<L.ANIM.steps.length-1){anI++;anRender();}anDone();};
  $('#anReset').onclick=()=>{stopAn();anI=0;anRender();};}

/* ---------- concept minis ---------- */
const miniC={};
function miniInit(){for(const id in (L.MINI||{})){const m=L.MINI[id];const cv=document.getElementById(id);if(!cv)continue;
  if(m.draw){const dpr=window.devicePixelRatio||1;const fit=()=>{const w=cv.getBoundingClientRect().width||600,h=+cv.getAttribute('height');cv.width=w*dpr;cv.height=h*dpr;cv.style.height=h+'px';const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle=TV.bg;g.fillRect(0,0,w,h);m.draw(g,w,h);};fit();miniC[id]={resize:fit};continue;}
  const d=D(m.data||{sp:m.sp});if(m.keep!=null)d.key.keep=m.keep;const c=new Chart(cv,d,m.opt||{});(m.ov?m.ov(d.key,d.C):[]).forEach((f,j)=>c.add(f,(m.under||[0]).includes(j)));c.draw();miniC[id]=c;}}

/* ---------- think ---------- */
let thC=null,thD=null;
function thRender(i){const st=L.THINK.steps[i];thC.clear();(st.ov?st.ov(thD.key,thD.C):[]).forEach((f,j)=>thC.add(f,j===0));thC.draw();$('#capThink').innerHTML=st.t;$$('#thinkSteps .btn').forEach((b,j)=>b.classList.toggle('on',j===i));if(i===L.THINK.steps.length-1)once('think',5,'Trader’s thinking complete');}
function thInit(){if(!L.THINK||!$('#cvThink'))return;thD=D(L.THINK.data);thC=new Chart($('#cvThink'),thD);L.THINK.steps.forEach((s,i)=>{const b=document.createElement('button');b.className='btn';b.textContent=s.b;b.onclick=()=>thRender(i);$('#thinkSteps').appendChild(b);});thRender(0);}

/* ---------- compare ---------- */
let cmpSel=null,cmpCA,cmpCB,cmpDA,cmpDB;
function cmpInit(){if(!L.CMP||!$('#cvCmpA'))return;const M=L.CMP;cmpDA=D(M.A);cmpDB=D(M.B);cmpCA=new Chart($('#cvCmpA'),cmpDA);cmpCB=new Chart($('#cvCmpB'),cmpDB);
  (M.ovA?M.ovA(cmpDA.key,cmpDA.C):[]).forEach(f=>cmpCA.add(f,true));(M.ovB?M.ovB(cmpDB.key,cmpDB.C):[]).forEach(f=>cmpCB.add(f,true));cmpCA.draw();cmpCB.draw();
  $('#cmpReasons').innerHTML=M.reasons.map(r=>`<label class="ck"><input type="checkbox" value="${r[0]}">${r[1]}</label>`).join('');
  $$('#compare .opt').forEach(o=>o.onclick=()=>{cmpSel=o.dataset.k;$$('#compare .opt').forEach(x=>x.classList.toggle('sel',x===o));});
  $('#cmpCheck').onclick=()=>{const rs=$$('#cmpReasons input:checked').map(x=>x.value);if(!cmpSel){toast('Choose A or B first');return;}
    const okSel=cmpSel===M.correct;const good=M.reasons.filter(r=>r[2]).map(r=>r[0]);const okR=good.every(v=>rs.includes(v))&&rs.every(v=>good.includes(v));
    $('#cmpFb').innerHTML=`<div class="fbx ${okSel?'ok':'bad'}">${okSel?'✅ Correct! '+M.okT:'❌ '+M.badT}</div><div class="fbx ${okR?'ok':'mid'}">${M.exp}</div>`;
    if(M.revealA)M.revealA(cmpDA.key,cmpDA.C).forEach(f=>cmpCA.add(f));if(M.revealB)M.revealB(cmpDB.key,cmpDB.C).forEach(f=>cmpCB.add(f));cmpCA.draw();cmpCB.draw();
    if(okSel&&okR)once('cmp',10,'Correct comparison');};}

/* ---------- quiz ---------- */
function quizRender(){const QZ=L.QZ||[];const box=$('#quizBox');if(!box)return;box.innerHTML='';QZ.forEach((q,i)=>{const d=document.createElement('div');d.className='q';d.innerHTML=`<b>${i+1}. ${q[0]}</b><div class="opts">${q[1].map((o,j)=>`<button class="btn" data-j="${j}">${o}</button>`).join('')}</div><div class="exp">💡 ${q[3]}</div>`;
  const mark=(j)=>{d.classList.add('done');d.querySelectorAll('button').forEach((b,bj)=>{b.disabled=true;if(bj===q[2])b.classList.add('right');else if(bj===j)b.classList.add('wrong');});};
  if(S.quiz[i]!=null)mark(S.quiz[i]);
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;S.quiz[i]=j;const first=!S.quizXp[i];if(j===q[2]&&first)S.quizXp[i]=1;save();mark(j);if(j===q[2]&&first)addXP(5,'Correct answer');quizScore();});
  box.appendChild(d);});quizScore();}
function quizScore(){const QZ=L.QZ||[];const n=QZ.filter((q,i)=>S.quiz[i]===q[2]).length;$('#qzScore').textContent=n+'/'+QZ.length;if(Object.keys(S.quiz).length===QZ.length&&!$('#qzRetry')){const r=document.createElement('button');r.className='btn';r.id='qzRetry';r.textContent='↺ Retake quiz';r.onclick=()=>{S.quiz={};save();quizRender();};$('#quizBox').appendChild(r);}}

/* ---------- practice lab ---------- */
let cur=0,gTask=null,labC=null,side='demand',conf=null,checked=false,drag=null,picks=new Set(),lvl=null;
function dotsRender(){const d=$('#dots');d.innerHTML='';TASKS.forEach((t,i)=>{const b=document.createElement('button');b.className='dot'+(i===cur?' cur':'')+(S.pass[i]?' pass':(S.best[i]!=null?' fail':''));b.textContent=i+1;b.title=t.tag;const s=document.createElement('span');s.className='t';s.textContent=t.tag[0];if(t.tag!=='SOLO')b.appendChild(s);b.onclick=()=>load(i);d.appendChild(b);});$('#labScore').textContent=Object.values(S.pass).filter(Boolean).length+'/'+TASKS.length;speedLock();hud();}
function taskOverlays(T){const k=gTask.key,C=gTask.C;const ov=[];if(T.region)ov.push(regionOv(T.region[0],T.region[1]));
  (T.letters||[]).forEach(([i,ch,below])=>ov.push(letterOv(i,below?C[i].l:C[i].h,ch,'#e7b94f',below)));
  (T.rings||[]).forEach(([i,col,t])=>ov.push(ringOv(i,col,t)));
  (T.dots||[]).forEach(([i,p,col])=>ov.push(dotOv(i,p,col)));
  (T.lines||[]).forEach(([p,t,col,dash])=>ov.push(hlineOv(p,T.region?T.region[0]:0,t?{t,up:true}:null,col||'#e7b94f',dash)));
  if(T.zone)ov.push(zoneOv(k));
  if(T.wrongBox){const w=T.wrongBox;ov.push((g,c)=>c.drawBox(w,'user'));}
  if(T.ov)T.ov(k,C).forEach(f=>ov.push(f));
  return ov;}
function navUpd(){const p=$('#prevBtn'),n=$('#nextBtn');if(p)p.classList.toggle('hide',cur<=0);if(n)n.classList.toggle('hide',cur>=TASKS.length-1);const e=$('#labEnd');if(e)e.classList.toggle('hide',cur<TASKS.length-1);}
function load(i){cur=i;navUpd();checked=false;conf=null;picks=new Set();lvl=null;const T=TASKS[i];gTask=D(T.chart);if(T.keep!=null)gTask.key.keep=T.keep;else if(T.region&&gTask.key&&gTask.key.keep==null&&gTask.key.li0==null)gTask.key.keep=T.region[0];labC=new Chart($('#cvLab'),gTask,{fit:true,maxH:360});labC.box=null;labC.noZone=false;
  taskOverlays(T).forEach((f,j)=>labC.add(f,j===0&&!!T.region));
  $('#taskTitle').textContent='Chart '+(i+1)+' / '+TASKS.length;$('#taskTag').textContent=T.tag;$('#taskText').innerHTML=T.t;$('#labFb').innerHTML='';$('#ansBtn').disabled=true;
  $$('#confBox .btn').forEach(b=>b.classList.remove('on'));$('#patSel').value='';$('#noZone').classList.remove('on');T._hinted=false;
  const kind=T.kind;$('#cvLab').classList.toggle('drawing',kind==='draw');$$('.tool-draw').forEach(e=>e.style.display=kind==='draw'?'':'none');$('#clearBox').style.display=(kind==='draw'||kind==='pick'||kind==='level')?'':'none';
  $('#noZone').style.display=(kind==='draw'||(kind==='pick'&&T.allowNone))?'':'none';$('#noZone').innerHTML=kind==='draw'?'🚫 No valid zone':'🚫 None';
  $('#hintBtn').style.display=T.hint?'':'none';$('#drawTools').style.display=kind==='mcq'?'none':'flex';
  $('#mcqBox').innerHTML=kind==='mcq'?T.opts.map((o,j)=>`<button class="btn" style="display:block;width:100%;text-align:right;margin:4px 0" data-j="${j}">${o}</button>`).join(''):'';
  if(kind==='mcq'){T._pick=null;$$('#mcqBox .btn').forEach(b=>b.onclick=()=>{$$('#mcqBox .btn').forEach(x=>x.classList.remove('on'));b.classList.add('on');T._pick=+b.dataset.j;});}
  labC.draw();dotsRender();}
function pickOv(){return (g,c)=>{picks.forEach(i=>{const k=c.C[i];const x=c.x(i);g.save();g.strokeStyle='#e7b94f';g.lineWidth=2.4;g.beginPath();g.ellipse(x,(c.y(k.h)+c.y(k.l))/2,Math.max(9,c.cw*.75),(c.y(k.l)-c.y(k.h))/2+8,0,0,7);g.stroke();g.fillStyle='#e7b94f';g.beginPath();g.arc(x,c.y(k.h)-14,4,0,7);g.fill();g.restore();});
  if(lvl!=null){const y=c.y(lvl);g.save();g.strokeStyle='#e7b94f';g.lineWidth=2;g.setLineDash([6,4]);g.beginPath();g.moveTo(0,y);g.lineTo(c.W-c.pr,y);g.stroke();g.restore();g.fillStyle='#e7b94f';g.fillRect(c.W-c.pr+1,y-9,c.pr-2,18);g.fillStyle='#1b1200';g.font='700 11px "Source Sans 3", Arial';g.textAlign='left';g.textBaseline='middle';g.fillText(lvl.toFixed(2),c.W-c.pr+6,y);}};}
function labInit(){if(!$('#cvLab'))return;
  $$('#drawTools [data-type]').forEach(b=>b.onclick=()=>{side=b.dataset.type;$$('#drawTools [data-type]').forEach(x=>x.classList.toggle('on',x===b));if(labC&&labC.box){labC.box.side=side;labC.draw();}});
  $$('#confBox .btn').forEach(b=>b.onclick=()=>{conf=+b.dataset.c;$$('#confBox .btn').forEach(x=>x.classList.toggle('on',x===b));});
  $('#clearBox').onclick=()=>{if(checked)return;labC.box=null;labC.noZone=false;picks=new Set();lvl=null;$('#noZone').classList.remove('on');labC.draw();};
  $('#noZone').onclick=()=>{if(checked)return;labC.box=null;picks=new Set();labC.noZone=!labC.noZone;$('#noZone').classList.toggle('on',labC.noZone);labC.draw();};
  $('#hintBtn').onclick=()=>{const T=TASKS[cur];if(T.hintOv)T.hintOv(gTask.key,gTask.C).forEach(f=>labC.add(f,true));else if(gTask.key.b0!=null)labC.add(band(gTask.key.b0,gTask.key.b1,'rgba(231,185,79,.22)'),true);labC.draw();$('#labFb').innerHTML=`<div class="fbx mid">💡 ${T.hint}</div>`;T._hinted=true;};
  $('#nextBtn').onclick=()=>{if(cur<TASKS.length-1)load(cur+1);};
  if($('#prevBtn'))$('#prevBtn').onclick=()=>{if(cur>0)load(cur-1);};
  const cv=$('#cvLab');const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  cv.addEventListener('pointerdown',e=>{const T=TASKS[cur];if(checked)return;const p=pos(e);
    if(T.kind==='draw'){cv.setPointerCapture(e.pointerId);drag={i:labC.iAt(p.x),p:labC.pAt(p.y)};labC.noZone=false;$('#noZone').classList.remove('on');}
    else if(T.kind==='pick'){const i=labC.iAt(p.x);if(T.region&&(i<T.region[0]||i>T.region[1])){toast('Pick candles only in the blue area');return;}labC.noZone=false;$('#noZone').classList.remove('on');if(picks.has(i))picks.delete(i);else picks.add(i);ensurePickOv();labC.draw();}
    else if(T.kind==='level'){lvl=labC.pAt(p.y);ensurePickOv();labC.draw();}});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const p=pos(e);labC.box={i0:drag.i,i1:labC.iAt(p.x),top:Math.max(drag.p,labC.pAt(p.y)),bot:Math.min(drag.p,labC.pAt(p.y)),side};labC.draw();});
  cv.addEventListener('pointerup',()=>{drag=null;});
  $('#checkBtn').onclick=check;
  $('#ansBtn').onclick=()=>{const T=TASKS[cur],k=gTask.key,C=gTask.C;labC.clear();taskOverlays(T).forEach((f,j)=>labC.add(f,j===0&&!!T.region));
    if(T.kind==='draw'){if(k.valid)labC.add(zoneOv(k,true));labC.add(legsOv(k));}
    else if(T.kind==='pick')(T.want||[]).forEach(i=>labC.add(ringOv(i,'#089981',T.ansLbl&&T.ansLbl[i]?T.ansLbl[i]:null)));
    else if(T.kind==='level'&&T.ansOv)T.ansOv=T.ansOv;
    if(T.answerOv)T.answerOv(k,C).forEach(f=>labC.add(f));labC.draw();};
  load(0);}
function ensurePickOv(){if(!labC._pk){labC._pk=1;labC.add(pickOv());}}
function check(){const T=TASKS[cur],k=gTask.key;if(checked)return;
  if(conf==null){toast('First choose your confidence (50/75/100)');return;}
  let res;
  if(T.kind==='mcq'){if(T._pick==null){toast('Choose an answer first');return;}const ok=T._pick===T.ans;res={score:ok?100:0,items:[{c:ok?'ok':'bad',t:(ok?'✅ Correct! ':'❌ Correct answer: '+T.opts[T.ans]+'. ')+T.exp}],j:ok?null:{did:'Option chosen: '+T.opts[T._pick],why:T.exp,right:T.opts[T.ans],rule:T.rule||''}};}
  else if(T.kind==='pick')res=checkPick(T);
  else if(T.kind==='level')res=checkLevel(T);
  else res=checkDraw(T,k);
  if(!res)return;
  checked=true;$('#ansBtn').disabled=false;
  S.best[cur]=Math.max(S.best[cur]??-1,res.score);const pass=res.score>=85;
  if(pass&&!S.pass[cur]){S.pass[cur]=true;addXP(T._hinted?10:20,'chart passed');}
  S.conf.push({c:conf,ok:pass});if(res.j)S.journal.unshift(Object.assign({n:cur+1},res.j));save();
  let h=`<div class="row"><span class="score">${res.score}%</span><span>${pass?'✅ Pass':'❌ Try again'}</span></div>`;res.items.forEach(it=>h+=`<div class="fbx ${it.c}">${it.t}</div>`);
  if(!pass)h+=`<div class="row"><button class="btn" id="retry">↺ Try again</button></div>`;
  $('#labFb').innerHTML=h;if($('#retry'))$('#retry').onclick=()=>load(cur);
  if(conf===100&&!pass)$('#labFb').insertAdjacentHTML('beforeend','<div class="fbx mid">🧠 You were 100% sure but the answer was wrong. In trading this «overconfidence» causes losses. Next time check each rule one by one.</div>');
  dotsRender();journalRender();calibRender();}
function checkPick(T){const WY=i=>(T.whyMap&&T.whyMap[i]!=null)?T.whyMap[i]:(T.why?T.why(i,gTask.C):'');const want=new Set(T.want||[]);const tol=T.tol||0;
  if(!want.size){ if(labC.noZone)return {score:100,items:[{c:'ok',t:'✅ Exactly right! '+(T.noneT||'There was no such candle in this part.')}]};
    if(!picks.size){toast('Pick candles or press «None»');return null;}
    return {score:0,items:[{c:'bad',t:'❌ '+(T.noneT||'There was no such candle in this part.')}].concat([...picks].map(i=>({c:'bad',t:'❌ The candle you picked: '+WY(i)}))),j:{did:'Wrong candle picked',why:T.noneT||'',right:'None',rule:T.rule||''}};}
  if(labC.noZone)return {score:0,items:[{c:'bad',t:'❌ Here '+want.size+' The correct candle(s) were there. Press «Show answer» to see.'}],j:{did:'Said «none»',why:'Correct candles were there',right:'Candles with green circles',rule:T.rule||''}};
  if(!picks.size){toast('Click a candle on the chart to pick it');return null;}
  const soft=new Set(T.soft||[]);const matched=new Set(),extra=[],softx=[];picks.forEach(i=>{let m=null;for(const w of want){if(Math.abs(w-i)<=tol&&!matched.has(w)){m=w;break;}}if(m!=null)matched.add(m);else if([...soft].some(s=>Math.abs(s-i)<=tol))softx.push(i);else extra.push(i);});
  const missed=[...want].filter(w=>!matched.has(w));const items=[];
  if(matched.size)items.push({c:'ok',t:`✅ ${matched.size} picked correctly.`});
  missed.forEach(i=>items.push({c:'bad',t:'❌ This candle was missed (green circle): '+WY(i)}));
  extra.forEach(i=>items.push({c:'bad',t:'❌ This should not have been picked: '+WY(i)}));
  softx.forEach(i=>items.push({c:'mid',t:'⚠️ '+(T.softT||'This is a minor swing. It was not counted as wrong, but we only mark the major swings.')}));
  const score=Math.max(0,Math.round(100*(matched.size-extra.length)/want.size));
  if(missed.length||extra.length){labC.clear();taskOverlays(T).forEach((f,j)=>labC.add(f,j===0&&!!T.region));labC._pk=0;ensurePickOv();missed.forEach(i=>labC.add(ringOv(i,'#089981')));extra.forEach(i=>labC.add(ringOv(i,'#f23645')));labC.draw();}
  return {score:Math.min(100,score),items,j:(missed.length||extra.length)?{did:`${extra.length} wrong picks, ${missed.length} missed`,why:T.whyAll||'',right:T.rightT||'',rule:T.rule||''}:null};}
function checkLevel(T){if(lvl==null){toast('Click on the chart to place the line');return null;}const r=T.need;const items=[];let ok=true;
  for(const c of r){const pass=c.op==='>'?lvl>c.v:c.op==='<'?lvl<c.v:(lvl>=c.a&&lvl<=c.b);items.push({c:pass?'ok':'bad',t:(pass?'✅ ':'❌ ')+(pass?c.ok:c.bad)});if(!pass)ok=false;}
  if(T.answerOv){T.answerOv(gTask.key,gTask.C).forEach(f=>labC.add(f));labC.draw();}
  return {score:ok?100:0,items,j:ok?null:{did:'Line '+lvl.toFixed(2)+' placed at',why:items.filter(x=>x.c==='bad').map(x=>x.t).join(' '),right:T.rightT||'',rule:T.rule||''}};}
function checkDraw(T,k){
  const items=[];const sideUr=k.side==='demand'?'Demand':'Supply';const tz=Math.abs(k.prox-k.dist),tol=Math.max(tz*.35,k.u*.35);
  if(!k.valid){if(labC.noZone)return {score:100,items:[{c:'ok',t:'✅ Exactly right! This chart had no valid zone. '+whyInvalid(k)}]};
    if(!labC.box){toast('Draw the zone or press «No valid zone»');return null;}
    return {score:0,items:[{c:'bad',t:'❌ This was a no-entry chart. '+whyInvalid(k)}],j:{did:'Built a zone on a weak structure',why:whyInvalid(k),right:'«No valid zone» means no trade',rule:k.whyR||(k.why==='weak'?'If the leg-out does not have big bodies and speed, there is no zone':'Every base candle’s body is under 50% of its range')}};}
  if(labC.noZone)return {score:0,items:[{c:'bad',t:`❌ A valid ${k.pattern} ${sideUr} The zone was there.`}],j:{did:'Called a valid zone «no zone»',why:'Both a base and a strong leg-out were there',right:`${k.pattern} ${sideUr} Zone`,rule:'First check the strength of the leg-out, then the small candles before it'}};
  const b=labC.box;if(!b){toast('First draw the zone box on the chart');return null;}const pat=$('#patSel').value;if(!pat){toast('Choose pattern');return null;}
  const i0=Math.min(b.i0,b.i1),i1=Math.max(b.i0,b.i1);let sc=0,J=null;const ovI=i1>=k.b0&&i0<=k.b1;const ovP=b.top>=Math.min(k.prox,k.dist)-tol&&b.bot<=Math.max(k.prox,k.dist)+tol;
  if(!ovI||!ovP)return {score:0,items:[{c:'bad',t:'❌ The zone is in the wrong place. A zone always forms on the <b>base</b>.'}],j:{did:'Zone in the wrong place',why:'The zone was built somewhere other than the base',right:'Zone on the base',rule:'First find the leg-out, then the small candles before it'}};
  sc+=30;items.push({c:'ok',t:'✅ Place correct.'});
  if(b.side===k.side){sc+=20;items.push({c:'ok',t:'✅ Side correct.'});}else{items.push({c:'bad',t:`❌ This is a ${sideUr} zone.`});J={did:'Wrong side',why:'Direction of the leg-out',right:sideUr,rule:'Leg-out up = demand, down = supply'};}
  if(pat===k.pattern){sc+=10;items.push({c:'ok',t:'✅ Pattern correct.'});}else items.push({c:'bad',t:`❌ Pattern ${k.pattern} is.`});
  const d=k.side==='demand';const uProx=d?b.top:b.bot,uDist=d?b.bot:b.top;const pe=(uProx-k.prox)*(d?1:-1),de=(uDist-k.dist)*(d?-1:1);
  if(Math.abs(pe)<=tol){sc+=20;items.push({c:'ok',t:'✅ Proximal correct.'});}else{items.push({c:'bad',t:pe>0?'❌ The proximal line has gone into the leg-out.':'❌ The proximal line does not reach the base body.'});J=J||{did:'Wrong proximal',why:'Wrong zone size',right:'Edge of the base body',rule:'Leg-out candle is not in the zone'};}
  if(Math.abs(de)<=tol){sc+=20;items.push({c:'ok',t:'✅ Distal correct.'});}else{items.push({c:'bad',t:de>0?'❌ The distal line is too far from the wick.':'❌ The distal line does not reach the wick.'});J=J||{did:'Wrong distal',why:'Stop loss in the wrong place',right:'Last wick of the base',rule:'Distal = the farthest wick of the base'};}
  return {score:sc,items,j:sc>=85?null:J};}
function whyInvalid(k){return k.whyT?k.whyT:k.why==='weak'?'The leg-out is weak: small bodies and slow movement.':'The base candles have big bodies.';}

/* ---------- journal + calibration ---------- */
function journalRender(){const b=$('#jrBody');if(!b||!S.journal.length)return;b.innerHTML=S.journal.slice(0,30).map(j=>`<tr><td class="mono">${j.n}</td><td>${esc(j.did)}</td><td>${j.why}</td><td>${esc(j.right)}</td><td><b>${esc(j.rule)}</b></td></tr>`).join('');}
function calibRender(){if(!$('#calib'))return;const g={50:[0,0],75:[0,0],100:[0,0]};S.conf.forEach(x=>{g[x.c][0]++;if(x.ok)g[x.c][1]++;});let h='<h4>🎯 Your confidence vs reality</h4>';
  if(!S.conf.length){$('#calib').innerHTML=h+'<p style="font-size:14px;color:var(--muted)">Check charts and you will see here how accurate your confidence is.</p>';return;}
  h+='<table><tr><th>Confidence</th><th>Charts</th><th>Correct</th></tr>';[50,75,100].forEach(c=>{const[a,o]=g[c];h+=`<tr><td class="mono">${c}%</td><td class="mono">${a}</td><td class="mono">${a?Math.round(o/a*100)+'%':'-'}</td></tr>`;});h+='</table>';
  const[a,o]=g[100];if(a>=2&&o/a<.75)h+='<p class="fbx mid">You are wrong even on charts you were 100% sure of. That is overconfidence.</p>';$('#calib').innerHTML=h;}

/* ---------- predict ---------- */
let prI=0,prC=null,prD=null,prDone=false;
function prLoad(){const P=L.PRED.items[prI];prDone=false;prD=D(P.chart);prC=new Chart($('#cvPr'),prD,{hideFrom:P.hide});(P.ov?P.ov(prD.key,prD.C):[]).forEach(f=>prC.add(f,true));prC.draw();$('#prFb').innerHTML='';$('#prBtns').innerHTML=L.PRED.opts.map(o=>`<button class="btn" data-p="${o[0]}">${o[1]}</button>`).join('');
  $$('#prBtns .btn').forEach(b=>b.onclick=()=>{if(prDone)return;prDone=true;const ok=b.dataset.p===P.a;let n=P.hide;const t=setInterval(()=>{n++;prC.o.hideFrom=n;prC.draw();if(n>=prD.C.length){clearInterval(t);prC.o.hideFrom=null;prC.draw();}},110);
    $('#prFb').innerHTML=`<div class="fbx ${ok?'ok':'bad'}">${ok?'✅ Correct guess!':'❌ This time the guess was wrong.'} ${P.e}</div><div class="fbx mid">${L.PRED.note||'Remember: nothing in the market is 100%. We only play with probabilities and always control the risk.'}</div>`;
    if(ok&&!S.pred[prI]){S.pred[prI]=1;addXP(10,'Correct prediction');}save();$('#prScore').textContent=Object.keys(S.pred).length+'/'+L.PRED.items.length;});}
function prInit(){if(!L.PRED||!$('#cvPr'))return;$('#prScore').textContent=Object.keys(S.pred).length+'/'+L.PRED.items.length;$('#prNext').onclick=()=>{prI=(prI+1)%L.PRED.items.length;prLoad();};prLoad();}

/* ---------- speed ---------- */
function speedLock(){const el=$('#speedLock');if(!el)return;const n=Object.values(S.pass).filter(Boolean).length;el.classList.toggle('hide',n>=Math.ceil(TASKS.length*.8)||new URLSearchParams(location.search).has('unlock'));}
let sp={on:false};
function spInit(){if(!L.SPEED||!$('#cvSp'))return;$('#spBtns').innerHTML=L.SPEED.opts.map(o=>`<button class="btn" data-s="${o[0]}">${o[1]}</button>`).join('');
  $$('#spBtns .btn').forEach(b=>b.onclick=()=>spAnswer(b.dataset.s));
  $('#spStart').onclick=()=>{const pool=L.SPEED.items.slice();for(let i=pool.length-1;i>0;i--){const r=Math.floor(Math.random()*(i+1));[pool[i],pool[r]]=[pool[r],pool[i]];}
    clearTimeout(sp.auto);sp={on:true,wait:false,i:0,s:0,t:20,list:pool.slice(0,6)};$('#spS').textContent=0;$('#spFb').innerHTML='';spShow();clearInterval(sp.timer);sp.timer=setInterval(()=>{sp.t--;$('#spTimer').textContent=sp.t;if(sp.t<=0)spAnswer('__timeout');},1000);};}
function spShow(){const it=sp.list[sp.i];const d=D(it.chart);sp.c=new Chart($('#cvSp'),d);(it.ov?it.ov(d.key,d.C):[]).forEach(f=>sp.c.add(f,true));if(it.region)sp.c.add(regionOv(it.region[0],it.region[1]),true);(it.rings||[]).forEach(([i,col])=>sp.c.add(ringOv(i,col||'#e7b94f')));(it.dots||[]).forEach(([i,p,col])=>sp.c.add(dotOv(i,p,col)));(it.lines||[]).forEach(([p,t,col])=>sp.c.add(hlineOv(p,0,t?{t,up:true}:null,col||'#e7b94f',[6,4])));sp.c.draw();sp.t=20;$('#spTimer').textContent=sp.t;$('#spN').textContent=sp.i+1;}
function spAnswer(a){if(!sp.on||sp.wait)return;const it=sp.list[sp.i];const ok=a===it.ans;if(ok)sp.s++;$('#spS').textContent=sp.s;clearInterval(sp.timer);sp.wait=true;
  $$('#spBtns .btn').forEach(b=>{b.disabled=true;b.classList.toggle('g',b.dataset.s===it.ans);b.classList.toggle('r',b.dataset.s===a&&!ok);});
  const lab=(L.SPEED.opts.find(o=>o[0]===it.ans)||[0,it.ans])[1];const last=sp.i+1>=sp.list.length;
  $('#spFb').innerHTML=`<div class="fbx ${ok?'ok':'bad'}">${ok?'✅':'❌'} ${a==='__timeout'?'Time up. ':''}Correct answer for this chart: ${lab}. ${it.e||''}</div><button class="btn pri" id="spNext">${last?'See result':'Next chart ▶'}</button>`;
  const go=()=>{if(!sp.wait)return;sp.wait=false;clearTimeout(sp.auto);$$('#spBtns .btn').forEach(b=>{b.disabled=false;b.classList.remove('g','r');});sp.i++;if(sp.i>=sp.list.length)spEnd();else{$('#spFb').innerHTML='';spShow();sp.timer=setInterval(()=>{sp.t--;$('#spTimer').textContent=sp.t;if(sp.t<=0)spAnswer('__timeout');},1000);}};
  $('#spNext').onclick=go;sp.auto=setTimeout(go,4000);}
function spEnd(){sp.on=false;clearInterval(sp.timer);const pct=Math.round(sp.s/6*100);$('#spFb').insertAdjacentHTML('beforeend',`<div class="fbx mid">⚡ Result: ${sp.s}/6 (${pct}%).</div>`);
  if(sp.s>S.speedBest){const gain=(sp.s-S.speedBest)*5;S.speedBest=sp.s;save();addXP(gain,'New speed round record');}else $('#spFb').insertAdjacentHTML('beforeend','<div class="fbx mid">XP is only given for a new record. Your best: '+S.speedBest+'/6</div>');}

/* ---------- flashcards ---------- */
const FC=L.FC||[];let fcCur=0,fcState='ask',fcTick=0;
function fcPick(){let best=null;FC.forEach((c,i)=>{const s=S.fc[i]||{box:0,due:0};const bs=best==null?null:(S.fc[best]||{box:0,due:0});if(best==null||s.due<bs.due||(s.due===bs.due&&s.box<bs.box))best=i;});return best;}
function fcInfo(){$('#fcInfo').textContent=FC.filter((c,i)=>(S.fc[i]||{box:0}).box>=2).length+'/'+FC.length+' MASTERED';}
function fcRender(){const c=FC[fcCur];$('#fcA').innerHTML=`<small>Question</small><div style="font-size:22px">${c[0]}</div>`;$('#fcB').innerHTML=`<small>Correct answer</small><div style="font-size:19px">${c[1]}</div>`;$('#fcIn').value='';$('#fcIn').disabled=false;$('#fcCmp').innerHTML='';$('#fcMsg').textContent='';$('#fcGrade').style.display='none';$('#fcShowRow').style.display='flex';$('#fcStep').textContent='Step 1: read the question and think of the answer (write it below if you like). Then press «See answer».';fcState='ask';fcInfo();}
function fcNext(){fcCur=fcPick();const card=$('#fcCard');if(card.classList.contains('flip')){card.classList.remove('flip');setTimeout(fcRender,330);}else fcRender();}
function fcReveal(){if(fcState!=='ask')return;fcState='grade';$('#fcCard').classList.add('flip');$('#fcShowRow').style.display='none';$('#fcGrade').style.display='flex';$('#fcIn').disabled=true;const mine=$('#fcIn').value.trim();if(mine)$('#fcCmp').innerHTML=`<div class="fccmp"><div><b>Your answer</b>${esc(mine)}</div><div><b>Correct answer</b>${FC[fcCur][1]}</div></div>`;$('#fcStep').textContent='Step 2: compare your answer with the correct one and be honest: was your answer right or not?';}
function fcGrade(ok){if(fcState!=='grade')return;fcState='done';const s=S.fc[fcCur]||{box:0,due:0};fcTick++;if(ok){s.box=Math.min(4,s.box+1);s.due=fcTick+[1,3,6,10,15][s.box];}else{s.box=0;s.due=fcTick+1;}S.fc[fcCur]=s;
  let msg=ok?'✅ Well done! This card will come back a little later.':'🔁 No problem, this card will come back soon.';if(ok&&s.box>=2&&!S.fcXp[fcCur]){S.fcXp[fcCur]=1;addXP(3,'Card memorised');msg+=' (+3 XP)';}
  save();$('#fcGrade').style.display='none';$('#fcMsg').textContent=msg;fcInfo();setTimeout(fcNext,1400);}
function fcInit(){if(!FC.length||!$('#fcCard'))return;$('#fcCard').onclick=()=>{if(fcState==='ask')fcReveal();};$('#fcShow').onclick=fcReveal;$('#fcYes').onclick=()=>fcGrade(true);$('#fcNo').onclick=()=>fcGrade(false);fcNext();}

/* ---------- own words ---------- */
function ownInit(){if(!$('#ownTxt'))return;$('#ownTxt').value=S.own||'';$('#ownSave').onclick=()=>{const t=$('#ownTxt').value.trim();const all=$$('.ownck').length,n=$$('.ownck:checked').length;if(t.length<40){$('#ownMsg').textContent='Write at least 3 lines.';return;}S.own=t;save();$('#ownMsg').textContent=n===all?'✅ Excellent! All the key points are there.':`You ${all} of ${n} points. Add the rest too.`;if(n>=all-1)once('own',10,'Explained in my own words');};}

/* ---------- badges ---------- */
function BD(){const nt=L.NOTRADE||[];return [['first','🎯','First step','First chart passed',()=>Object.values(S.pass).some(Boolean)],
 ['nt','🛡️',L.NTBADGE||'No-Trade Master','All «none» charts passed',()=>nt.length&&nt.every(i=>S.pass[i])],
 ['full','🏆','Full marks','All charts passed',()=>TASKS.length&&TASKS.every((t,i)=>S.pass[i])],
 ['quiz','🧩','Quiz Champion','All correct in the quiz',()=>(L.QZ||[]).length&&L.QZ.every((q,i)=>S.quiz[i]===q[2])],
 ['pred','🔮','Market reader','All predictions correct',()=>L.PRED&&Object.keys(S.pred).length>=L.PRED.items.length],
 ['speed','⚡','Speed Star','Speed round 5/6 or better',()=>S.speedBest>=5],
 ['calib','🎯','Honest estimate','All five 100%-sure answers correct',()=>{const a=S.conf.filter(x=>x.c===100);return a.length>=5&&a.slice(-5).every(x=>x.ok);}],
 ['streak','🔥','3 days in a row','3 days of practice in a row',()=>streak()>=3]];}
function checkBadges(){let n=0;BD().forEach(b=>{if(!S.badges[b[0]]&&b[4]()){S.badges[b[0]]=1;n++;toast('🏅 New badge: '+b[2]);}});if(n)save();badgeRender();}
function badgeRender(){if(!$('#badgeBox'))return;$('#badgeBox').innerHTML=BD().map(b=>`<div class="badge ${S.badges[b[0]]?'got':''}"><div class="e">${b[1]}</div><b>${b[2]}</b><div style="font-size:12px;color:var(--muted)">${b[3]}</div></div>`).join('');}

/* ---------- init ---------- */
function init(){$$('#myth .card').forEach(c=>c.onclick=()=>{c.classList.toggle('flip');once('myth',3,'');});
  anInit();miniInit();thInit();cmpInit();quizRender();labInit();journalRender();calibRender();prInit();spInit();fcInit();ownInit();badgeRender();hud();speedLock();
  let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{[anC,thC,cmpCA,cmpCB,labC,prC,sp.c,...Object.values(miniC)].forEach(c=>c&&c.resize());},150);});}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(init);
window.__qft={get TASKS(){return TASKS},gen,walk,get gTask(){return gTask},get labC(){return labC},check,get S(){return S},picks:()=>picks,setLvl:v=>{lvl=v;ensurePickOv();labC.draw();}};

})();
