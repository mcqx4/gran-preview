/* A preview copy without a server: the request form is answered here, in the browser. Nothing is stored or sent. */
(()=>{
  const reply=(o,status=200)=>new Promise(r=>setTimeout(()=>r(new Response(JSON.stringify(o),{status,headers:{'Content-Type':'application/json'}})),450));
  const real=window.fetch.bind(window);
  window.fetch=(input,init={})=>{
    const url=typeof input==='string'?input:input.url;
    if(/\/api\/zapis\.php/.test(url)){
      let b={};try{b=JSON.parse(init.body||'{}')}catch(e){}
      console.info('Демо-копия сайта: заявка не отправлена и не сохранена.',b);
      return reply({ok:true,id:'demo'});
    }
    return real(input,init);
  };
})();
