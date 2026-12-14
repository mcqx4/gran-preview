/* gorgadze-shota.ru — scripts of the home page, the articles and the documents.
   Ported from the «Грань» concept (85-g + 90-core), 14.12.2026. Nothing here hides content: without the script the page
   is complete, only still. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const docEl=document.documentElement,root=$('.site')||document.body;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
const PHONE='+7 926 673-73-73',TEL='tel:+79266737373';

/* ---------- Яндекс Метрика: switched on by putting the counter number into <html data-ym="…"> ---------- */
const YM=+(docEl.dataset.ym||0);
if(YM){
  (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();
    k=e.createElement(t),a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');
  window.ym(YM,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
}
const goal=g=>{try{if(YM&&window.ym)window.ym(YM,'reachGoal',g)}catch(e){}};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="tel:"],a[href^="mailto:"]');if(a)goal(a.href.startsWith('tel:')?'call':'mail')});

/* ---------- where the visitor came from (first visit, or a new advertising link): goes with the booking ---------- */
const SRC='gz-src';
try{
  const q=new URLSearchParams(location.search),o={};
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','yclid','gclid'].forEach(k=>{const v=q.get(k);if(v)o[k]=v.slice(0,160)});
  const has=Object.keys(o).length;
  if(has||!localStorage.getItem(SRC)){
    const ref=document.referrer||'';
    o.ref=ref&&!ref.startsWith(location.origin)?ref.slice(0,240):'';o.land=location.pathname.slice(0,160);o.at=new Date().toISOString();
    localStorage.setItem(SRC,JSON.stringify(o));
  }
}catch(e){}
const source=()=>{try{return JSON.parse(localStorage.getItem(SRC)||'{}')}catch(e){return {}}};

/* ---------- smooth scrolling (Lenis) for mouse and trackpad; touch keeps the native feel ---------- */
let lenis=null;
if(!reduce&&fine&&window.Lenis){
  try{lenis=new window.Lenis({lerp:.1,smoothWheel:true});const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}catch(e){lenis=null}
}
window.__gz={lenis};
const bar=$('.g-bar');
const hdr=()=>bar?bar.offsetHeight:0;
const setHdr=()=>docEl.style.setProperty('--hdr',hdr()+'px');
setHdr();addEventListener('resize',setHdr);
/* a jump to a section stops under the sticky bar */
function glide(el){
  const off=hdr()-1;
  if(el===root||el.id==='top'){if(lenis)lenis.scrollTo(0,{duration:1.4});else scrollTo({top:0,behavior:reduce?'auto':'smooth'});return}
  if(lenis)lenis.scrollTo(el,{offset:-off,duration:1.5});
  else scrollTo({top:el.getBoundingClientRect().top+scrollY-off,behavior:reduce?'auto':'smooth'});
}
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href*="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname!==location.pathname||!u.hash)return;
  const t=document.getElementById(decodeURIComponent(u.hash.slice(1)));if(!t)return;
  e.preventDefault();glide(t);
  if(u.hash!=='#top')history.replaceState(null,'',u.hash);else history.replaceState(null,'',location.pathname+location.search);
  if(t.id==='zapis'){const d=$('.g-days button[aria-pressed="true"]');if(d)setTimeout(()=>d.focus({preventScroll:true}),900)}
});

/* ---------- the first screen arrives once the type is in: the name rises, the portrait opens along its edge ---------- */
const fontsIn=document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,800))]):Promise.resolve();
const arrive=()=>{if(root.classList.contains('pre'))requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('pre')))};
if(reduce)root.classList.remove('pre');
setTimeout(()=>root.classList.remove('pre'),1600); /* a tab opened in the background gets no frames */

/* the name: each line is measured in the loaded font and both lines are set to the width of the column */
const h1=$('.g-hero h1');
function fit(){
  if(!h1||!h1.offsetWidth)return;
  for(let k=0;k<3;k++)[['.g-h1a','--ra'],['.g-h1b','--rb']].forEach(([sel,v])=>{
    const ln=h1.querySelector(sel);if(!ln)return;
    const fs=parseFloat(getComputedStyle(ln).fontSize)||100;
    const p=document.createElement('span');p.className=ln.className;p.textContent=ln.textContent;
    p.style.cssText='position:absolute;left:-9999px;top:0;display:inline-block;overflow:visible;visibility:hidden;font-size:'+fs+'px;white-space:nowrap';
    h1.append(p);const w=p.getBoundingClientRect().width/fs;p.remove();
    if(w>1)h1.style.setProperty(v,(w*1.006).toFixed(4));
  });
}
if(h1){let ft=0;addEventListener('resize',()=>{clearTimeout(ft);ft=setTimeout(fit,140)})}

