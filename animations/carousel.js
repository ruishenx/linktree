// Both galleries use original DOM indices. Distances are recalculated from
// the active index, so reversing direction or resizing cannot accumulate drift.
function gallery(stage, selector, initial, wrap) {
  const cards = [...stage.querySelectorAll(selector)];
  const n = cards.length;
  let index = initial;
  const counter = document.querySelector('output');
  const prev = document.querySelector('.last');
  const next = document.querySelector('.next');
  function show(i) {
    index = wrap ? (i + n) % n : Math.max(0,Math.min(n-1,i));
    cards.forEach((card,k)=>{
      let d = k-index;
      if(wrap) d -= n*Math.round(d/n);
      const distance = Math.abs(d);
      // Wrap only beyond the visible edge. Do not animate items crossing the seam.
      const old = Number(card.dataset.offset);
      card.classList.toggle('jump', !Number.isFinite(old) || (wrap && Math.abs(old-d)>n/2));
      card.dataset.offset=d;
      card.style.setProperty('--d',d);
      card.style.setProperty('--distance',distance);
      card.style.zIndex=n-distance;
      card.setAttribute('aria-hidden',String(!!d));
      card.classList.toggle('active',!d);
    });
    counter.textContent = String(index+1).padStart(2,'0')+' / '+n;
    prev.disabled = !wrap && index===0;
    next.disabled = !wrap && index===n-1;
  }
  prev.onclick=()=>show(index-1);
  next.onclick=()=>show(index+1);
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    const i={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:n-1}[e.key];
    if (typeof i==='number') { e.preventDefault(); show(i) }
  });
  let drag=null;
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,card:e.target.closest(selector),moved:false};
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('grabbing');
  });
  function track(e,finish) {
    if(!drag || e.pointerId!==drag.id) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    const step=Math.max(54, Math.min(145,stage.clientWidth*.17));
    if(Math.abs(dx)>Math.abs(dy) && Math.abs(dx)>=(finish && !drag.moved?24:step)) {
      const count=Math.max(1,Math.floor(Math.abs(dx)/step));
      show(index-Math.sign(dx)*count);
      drag.moved=true; drag.x=e.clientX; drag.y=e.clientY;
    }
  }
  function cancel(e){
    if(drag && e.pointerId===drag.id){drag=null;stage.classList.remove('grabbing')}
  }
  stage.addEventListener('pointermove',e=>track(e,false));
  stage.addEventListener('pointerup',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    track(e,true);
    if(!drag.moved && drag.card && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10) show(cards.indexOf(drag.card));
    cancel(e);
  });
  stage.addEventListener('lostpointercapture',cancel);
  stage.addEventListener('pointercancel',cancel);
  stage.addEventListener('dragstart',e=>e.preventDefault());
  let delta=0, lastWheel=-Infinity, lastStep=-Infinity;
  document.addEventListener('wheel',e=>{
    if(e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const now=performance.now();
    const amount=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?32:1);
    if(now-lastWheel>150 || delta*amount<0) delta=0;
    lastWheel=now;
    if(now-lastStep<145) return;
    delta+=amount;
    if(Math.abs(delta)>=36) {show(index+Math.sign(delta)); lastStep=now; delta=0}
  },{passive:false});
  function labels(){
    const en=document.documentElement.lang==='en';
    prev.setAttribute('aria-label',en?'Previous':'上一张');
    next.setAttribute('aria-label',en?'Next':'下一张');
    cards.forEach((card,k)=>{
      const img=card.querySelector('img');
      img.alt=card.querySelector('.title')?.textContent || (selector==='.img-box'?(en?'Poster ':'海报 ')+(k+1):(en?'Welcome':'欢迎'));
    });
  }
  document.addEventListener('uiupdate',labels);
  labels();show(index);
}
