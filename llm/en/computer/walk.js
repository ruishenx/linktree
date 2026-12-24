(()=>{
 'use strict';
 const {lab,explore}=window.ccExperiment;
 const $=s=>document.querySelector('.cc-lab '+s);
 const node=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=String(text);return el};
 const params={},inputs=[];
 let result,step,clock=0, lastCells=[];
 const play=$('[data-play]'),steps=$('[data-steps]'),cells=$('[data-cells]');
 $('[data-title]').textContent=lab.title;
 function stop(){
   clearInterval(clock);clock=0;play.textContent='▶ Play';play.setAttribute('aria-pressed','false');
 }
 function paint(i,force=false){
  step=i;
  const s=result.steps[i],frame=s[3]||result.cells;
  for(const [j,button] of Array.from(steps.children).entries()){
   button.setAttribute('aria-current',j===i?'step':'false');
   button.classList.toggle('cc-done',j<i);
  }
  cells.replaceChildren();
  cells.style.setProperty('--n',frame.length);
  frame.forEach(([label,value,status],j)=>{
   const e=node('div');e.dataset.tone=status||'';
   if(!force&&lastCells[j]&&value!==lastCells[j][1])e.classList.add('changed');
   e.append(node('small',label),node('b',value));cells.append(e);
  });
  lastCells=frame;
  $('[data-prev]').disabled=i===0;
  $('[data-start]').disabled=i===0;
  $('[data-next]').disabled=i===result.steps.length-1;
  $('[data-detail]').textContent=(i+1)+' / '+result.steps.length+' · '+s[2];
  const final=$('[data-verdict]');
  final.dataset.tone=result.tone||'';
  final.textContent='Final state · '+result.verdict;
 }
 function draw(force=false){
  stop();
  result=explore({...params});
  steps.replaceChildren();
  steps.style.setProperty('--steps',result.steps.length);
  result.steps.forEach(([title,value],i)=>{
   const b=node('button');b.type='button';b.title=result.steps[i][2];
   b.append(node('small',String(i+1).padStart(2,'0')+' · '+title),node('b',value));
   b.onclick=()=>{stop();paint(i)};steps.append(b);
  });
  paint(result.steps.length-1,force);
 }
 for(const [key,title,val,lo,hi,inc] of lab.controls){
  const wrap=node('label'),choice=Array.isArray(lo),check=typeof val==='boolean';
  const input=node(choice?'select':'input');input.dataset.key=key;
  const out=node('output');
  if(check){input.type='checkbox';wrap.append(input,node('span',title))}
  else {
    if(choice) lo.forEach((s,i)=>input.append(new Option(s,i)));
    else {input.type='range';input.min=lo;input.max=hi;input.step=inc??1}
    wrap.append(node('span',title),input);if(!choice)wrap.append(out);
  }
  function set(x){
    if(check)input.checked=x;else input.value=x;
    params[key]=x;out.textContent=String(x);
  }
  set(val);
  input.oninput=()=>{set(check?input.checked:Number(input.value));draw()};
  inputs.push(()=>set(val));$('[data-controls]').append(wrap);
 }
 $('[data-reset]').onclick=()=>{inputs.forEach(f=>f());draw(true)};
 $('[data-start]').onclick=()=>{stop();paint(0)};
 $('[data-prev]').onclick=()=>{stop();if(step>0)paint(step-1)};
 $('[data-next]').onclick=()=>{stop();if(step<result.steps.length-1)paint(step+1)};
 play.onclick=()=>{
   if(clock)return stop();
   if(step===result.steps.length-1)paint(0);
   play.textContent='Ⅱ Pause';play.setAttribute('aria-pressed','true');
   clock=setInterval(()=>{if(step<result.steps.length-1)paint(step+1);if(step===result.steps.length-1)stop()},1850);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 draw(true);
})();