/* optical margin: a large line starts exactly where its column starts (the side bearing of the first letter is taken back) */
const STRETCH=[[56,'ultra-condensed'],[68,'extra-condensed'],[81,'condensed'],[93,'semi-condensed'],[999,'normal']];
async function optical(scope){
  if(!document.fonts||!document.fonts.load)return;
  const cx=document.createElement('canvas').getContext('2d'),jobs=[];
  $$('h1,h2,h3,[data-om]',scope).forEach(el=>{
    if(el.closest('[data-om="off"],.prose,.g-form'))return;
    const cs=getComputedStyle(el);
    if(/center|right|end/.test(cs.textAlign)||parseFloat(cs.marginLeft))return;
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
    while((n=w.nextNode())&&!n.nodeValue.trim());
    if(!n)return;
    const pre=n.nodeValue.length-n.nodeValue.trimStart().length,ps=getComputedStyle(n.parentElement);
    jobs.push({el,n,pre,ch:n.nodeValue[pre],font:`${ps.fontStyle} ${ps.fontWeight} 200px ${ps.fontFamily}`,
      st:(STRETCH.find(s=>(parseFloat(ps.fontStretch)||100)<=s[0])||[0,'normal'])[1],k:parseFloat(ps.fontSize)/parseFloat(cs.fontSize)||1});
  });
  await Promise.all([...new Set(jobs.map(j=>j.font))].map(f=>document.fonts.load(f,'ШГКО1+').catch(()=>{})));
  for(const j of jobs){
    const r=document.createRange();r.setStart(j.n,j.pre);r.setEnd(j.n,j.pre+1);
    const a=r.getClientRects()[0],b=j.el.getBoundingClientRect(),pl=parseFloat(getComputedStyle(j.el).paddingLeft)||0;
    if(!a||Math.abs(a.left-b.left-pl)>2)continue;
    cx.font=j.font;cx.fontStretch=j.st;
    const ink=-cx.measureText(j.ch).actualBoundingBoxLeft/200*j.k;
    if(ink>.004&&ink<.2)j.el.style.marginLeft=(-ink).toFixed(4)+'em';
  }
}
fontsIn.then(()=>{fit();arrive();optical(root)});
if(h1&&document.fonts&&document.fonts.load)Promise.all(['300','600'].map(x=>document.fonts.load(x+' 100px "Inter Tight"','ШОТАГРДЗЕЛВИЧ'))).then(()=>requestAnimationFrame(fit),()=>{});

/* ---------- decoration that draws itself when it comes into view: [data-io] gets .in once; nothing is hidden before ---------- */
const ioEls=$$('[data-io]');
if(!reduce&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -12% 0px'});
  ioEls.forEach(el=>io.observe(el));
}else ioEls.forEach(el=>el.classList.add('in'));

/* figures count up the first time they are seen, within the same number of digits (10 → 25) */
if(!reduce&&'IntersectionObserver' in window){
  const cio=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;cio.unobserve(e.target);
    const el=e.target,to=+el.dataset.count,from=Math.pow(10,String(to).length-1),t0=performance.now(),D=1400;
    const step=t=>{const p=Math.min(1,(t-t0)/D);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  }),{threshold:.6});
  $$('[data-count]').forEach(el=>{el.dataset.count=el.textContent.trim();cio.observe(el)});
}

