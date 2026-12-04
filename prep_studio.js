window.__prep=async(slotOverride)=>{const Q=(s,r=document)=>r.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));const log=[];
try{
for(let i=0;i<30&&!/L\d\d_K\d/.test(document.body.innerText);i++)await sleep(500);
const M=await (await fetch('https://raw.githubusercontent.com/simplecobra/qaziforextips/shorts-dec/meta.json')).json();
const fn=document.body.innerText.match(/L\d\d_K\d/);
const key=fn?fn[0]:null;const m=M.find(x=>x.file.startsWith(key));if(!m)throw 'no meta '+key;window.__slot=m.slot;
[...document.querySelectorAll('ytcp-button, button')].find(b=>/^Edit draft$/.test(b.innerText.trim()))?.click();
for(let i=0;i<20&&!Q('ytcp-uploads-dialog #title-textarea');i++)await sleep(500);await sleep(800);
const d=Q('ytcp-uploads-dialog');
const setTB=async(sel,text)=>{const el=Q(sel+' #textbox',d);el.focus();document.execCommand('selectAll');document.execCommand('insertText',false,text);el.dispatchEvent(new Event('input',{bubbles:true}));await sleep(300)};
await setTB('#title-textarea',m.title);await setTB('#description-textarea',m.description);
Q('#toggle-button',d)?.click();await sleep(1200);
const ti=Q('#tags-container input, ytcp-chip-bar input',d);ti.focus();document.execCommand('insertText',false,m.tags.join(',')+',');ti.dispatchEvent(new Event('input',{bubbles:true}));await sleep(500);
ti.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:13,bubbles:true}));await sleep(600);
Q('tp-yt-paper-radio-button[name="VIDEO_HAS_ALTERED_CONTENT_NO"]',d)?.click();await sleep(300);
log.push(key+' chips '+d.querySelectorAll('ytcp-chip').length);
Q('#next-button',d).click();await sleep(2500);
const cb=[...d.querySelectorAll('ytcp-checkbox-lit')].find(e=>/None of the above/.test(e.innerText));
const sb=Q('#submit-questionnaire-button',d);
if(cb&&sb&&sb.offsetParent){(cb.querySelector('#checkbox')||cb).click();await sleep(500);sb.click();await sleep(2500);log.push('ad done')}
Q('#next-button',d).click();await sleep(2500);
const rel=[...d.querySelectorAll('ytcp-button, button')].filter(b=>/^Add$/.test(b.innerText.trim()))[0];
if(rel){rel.click();await sleep(2500);const dl=[...document.querySelectorAll('ytcp-dialog, tp-yt-paper-dialog')].find(x=>x.offsetParent&&/Choose specific video/.test(x.innerText));
 const inp=dl.querySelector('input');inp.focus();document.execCommand('insertText',false,'Lesson '+m.lesson);inp.dispatchEvent(new Event('input',{bubbles:true}));await sleep(3500);
 const card=[...dl.querySelectorAll('ytcp-entity-card')].find(c=>c.innerText.trim().endsWith('Lesson '+m.lesson));if(card){card.click();log.push('related ok')}else log.push('related NOTFOUND');await sleep(2000)}
Q('#next-button',d).click();await sleep(2000);Q('#next-button',d).click();await sleep(2500);
Q('#second-container-expand-button',d)?.click();await sleep(1500);
const p=Q('ytcp-datetime-picker',d);p.scrollIntoView({block:'center'});await sleep(600);
const r1=Q('#datepicker-trigger',p).getBoundingClientRect();log.push('slot '+m.slot+' date '+Math.round(r1.x+r1.width/2)+','+Math.round(r1.y+r1.height/2));
}catch(e){log.push('ERR '+e)}window.__log=log.join(' ; ')};
