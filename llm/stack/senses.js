/* Seven offline lessons. Signals and code examples are synthetic, no device access. */
(() => {
 'use strict';
 const root=document.querySelector('[data-stack-demo]');
 const node=document.getElementById('senses-data');
 if(!root||!node||!['world','multi','vision','audio','chem','body','boundary'].includes(root.dataset.stackDemo))return;
 const page=root.dataset.stackDemo;
 const records=JSON.parse(node.textContent);
 const $=s=>root.querySelector(s);
 const $$=s=>Array.from(root.querySelectorAll(s));
 const args=new URLSearchParams(location.search);
 const initial=args.get('sense');
 const rec=id=>records.find(r=>r.id===id);
 const eligible=page==='world'?records:records.filter(r=>r.page===page);
 let active=eligible.find(x=>x.id===initial)||eligible[0];
 const score=r=>r.digitization.ratings.reduce((sum,x)=>sum+5*x,0);
 const btn=(name,k,label,pressed)=>`<button type="button" data-${name}="${k}"${pressed===undefined?'':' aria-pressed="'+pressed+'"'}>${label}</button>`;
 const live=(key)=>`<div class="sn-result" data-${key} aria-live="polite"></div>`;
 const choice=(key,a,start=0)=>`<div class="sn-tabs">${a.map((text,i)=>btn(key,i,text,i===start)).join('')}</div>`;
 const range=(id,label,min,max,step,start)=>`<label class="sn-range"><span>${label}</span><input data-${id} type="range" min="${min}" max="${max}" step="${step}" value="${start}"><output data-${id}-val>${start}</output></label>`;
 const value=key=>Number($('[data-'+key+']').value);
 const setOutput=(key,v)=>$('[data-'+key+'-val]').textContent=v;
 function on(key,fn){for(const el of $$('[data-'+key+']')) el.onclick=()=>{
   if(el.hasAttribute('aria-pressed'))for(const e of $$('[data-'+key+']'))e.setAttribute('aria-pressed',String(el===e));
   fn(el.getAttribute('data-'+key),el);
 }}
 function schema(){
   const groups=[['从外界取样',['vision','audio','touch','smell','taste']],['感知自身',['proprio','balance','intero']],['用符号交流',['language']],['对世界行动',['action']]];
   const badge=r=>btn('sense',r.id,`${r.label} <span data-number="${r.id}">${r.score}%</span>`,r.id===active.id);
   if(page==='world')return `<div class="sn-map">${groups.map(([group,ids])=>`<div class="sn-group"><b>${group}</b><div>${ids.map(id=>badge(rec(id))).join('')}</div></div>`).join('')}</div>`;
   return `<div class="sn-tabs">${eligible.map(badge).join('')}</div>`;
 }
 function proof(){
   const fixed=active.id==='language';
   const {ratings,reason,sources}=active.digitization;
   const labels=["采集普及", "格式互通", "可用规模", "场景覆盖"];
   const rating=(x,i)=>fixed?'<b>5 分</b>':`<select data-rated="${i}" aria-label="${labels[i]}"><option disabled>0–5</option>${[0,1,2,3,4,5].map(n=>`<option value="${n}" ${n===x?'selected':''}>${n}</option>`).join('')}</select>`;
   $('#sn-grade').innerHTML=`<div class="sn-unit"><b>${active.label} · ${active.device}</b><strong data-score>${score(active)}%</strong></div>
   <details ${page==='world'?'open':''}><summary>${fixed?'查看数字文本的四项基准':'查看四项依据，试着改分'}</summary><div class="sn-tests">${ratings.map((x,i)=>`<div><span><b>${labels[i]}</b></span>${rating(x,i)}</div>`).join('')}</div>
   <div class="sn-unit"><span data-sum></span>${fixed?'':btn('restore',0,'恢复本项')}</div>
   <small>${reason} ${sources.map(([title,url])=>`<a target="_blank" rel="noopener" href="${url}">${title} ↗</a>`).join(' · ')}</small></details>
   <small>每项 0 至 5 分。前两项衡量数字化成熟度，后两项衡量数据丰富度。语言以数字文本为 100%。</small>
   <details><summary>五个任务示例与出处（不计分）</summary><div class="sn-tests">${active.tasks.map(t=>`<div><span><b>${t.name}</b><small>${t.limit} <a target="_blank" rel="noopener" href="${t.url}">出处 ↗</a></small></span></div>`).join('')}</div></details>`;
   const revise=()=>{
     const counts=ratings.slice();
     $$('[data-rated]').forEach(el=>{counts[+el.dataset.rated]=Number(el.value)});
     const s=5*counts.reduce((a,b)=>a+b,0);
     $('[data-score]').textContent=s+'%'+(s===score(active)?'':' · 试算');
     $('[data-sum]').textContent='('+counts.join(' + ')+') ÷ 20 × 100% = '+s+'%';
   };
   revise();$$('[data-rated]').forEach(e=>e.onchange=revise);on('restore',proof);
 }
 function attach(){
   on('sense',id=>{active=rec(id);proof()});
   proof();
 }
 function world(){
   return [`<b>端起一杯茶，需要哪些能力？</b><p>眼睛找杯柄，手指觉察滑动，手臂调整力度。点下方一项，拆开它的分数。</p>${schema()}`,()=>{}];
 }
 function multi(){
   const cases=[
    ['转写再回答',[['采集','麦克风','录音'],['专模','语音转写','文字稿'],['文本','语言模型','文字回复'],['专模','语音合成','新语音']],1,'“好啊”的字面相同。只把文字交给后一步，原声里的语调可能已经丢失。','没有转写，纯文本模型无法自行读取原始波形。'],
    ['原生听音',[['采集','音频文件','声波采样'],['联合','音频与语言','联合表示'],['联合','回答','文本或声音']],0,'一个端到端系统直接接收音频。此处按信息流拆解，不假定它在内部先转出逐字稿。','只留一份逐字稿，便无法核对原声里是否同时响起门铃。'],
    ['按要求画图',[['文本','语言模型','图像请求'],['专模','图像生成工具','像素'],['程序','界面','展示结果']],1,'以调用图像生成工具的路径为例。请求中写有“蓝色杯子”，最终图片仍需查像素。','停在提示词或请求参数。其他原生生图架构另论。'],
    ['看图点键',[['采集','界面截图','像素'],['联合','视觉语言模型','坐标建议'],['程序','执行器','点击事件'],['采集','新截图','是否成功']],2,'用截图与点击回执交叉核验。模型能提出位置，系统还要检查权限和坐标。','可以描述“保存”按钮在哪里。没有执行器，按钮并未按下。'],
    ['拿起杯子',[['采集','相机与触觉','环境状态'],['联合','动作策略','动作建议'],['程序','控制器','控制量'],['硬件','电机夹爪','实际位移']],3,'机械设备改变环境，再检测杯子有没有滑动。动作模型与外部控制器分工可随设计改变。','策略仍能计算动作，但不会产生物理位移。']
   ];
   let i=0,off=false;
   function draw(){
     const [,route,cut,ok,broken]=cases[i];
     $('[data-net]').innerHTML=`<div class="sn-flow">${route.map(([role,name,x],k)=>`<div class="${off&&k>=cut?'sn-blocked':''}"><small>${role}</small><b>${name}</b><span>${off&&k>=cut?k===cut?'已断开':'未执行':x}</span></div>`).join('')}</div>`;
     $('[data-unplug]').textContent=(off?'接回':'移除')+'「'+route[cut][1]+'」';
     $('[data-explain]').textContent=off?broken:ok;
   }
   return [`<b>同一句要求，究竟谁在干活？</b>${choice('netcase',cases.map(c=>c[0]))}<div data-net></div>${btn('unplug',0,'移除一步')}${live('explain')}<small>示意路径。专模指独立的专用模型，联合指在同一模型中处理不同模态。各格代表功能，不代表网络层数。</small>`,()=>{
     on('netcase',k=>{i=+k;off=false;draw()});on('unplug',()=>{off=!off;draw()});draw();
   }];
 }
 function vision(){
   const fixed=[1,0,0,1,0,1,1,0,0,1,0,0,1,0,0,0];
   let pixels=[...fixed],size=2;
   const feature=()=>{
     const a=[];
     for(let r=0;r<4;r+=size)for(let c=0;c<4;c+=size){
        let sum=0,axis=0;
        for(let y=0;y<size;y++)for(let x=0;x<size;x++){
          const v=pixels[(r+y)*4+c+x];sum+=v;axis+=v*((x===y?1:0)-(x+y===size-1?1:0));
        }
        a.push([sum/(size*size),axis]);
     }
     return a;
   };
   function draw(){
      const features=feature(),gap=3;
      $$('[data-dot]').forEach((e,i)=>{
        e.setAttribute('aria-pressed',String(!!pixels[i]));
        e.setAttribute('aria-label',`第${1+Math.floor(i/4)}行第${1+i%4}列，值${pixels[i]}`);
        e.style.marginLeft=(i%size?'0':gap+'px');
        e.style.marginTop=(Math.floor(i/4)%size?'0':gap+'px');
      });
      $('[data-features]').innerHTML=features.map(([v,col],i)=>`<span><small>${i}</small> [${+v.toFixed(4)}, ${col}]</span>`).join('');
      $('[data-patchmsg]').textContent=`每块 ${size} × ${size}，共 ${features.length} 个向量。首块平均亮度 ${features[0][0]}，主对角线减副对角线为 ${features[0][1]}。${size===1?'单像素的两条对角线重合。':'试着在首块内调换亮点，再看平均值能否分清形状。'}`;
   }
   return [`<b>点亮像素，看看模型能分清什么</b>${choice('patch',['1 × 1','2 × 2','4 × 4'],1)}
   <div class="sn-split"><div class="sn-raster">${pixels.map((_,i)=>btn('dot',i,'',false)).join('')}</div><div><small>块编号　[平均亮度，对角差]</small><div data-features></div></div></div>
   ${btn('resetpic',0,'恢复图案')}${live('patchmsg')}<small>两组手写权重只示范线性投影。真模型会学习权重。</small>`,()=>{
     on('dot',k=>{pixels[k]^=1;draw()});on('patch',k=>{size=2**k;draw()});on('resetpic',()=>{pixels=[...fixed];draw()});draw();
   }];
 }
 function audio(){
   const N=16,phase=(k,n)=>2*Math.PI*k*n/N;
   function draw(){
     const k=value('tone');
     setOutput('tone',k);
     const x=Array.from({length:N},(_,n)=>Math.cos(phase(k,n)));
     const amp=Array.from({length:9},(_,j)=>Math.hypot(x.reduce((s,v,n)=>s+v*Math.cos(phase(j,n)),0),x.reduce((s,v,n)=>s-v*Math.sin(phase(j,n)),0))/N);
     const peak=amp.indexOf(Math.max(...amp));
     const line=Array.from({length:513},(_,i)=>`${i},${62-46*Math.cos(phase(k,i/32))}`).join(' ');
     $('[data-wave]').innerHTML=`<svg viewBox="0 0 512 122" role="img" aria-label="连续余弦波与16个采样值"><path d="M0 62H512" stroke="var(--strong-edge)"/><polyline points="${line}" fill="none" stroke="var(--link)" stroke-width="2.5"/>${x.map((v,i)=>`<circle cx="${i*32+0.5}" cy="${62-46*v}" r="4.5" fill="var(--sn-accent)"/>`).join('')}</svg>`;
     $('[data-spectrum]').innerHTML=amp.map((v,j)=>`<div><span style="height:${Math.max(2,v*70)}px"></span>${j}</div>`).join('');
     $('[data-result]').textContent=`16 个样本。频谱左半部峰值在 ${peak}，幅度 ${amp[peak].toFixed(2)}。${k===8?'这组样本恰好正负交替。':('改成 '+(16-k)+' 个周期，波形会变，采样点却完全相同。')}`;
   }
   return [`<b>同样的采样值，能对应两种声音吗？</b>${range('tone','一个窗口内的周期数',1,15,1,3)}<div data-wave></div>
   <small>曲线是原波形，圆点是保留的采样。下图只画频率格 0–8，纵轴为归一化幅度。</small><div data-spectrum></div>
   ${btn('alias',0,'切到另一条波形')}${live('result')}`,()=>{
     $('[data-tone]').oninput=draw;on('alias',()=>{$('[data-tone]').value=value('tone')===8?3:16-value('tone');draw()});draw();
   }];
 }
 function body(){
   let closed=true,pos=20,step=0,delta=0;
   const target=70;
   const move=()=>{const u=closed?(target-pos)/2:step===0?50:0;pos+=u;delta=u;step++};
   function draw(){
     $('[data-track]').innerHTML=`<svg role="img" aria-label="夹爪位置 ${pos.toFixed(1)} 毫米，目标70毫米" viewBox="0 0 500 113">
       <path d="M25 72H475" stroke="var(--strong-edge)" stroke-width="4"/>
       <path d="M340 28V86" stroke="var(--sn-accent)" stroke-width="3" stroke-dasharray="6 3"/>
       <text x="340" y="18" text-anchor="middle">目标 70</text>
       <g transform="translate(${25+pos*4.5} 0)" fill="var(--link)"><rect x="-9" y="32" width="18" height="20" rx="4"/><path d="M-15 69V53H15V69" fill="none" stroke="var(--link)" stroke-width="5"/></g>
       <text x="25" y="104">0 mm</text><text x="475" text-anchor="end" y="104">100 mm</text></svg>`;
     $('[data-state]').textContent=`第 ${step} 步　位置 ${pos.toFixed(2)} mm　上次位移 ${delta.toFixed(2)} mm　误差 ${(target-pos).toFixed(2)} mm`;
     $('[data-next]').textContent=closed?'控制器重新读取位置，再走剩余距离的一半。':'控制器只执行一次预定的 50 mm 位移，之后不读取位置。';
   }
   const reset=()=>{pos=20;step=0;delta=0;draw()};
   return [`<b>给夹爪一个目标，中途轻推一下</b>${choice('feedback',['有位置反馈','只发一次指令'])}<div data-track></div>
   <div class="sn-tabs">${btn('tick',1,'前进一步')}${btn('tick',5,'连走五步')}${btn('push',0,'向左推 12 mm')}${btn('restart',0,'复位')}</div>${live('state')}<small data-next></small>`,()=>{
     on('feedback',k=>{closed=k==='0';reset()});on('tick',k=>{for(let i=0;i<+k;i++)move();draw()});on('push',()=>{const old=pos;pos=Math.max(0,pos-12);delta=pos-old;draw()});on('restart',reset);draw();
   }];
 }
 function chem(){
   const base=[[2,6],[7,2]];
   function draw(){
     const drift=value('drift'),x=value('xval')+drift,y=value('yval');
     for(const k of ['drift','xval','yval'])setOutput(k,value(k));
     const d=base.map(([a,b])=>Math.hypot(a-x,b-y)),nearest=d[0]<d[1]?0:1;
     const X=u=>32+28*u,Y=v=>184-20*v;
     $('[data-plot]').innerHTML=`<svg viewBox="0 0 365 212" role="img" aria-label="两个参照样本与实际读数的位置">
      <path d="M32 12V184H354" fill="none" stroke="var(--muted)"/><text x="13" y="15">Y</text><text x="350" y="201">X</text>${base.map(([a,b],i)=>`<ellipse cx="${X(a)}" cy="${Y(b)}" rx="56" ry="40" fill="var(--info)" stroke="var(--link)" stroke-dasharray="4 3"/><path d="M${X(a)} ${Y(b)}L${X(x)} ${Y(y)}" stroke="var(--muted)" stroke-dasharray="3 4"/><circle cx="${X(a)}" cy="${Y(b)}" r="4" fill="var(--link)"/><text x="${X(a)}" y="${Y(b)-13}" text-anchor="middle">${i?'B (7, 2)':'A (2, 6)'}</text>`).join('')}<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="var(--sn-accent)" stroke="var(--paper)"/></svg>`;
     $('[data-reply]').textContent=`读数 (${x}, ${y})　距离 A 为 ${d[0].toFixed(2)}，距离 B 为 ${d[1].toFixed(2)}。${d[nearest]<=2?'判为 '+(nearest?'B':'A')+'。':'两者距离均超过 2，拒绝分类。'}`;
   }
   return [`<b>同一样本，仪器漂移会改变判断吗？</b><div class="sn-split"><div data-plot></div><div>${range('xval','原始 X',0,8,1,3)}${range('yval','原始 Y',0,8,1,6)}${range('drift','X 通道漂移',0,3,1,0)}${btn('recal',0,'消除漂移')}</div></div>${live('reply')}<small>圆点为读数，虚线圈内是接受范围。使用两种合成样本，同一算法适用于气体或液体传感器的数值演示。</small>`,()=>{
     $$('input').forEach(sl=>sl.oninput=draw);on('recal',()=>{$('[data-drift]').value=0;draw()});draw();
   }];
 }
 function boundary(){
   const routes=[
    ['原生出图','联合模型','图像输出','原生接口能返回图像。不能仅凭这一点判定内部是否采用扩散。'],
    ['调用生图工具','主模型发请求','图像服务返回文件','工具调用记录可区分请求和实际出图，工具失败时也可能留下完整提示词。'],
    ['程序绘图','生成矩形参数','浏览器渲染 SVG','数值驱动图形。改动柱高对应的属性，就能检查渲染是否忠实。']
   ];
   let selected=0;
   function draw(){
     const [,first,last,why]=routes[selected];
     $('[data-chain]').innerHTML=[['要求','左高右低'],['处理',first],['交付',last]].map(([k,n])=>'<div><small>'+k+'</small><b>'+n+'</b></div>').join('');
     $('[data-why]').textContent=why;
     const p=value('prior')/100;
     setOutput('prior',Math.round(100*p)+'%');
     setOutput('init',value('init').toFixed(1));
     const levels=[0.04,0.25,0.64,0.9,1];
     let x=value('init');
     const states=[x];
     for(let i=0;i<4;i++){
       const a=levels[i],b=levels[i+1];
       const clean=Math.tanh(Math.log(p/(1-p))/2+Math.sqrt(a)*x/(1-a));
       const eps=(x-Math.sqrt(a)*clean)/Math.sqrt(1-a);
       x=Math.sqrt(b)*clean+Math.sqrt(1-b)*eps; states.push(x);
     }
     $('[data-frames]').innerHTML=states.map((z,i)=>{
        const y=Math.max(-1,Math.min(1,z)),a=36+23*y,b=36-23*y;
        return '<div><small>'+(i?'第 '+i+' 步':'起点')+'</small><svg viewBox="0 0 96 75" role="img" aria-label="左柱和右柱表示当前状态"><rect x="18" y="'+(70-a)+'" width="26" height="'+a+'" fill="var(--link)"/><rect x="52" y="'+(70-b)+'" width="26" height="'+b+'" fill="var(--sn-accent)"/></svg>'+z.toFixed(2)+'</div>';
     }).join('');
     $('[data-final]').textContent='第 4 步得到'+(x>0?'左高右低。':x<0?'右高左低。':'两柱等高。')+'初态和条件都会改变结果。图示把超出 ±1 的柱高截断，数字保留原状态。';
   }
   return ['<b>“画两根柱子，左高右低。”</b>'+choice('mechanism',routes.map(r=>r[0]))+'<div class="sn-flow" data-chain></div>'+live('why')+
   '<div class="sn-proof"><b>拆开一种生成算法 · 四步去噪</b><small>下方是独立的数学演示，与上面选哪种接口无关。用一个数代表柱高差，正数表示左高。</small>'+
   range('prior','文字条件偏向左高的先验',5,95,5,80)+range('init','初始噪声状态',-2,2,0.1,-0.2)+'<div data-frames></div>'+live('final')+'</div>',()=>{
     on('mechanism',k=>{selected=+k;draw()});$$('input').forEach(e=>e.oninput=draw);draw();
   }];
 }
 root.classList.add('sn-lab');
 const [content,setup]=({world,multi,vision,audio,body,chem,boundary})[page]();
 root.innerHTML=content+(eligible.length?`<div class="sn-proof">${page==='world'||eligible.length===1?'':schema()}<div id="sn-grade"></div></div>`:'');
 setup();if(eligible.length)attach();
})();