/* ---------- the cursor: a dot and a ring; over links the ring opens, over a film it says what will happen ---------- */
if(fine&&!reduce){
  const dot=document.createElement('div'),ring=document.createElement('div');
  dot.className='gz-cur';ring.className='gz-ring';ring.innerHTML='<b></b>';
  dot.setAttribute('aria-hidden','true');ring.setAttribute('aria-hidden','true');document.body.append(dot,ring);
  const lab=ring.firstChild;let x=-200,y=-200,rx=-200,ry=-200,live=false;
  const loop=()=>{rx+=(x-rx)*.2;ry+=(y-ry)*.2;dot.style.transform=`translate3d(${x}px,${y}px,0)`;ring.style.transform=`translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;requestAnimationFrame(loop)};
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;if(!live){live=true;rx=x;ry=y;requestAnimationFrame(loop)}docEl.classList.add('gz-on')},{passive:true});
  document.addEventListener('pointerleave',()=>docEl.classList.remove('gz-on'));
  document.addEventListener('pointerover',e=>{
    const t=e.target;if(!t.closest)return;
    docEl.classList.toggle('gz-off',!!t.closest('input,textarea,select'));
    const l=t.closest('[data-cursor]'),text=l?l.dataset.cursor:'';
    if(text)lab.textContent=text;
    docEl.classList.toggle('gz-lab',!!text);
    docEl.classList.toggle('gz-big',!text&&!!t.closest('a,button,label'));
  });
  /* magnetic buttons: they lean toward the pointer and settle back */
  $$('.g-btn,.g-rec').forEach(b=>{
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=`${((e.clientX-r.left-r.width/2)*.18).toFixed(1)}px ${((e.clientY-r.top-r.height/2)*.3).toFixed(1)}px`});
    b.addEventListener('pointerleave',()=>{b.style.translate=''});
  });
}

/* ---------- the films in the practice tiles load and play only while their tile is on screen ---------- */
const films=$$('.g-art video'),small=matchMedia('(max-width: 900px)');
const saveData=!!(navigator.connection&&navigator.connection.saveData);
if(films.length&&!reduce&&!saveData&&'IntersectionObserver' in window){
  const fo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;
    if(e.isIntersecting){if(!v.getAttribute('src'))v.src=small.matches&&v.dataset.srcSm?v.dataset.srcSm:v.dataset.src;const pr=v.play();if(pr&&pr.then)pr.then(()=>v.classList.add('on'),()=>{})}
    else v.pause()}),{threshold:.2});
  films.forEach(v=>fo.observe(v));
}
/* the portrait leans a few pixels after the pointer */
const hero=$('.g-hero'),fig=$('.g-fig');
if(hero&&fig&&!reduce){
  hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=hero.getBoundingClientRect();
    fig.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(3));fig.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(3))});
  hero.addEventListener('pointerleave',()=>{fig.style.setProperty('--mx',0);fig.style.setProperty('--my',0)});
}

/* ---------- time until the next Wednesday, 17:00 Moscow time (the programme on air) ---------- */
const counters=$$('.js-count');
if(counters.length){
  const until=now=>{const d=new Date(now);let t=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),14,0,0)+((3-d.getUTCDay()+7)%7)*864e5;if(t<=now)t+=7*864e5;return t-now};
  const p2=n=>String(n).padStart(2,'0');
  const tick=()=>{const s=Math.floor(until(Date.now())/1000),d=Math.floor(s/86400);
    const txt='До эфира '+(d?d+' дн ':'')+p2(Math.floor(s%86400/3600))+':'+p2(Math.floor(s%3600/60))+':'+p2(s%60);
    counters.forEach(el=>{el.textContent=txt})};
  tick();setInterval(tick,1000);
}

/* ---------- Russian typography: no line ends on a short preposition or conjunction, a dash never starts a line,
              phone numbers and hyphenated words are never broken ---------- */
const SHORT=/(^|[\s («„])(в|во|без|до|для|за|из|к|ко|на|над|о|об|от|по|под|при|про|с|со|у|и|а|но|или|не|ни|как) (?=\S)/gi;
const KEEP=/(\+7[  ]\d{3}[  ]\d{3}-\d{2}-\d{2}|[A-Za-zА-Яа-яЁё]{2,}-[А-Яа-яЁё]{2,})/;
function typo(scope){
  const w=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT),nodes=[];
  while(w.nextNode()){const n=w.currentNode,p=n.parentElement;
    if(!p||!n.nodeValue.trim()||p.closest('script,style,textarea,svg,canvas,.nw,.js-count,[contenteditable]'))continue;nodes.push(n)}
  for(const n of nodes){
    let t=n.nodeValue.replace(SHORT,'$1$2 ').replace(SHORT,'$1$2 ').replace(/ — /g,' — ')
      .replace(/(\d) (лет|дн|млн|тыс|года|году|год|января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)(?![а-яё])/g,'$1 $2')
      .replace(/ ₽/g,' ₽').replace(/(№|стр\.|пер\.|ст\.|[Сс]татья|[Сс]т\.) /g,'$1 ');
    if(!KEEP.test(t)){if(t!==n.nodeValue)n.nodeValue=t;continue}
    const f=document.createDocumentFragment();
    t.split(KEEP).forEach((part,i)=>{if(!part)return;
      if(i%2){const s=document.createElement('span');s.className='nw';s.textContent=part;f.appendChild(s)}else f.appendChild(document.createTextNode(part))});
    n.parentNode.replaceChild(f,n);
  }
}
typo(root);

/* =====================================================================================================
   Booking: the free hours come from the site (/api/slots.php: working days, the lawyer's closed hours and the times
   already asked for); the request goes to /api/zapis.php, which keeps it and mails it to the lawyer.
   If the site cannot be reached, the calendar still shows the usual hours and the error offers the phone.
   ===================================================================================================== */
const form=$('#zapis-form');
if(form){
  const daysEl=$('.g-days',form),timesEl=$('.g-times',form),sendL=$('#g-send',form),note=$('.form-note',form);
  const WD=['вс','пн','вт','ср','чт','пт','сб'],MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const HOURS=['10:00','11:30','13:00','14:30','16:00','18:00','19:30','20:30'];
  const t0=Date.now();
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let days=[],di=0,ti=-1,fmt='office';
  const dparts=s=>{const [y,m,d]=s.split('-').map(Number);const x=new Date(Date.UTC(y,m-1,d,12));return {wd:x.getUTCDay(),d,m:m-1}};
  /* the usual week, as the site would give it, for the moment before it answers */
  function localDays(){
    const n=new Date(),msk=new Date(n.getTime()+(n.getTimezoneOffset()+180)*60000),out=[];
    const d=new Date(Date.UTC(msk.getFullYear(),msk.getMonth(),msk.getDate(),12));
    while(out.length<6){d.setUTCDate(d.getUTCDate()+1);const w=d.getUTCDay();if(w&&w<6)out.push({date:d.toISOString().slice(0,10),times:HOURS.map(t=>({t,free:true}))})}
    return out;
  }
  const freeIn=x=>x.times.findIndex(t=>t.free);
  function label(){
    const x=days[di];
    sendL.textContent=!x||ti<0?'Записаться на консультацию':'Записаться на '+dparts(x.date).d+' '+MON[dparts(x.date).m]+', '+x.times[ti].t;
  }
  function drawT(){
    const x=days[di];
    if(!x){timesEl.innerHTML='';label();return}
    timesEl.innerHTML=x.times.length?x.times.map((h,i)=>'<button type="button" data-i="'+i+'"'+(h.free?' aria-pressed="'+(i===ti)+'"':' disabled aria-label="'+esc(h.t)+', занято"')+'>'+esc(h.t)+'</button>').join('')
      :'<p class="g-times-empty">В этот день приёма нет.</p>';
    label();
  }
  function pick(i,keepTime){
    di=i;$$('button',daysEl).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    const x=days[i];
    if(!(keepTime&&x&&x.times[ti]&&x.times[ti].free))ti=x?freeIn(x):-1;
    drawT();
  }
  function drawD(sel){
    daysEl.innerHTML=days.map(x=>{const p=dparts(x.date),full=freeIn(x)<0;
      return '<button type="button" aria-pressed="false"'+(full?' disabled':'')+' aria-label="'+p.d+' '+MON[p.m]+(full?', свободного времени нет':'')+'"><small>'+WD[p.wd]+'</small><b>'+p.d+'</b><small>'+MON[p.m].slice(0,3)+'</small></button>'}).join('');
    let i=sel?days.findIndex(x=>x.date===sel.date):-1;
    if(i<0||freeIn(days[i])<0)i=Math.max(0,days.findIndex(x=>freeIn(x)>=0));
    if(sel&&days[i]&&days[i].date===sel.date){ti=days[i].times.findIndex(t=>t.t===sel.time&&t.free)}
    pick(i,!!sel);
  }
  const current=()=>days[di]&&ti>=0?{date:days[di].date,time:days[di].times[ti].t}:null;
  function load(){
    return fetch('/api/slots.php',{cache:'no-store',headers:{'Accept':'application/json'}}).then(r=>r.ok?r.json():Promise.reject(r.status))
      .then(j=>{if(j&&j.ok&&Array.isArray(j.days)&&j.days.length){const sel=current();days=j.days;drawD(sel)}}).catch(()=>{});
  }
  days=localDays();drawD(null);load();
  daysEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)pick([...daysEl.children].indexOf(b))});
  timesEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;ti=+b.dataset.i;$$('button:not(:disabled)',timesEl).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));label();note.textContent=''});
  $$('.g-fmt button',form).forEach(b=>b.addEventListener('click',()=>{fmt=b.dataset.fmt||'office';$$('.g-fmt button',form).forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}));
  /* the phone is tidied as it is typed in: +7 926 673-73-73 */
  const telIn=form.elements.tel;
  telIn.addEventListener('blur',()=>{let d=telIn.value.replace(/\D/g,'');if(d.length===11&&(d[0]==='8'||d[0]==='7'))d=d.slice(1);
    if(d.length===10&&/^[3-9]/.test(d))telIn.value='+7 '+d.slice(0,3)+' '+d.slice(3,6)+'-'+d.slice(6,8)+'-'+d.slice(8)});
  const consent=$('.consent',form);
  telIn.addEventListener('input',()=>{telIn.removeAttribute('aria-invalid');if(note.textContent.startsWith('Укажите'))note.textContent=''});
  form.elements.ok.addEventListener('change',()=>{consent.classList.remove('err');if(note.textContent.startsWith('Отметьте'))note.textContent=''});
  const fail='Не получилось отправить заявку. Позвоните: <a href="'+TEL+'">'+PHONE+'</a>, адвокат отвечает лично.';
  let busy=false;
  form.addEventListener('submit',e=>{
    e.preventDefault();if(busy)return;
    const sel=current(),digits=telIn.value.replace(/\D/g,'');
    const badTel=digits.length<10||digits.length>15,noOk=!form.elements.ok.checked;
    note.textContent=!sel?'Выберите время встречи.':badTel?'Укажите телефон, чтобы адвокат мог перезвонить.':noOk?'Отметьте согласие на обработку персональных данных.':'';
    /* the field that stops the request is marked and gets the focus, so the visitor sees where to look */
    telIn.toggleAttribute('aria-invalid',!!sel&&badTel);consent.classList.toggle('err',!!sel&&!badTel&&noOk);
    if(note.textContent){if(sel&&badTel)telIn.focus();else if(sel&&noOk)form.elements.ok.focus();return}
    busy=true;form.classList.add('sending');sendL.textContent='Отправляем…';
    const body={name:form.elements.name.value.trim(),tel:telIn.value.trim(),date:sel.date,time:sel.time,format:fmt,ok:1,
      company:form.elements.company.value,t:Date.now()-t0,src:source(),page:location.pathname};
    fetch('/api/zapis.php',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body)})
      .then(r=>r.json().catch(()=>({ok:false})))
      .then(j=>{
        if(j&&j.ok){done(sel,j);goal('zapis');return}
        if(j&&j.code==='taken'){note.textContent='Это время только что заняли. Выберите другое окно.';load();return}
        if(j&&j.error){note.textContent=j.error;return}
        note.innerHTML=fail;
      })
      .catch(()=>{note.innerHTML=fail})
      .finally(()=>{busy=false;form.classList.remove('sending');if(form.isConnected)label()});
  });
  function done(sel,j){
    const p=dparts(sel.date),when=p.d+' '+MON[p.m]+', '+esc(sel.time);
    const box=document.createElement('div');box.className='g-done';box.tabIndex=-1;box.setAttribute('role','status');
    box.innerHTML='<small>Заявка отправлена</small><h3>Вы записаны на <b>'+when+'</b></h3>'+
      '<p>Шота&nbsp;Горгадзе перезвонит лично и подтвердит время'+(fmt==='online'?' и формат видеосвязи':'')+'. Если удобнее, позвоните сами: <a href="'+TEL+'">'+PHONE+'</a>.</p>'+
      '<a class="g-link" href="#zapis" data-again>Записать другое время <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>';
    form.hidden=true;form.after(box);box.focus({preventScroll:true});
    const r=box.getBoundingClientRect();if(r.top<hdr()||r.top>innerHeight*.6)glide(box);
    box.querySelector('[data-again]').addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();box.remove();form.hidden=false;ti=-1;load().then(()=>{if(ti<0&&days[di])pick(di)})});
  }
}
})();
