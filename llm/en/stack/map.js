(() => {
 const map=document.querySelector('.stack-map');
 if(!map)return;
 const each=(selector,fn)=>map.querySelectorAll(selector).forEach(fn);
 const choose=(k)=>{
   each('[data-scene]',b=>b.setAttribute('aria-pressed',b.dataset.scene===k));
   each('[data-view-stack]',p=>p.hidden=p.dataset.viewStack!==k);
 };
 const deep=()=>choose(['sense','role','read','source'].includes(location.hash.slice(1))?location.hash.slice(1):'road');
 each('[data-scene],[data-go]', b=>b.addEventListener('click',()=>{
    const k=b.dataset.scene||b.dataset.go;
    choose(k);try{history.replaceState(null,'',location.pathname+location.search+'#'+k)}catch{}
    if(b.dataset.go)map.scrollIntoView({block:'start'});
 }));
 const slim=map.querySelector('[data-slim]');
 slim.onclick=()=>{
  const on=map.classList.toggle('slim');
  slim.setAttribute('aria-pressed',on);slim.textContent=on?'All branches':'Main path only';
 };
 each('[data-route-stack]',b=>b.onclick=()=>{
   each('[data-route-stack]',a=>a.setAttribute('aria-pressed',b===a));
   each('[data-route-show]',x=>x.hidden=x.dataset.routeShow!==b.dataset.routeStack);
 });
 window.addEventListener('hashchange',deep);deep();
})();
