(()=>{
 const host=document.querySelector('[data-stack-demo=policy]');
 const {create,session,corpus}=globalThis.PolicyDemo;
 let net=create(42), trial, cache=[],busy=false;
 host.className='pt-lab policy-lab';
 host.innerHTML=`<div class="pt-title"><b>只标空白，零分不能动</b><button type="button" data-random>回到随机权重 ↺</button></div>
 <div class="pt-controls">
  <button type="button" class="pt-b go" data-fit>训练 60 步</button>
  <select aria-label="初始分数" data-value><option value="缺">甲 · 空白</option><option value="零">甲 · 0 分</option><option value="有">甲 · 85 分</option></select>
  <button type="button" class="pt-b" data-new>重开任务</button><output data-acc></output>
 </div>
 <section class="pt-sketch"><div class="pl-grid"><div><small>成绩表 · 副本</small><div class="pl-row"><span>甲</span><strong data-cell></strong></div><small data-version></small></div>
  <div><small>本轮轨迹 · 蓝色由程序写入，黄色由模型预测</small><div data-seq class="pt-tokens"></div><div data-past></div></div></div></section>
 <div class="pt-controls"><button type="button" class="pt-b go" data-step-next></button><button type="button" class="pt-b" data-interrupt>临时改分</button></div>
 <div class="pt-tell" data-policy-log aria-live="polite"></div>`;
 const $=k=>host.querySelector('[data-'+k+']');
 const prompts={'待观察':['读取成绩','程序读取状态与版本。先用随机权重试一次，再对照训练后的提议。','read'],'等模型提议':['预测动作','模型只看这三个字，猜下一字是「标」还是「略」。','propose'],'等程序核验':['核验并执行','试试先点「临时改分」。版本只要变化，原提议就作废。','apply'],'等模型读回执':['预测下一步','成表示已处理，变表示记录被人改了。最后一个字由模型自己生成。','decide']};
 const labels=['指令','对象','状态','动作','回执','决策'];
 const reset=()=>{trial=session(net,'甲',$('value').value);cache=[];render()};
 function render(){
  const {value,log,status,marked,version,rounds}=trial.inspect(), task=prompts[status];
  $('cell').textContent=({缺:'　',零:'0',有:'85'})[value];$('cell').classList.toggle('pl-marked',marked);
  $('version').textContent='版本 '+version+'　'+(marked?'已标黄':'未标记');
  const acc=corpus.filter(s=>net.predict(s.slice(0,3)).next===s[3]&&net.predict(s.slice(0,5)).next===s[5]).length;
  $('acc').textContent=net.steps+' 步 · 两次都预测对 '+acc+' / 12 条示范';
  $('seq').innerHTML=labels.map((x,i)=>`<span class="pt-box ${log[i]?(i===3||i===5?'warm':''):'off'}"><b>${log[i]||'·'}</b><small>${x}</small></span>`).join('');
  $('past').textContent=cache.length?'版本变化，重新观察。上一轮 '+cache.at(-1):'';
  $('policy-log').textContent='第 '+Math.max(1,rounds)+' 轮 · '+status+'。'+(status==='待观察'&&rounds?'旧坐标失效。重新读取当前分数。':task?.[1]|| (status==='复核通过'?'模型给出了建议，程序已独立核对标记。':'程序没有把错误提议作为完成凭据。'));
  $('step-next').textContent=task?.[0]||'重新开始';
  for(const el of host.querySelectorAll('button,select'))el.disabled=busy;
  $('interrupt').disabled=busy||status!=='等程序核验';$('fit').disabled=busy||net.steps>=60;
 }
 $('step-next').onclick=()=>{
   const {status,log}=trial.inspect(),task=prompts[status];
   if(!task){reset();return}
   if(status==='待观察'&&log)cache.push(log);
   trial[task[2]]();render()
 };
 $('interrupt').onclick=()=>{trial.change();render()};
 $('fit').onclick=()=>{
   busy=true;
   const tick=()=>{
    for(let i=0;i<4&&net.steps<60;i++)net.step();
    if(net.steps===60){busy=false;reset()}else{render();requestAnimationFrame(tick)}
   };
   tick();
 };
 $('random').onclick=()=>{net=create(42);reset()};
 $('new').onclick=$('value').onchange=reset;reset();
})();
