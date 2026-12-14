/* A preview copy without a server: the booking calendar and the form are answered here, in the browser.
   Nothing is stored or sent; a time booked here is shown as taken until the tab is closed. */
(()=>{
  const HOURS=["10:00", "11:30", "13:00", "14:30", "16:00", "18:00", "19:30", "20:30"],WEEKDAYS=[1, 2, 3, 4, 5],AHEAD=6;
  const KEY='gz-preview-taken';
  const taken=()=>{try{return new Set(JSON.parse(sessionStorage.getItem(KEY)||'[]'))}catch(e){return new Set()}};
  const take=s=>{const t=taken();t.add(s);try{sessionStorage.setItem(KEY,JSON.stringify([...t]))}catch(e){}};
  /* today in Moscow, then the working days from tomorrow, as the real server does; two times look booked */
  function days(){
    const [y,m,d]=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-').map(Number);
    const dt=new Date(Date.UTC(y,m-1,d)),out=[],t=taken();
    for(let i=0;i<90&&out.length<AHEAD;i++){
      dt.setUTCDate(dt.getUTCDate()+1);
      if(!WEEKDAYS.includes(dt.getUTCDay()||7))continue;
      const date=dt.toISOString().slice(0,10),n=out.length;
      out.push({date,times:HOURS.map((h,j)=>({t:h,free:!t.has(date+' '+h)&&!(n===0&&j===HOURS.length-3)&&!(n===2&&j===1)}))});
    }
    return out;
  }
  const reply=(o,status=200)=>new Promise(r=>setTimeout(()=>r(new Response(JSON.stringify(o),{status,headers:{'Content-Type':'application/json'}})),450));
  const real=window.fetch.bind(window);
  window.fetch=(input,init={})=>{
    const url=typeof input==='string'?input:input.url;
    if(/\/api\/slots\.php/.test(url))return reply({ok:true,tz:'Europe/Moscow',days:days()});
    if(/\/api\/zapis\.php/.test(url)){
      let b={};try{b=JSON.parse(init.body||'{}')}catch(e){}
      if(taken().has(b.date+' '+b.time))return reply({ok:false,error:'Это время уже заняли. Выберите другое.'},409);
      take(b.date+' '+b.time);
      console.info('Демо-копия сайта: заявка не отправлена и не сохранена.',b);
      return reply({ok:true,id:'demo',date:b.date,time:b.time});
    }
    return real(input,init);
  };
})();
