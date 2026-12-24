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
   const groups=[['Sense the surroundings',['vision','audio','touch','smell','taste']],['Estimate internal state',['proprio','balance','intero']],['Coordinate through symbols',['language']],['Act on the world',['action']]];
   const badge=r=>btn('sense',r.id,`${r.label} <span data-number="${r.id}">${r.score}%</span>`,r.id===active.id);
   if(page==='world')return `<div class="sn-map">${groups.map(([group,ids])=>`<div class="sn-group"><b>${group}</b><div>${ids.map(id=>badge(rec(id))).join('')}</div></div>`).join('')}</div>`;
   return `<div class="sn-tabs">${eligible.map(badge).join('')}</div>`;
 }
 function proof(){
   const fixed=active.id==='language';
   const {ratings,reason,sources}=active.digitization;
   const labels=["Capture", "Interoperability", "Usable scale", "Coverage"];
   const rating=(x,i)=>fixed?'<b>5 points</b>':`<select data-rated="${i}" aria-label="${labels[i]}"><option disabled>0–5</option>${[0,1,2,3,4,5].map(n=>`<option value="${n}" ${n===x?'selected':''}>${n}</option>`).join('')}</select>`;
   $('#sn-grade').innerHTML=`<div class="sn-unit"><b>${active.label} · ${active.device}</b><strong data-score>${score(active)}%</strong></div>
   <details ${page==='world'?'open':''}><summary>${fixed?'See the four reference scores for text':'Inspect and adjust the four scores'}</summary><div class="sn-tests">${ratings.map((x,i)=>`<div><span><b>${labels[i]}</b></span>${rating(x,i)}</div>`).join('')}</div>
   <div class="sn-unit"><span data-sum></span>${fixed?'':btn('restore',0,'Reset category')}</div>
   <small>${reason} ${sources.map(([title,url])=>`<a target="_blank" rel="noopener" href="${url}">${title} ↗</a>`).join(' · ')}</small></details>
   <small>Each item scores 0 to 5. The first two measure digitization maturity and the last two measure data richness. Digital text scores 100%.</small>
   <details><summary>Five examples and sources (unscored)</summary><div class="sn-tests">${active.tasks.map(t=>`<div><span><b>${t.name}</b><small>${t.limit} <a target="_blank" rel="noopener" href="${t.url}">Source ↗</a></small></span></div>`).join('')}</div></details>`;
   const revise=()=>{
     const counts=ratings.slice();
     $$('[data-rated]').forEach(el=>{counts[+el.dataset.rated]=Number(el.value)});
     const s=5*counts.reduce((a,b)=>a+b,0);
     $('[data-score]').textContent=s+'%'+(s===score(active)?'':' · Estimate');
     $('[data-sum]').textContent='('+counts.join(' + ')+') ÷ 20 × 100% = '+s+'%';
   };
   revise();$$('[data-rated]').forEach(e=>e.onchange=revise);on('restore',proof);
 }
 function attach(){
   on('sense',id=>{active=rec(id);proof()});
   proof();
 }
 function world(){
   return [`<b>What does it take to lift a cup of tea?</b><p>Your eyes find the handle, your fingers detect slipping and your arm adjusts its force. Choose a category to examine its score.</p>${schema()}`,()=>{}];
 }
 function multi(){
   const cases=[
    ['Transcribe first',[['Capture','Microphone','Recording'],['Specialist','Transcription','Transcript'],['Text','Language model','Text reply'],['Specialist','Speech synthesis','New speech']],1,'“Sure” looks the same in writing regardless of how it sounds. Passing only text to the next step may lose the original tone.','Without transcription, a text-only model cannot read the raw waveform.'],
    ['Native audio',[['Capture','Audio file','Samples'],['Joint','Audio and language','Joint features'],['Joint','Answer','Text or sound']],0,'An end-to-end system receives audio directly. This diagram follows the information flow without assuming the system first transcribes every word.','With only a transcript, you cannot check whether a doorbell rang at the same time.'],
    ['Draw on request',[['Text','Language model','Image request'],['Specialist','Image generator','Pixels'],['Program','Interface','Display image']],1,'Here the system calls an image generation tool. Even if the request specifies a blue cup, check the pixels in the result.','Only the prompt or request parameters remain. Native image generation follows a different path.'],
    ['Click a control',[['Capture','Screenshot','Pixels'],['Joint','Vision-language model','Coordinates'],['Program','Executor','Click event'],['Capture','New screenshot','Success check']],2,'Cross-check the screenshot against the click receipt. The model proposes a location. The system must verify permissions and coordinates.','The model can describe the position of Save. Without an executor, the button stays unpressed.'],
    ['Lift a cup',[['Capture','Camera and touch','Environment'],['Joint','Action policy','Proposed move'],['Program','Controller','Control signal'],['Hardware','Motorized grip','Actual motion']],3,'Hardware changes the environment. Check again for slipping. Designs can divide work differently between the action model and external controller.','The policy can compute a move but no physical movement occurs.']
   ];
   let i=0,off=false;
   function draw(){
     const [,route,cut,ok,broken]=cases[i];
     $('[data-net]').innerHTML=`<div class="sn-flow">${route.map(([role,name,x],k)=>`<div class="${off&&k>=cut?'sn-blocked':''}"><small>${role}</small><b>${name}</b><span>${off&&k>=cut?k===cut?'Disconnected':'Skipped':x}</span></div>`).join('')}</div>`;
     $('[data-unplug]').textContent=(off?'Restore':'Remove')+' “'+route[cut][1]+'”';
     $('[data-explain]').textContent=off?broken:ok;
   }
   return [`<b>Who does the work when you ask for something?</b>${choice('netcase',cases.map(c=>c[0]))}<div data-net></div>${btn('unplug',0,'Remove a step')}${live('explain')}<small>Illustrative paths. Specialist means a separate task-specific model. Joint means one model processes multiple modalities. Each box represents one function. Real networks may have many layers inside a box.</small>`,()=>{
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
        e.setAttribute('aria-label',`Row ${1+Math.floor(i/4)}, column ${1+i%4}, value ${pixels[i]}`);
        e.style.marginLeft=(i%size?'0':gap+'px');
        e.style.marginTop=(Math.floor(i/4)%size?'0':gap+'px');
      });
      $('[data-features]').innerHTML=features.map(([v,col],i)=>`<span><small>${i}</small> [${+v.toFixed(4)}, ${col}]</span>`).join('');
      $('[data-patchmsg]').textContent=`Patch size ${size} × ${size}, giving ${features.length} ${features.length === 1 ? "vector" : "vectors"}. First patch mean brightness ${features[0][0]}, main minus secondary diagonal ${features[0][1]}. ${size===1?'Both diagonals coincide in one pixel.':'Move the bright pixels within the first patch. Can the average distinguish shapes?'}`;
   }
   return [`<b>Light up pixels to see what the model can distinguish</b>${choice('patch',['1 × 1','2 × 2','4 × 4'],1)}
   <div class="sn-split"><div class="sn-raster">${pixels.map((_,i)=>btn('dot',i,'',false)).join('')}</div><div><small>Patch [mean brightness, diagonal difference]</small><div data-features></div></div></div>
   ${btn('resetpic',0,'Reset pixels')}${live('patchmsg')}<small>Two hand-set weight patterns illustrate linear projection. Real models learn the weights.</small>`,()=>{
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
     $('[data-wave]').innerHTML=`<svg viewBox="0 0 512 122" role="img" aria-label="Continuous cosine wave and 16 samples"><path d="M0 62H512" stroke="var(--strong-edge)"/><polyline points="${line}" fill="none" stroke="var(--link)" stroke-width="2.5"/>${x.map((v,i)=>`<circle cx="${i*32+0.5}" cy="${62-46*v}" r="4.5" fill="var(--sn-accent)"/>`).join('')}</svg>`;
     $('[data-spectrum]').innerHTML=amp.map((v,j)=>`<div><span style="height:${Math.max(2,v*70)}px"></span>${j}</div>`).join('');
     $('[data-result]').textContent=`16 samples. The first half of the spectrum peaks at bin ${peak}, amplitude ${amp[peak].toFixed(2)}. ${k===8?'These samples alternate between positive and negative.':('Switch to '+(16-k)+' cycles. The waveform changes but the samples stay identical.')}`;
   }
   return [`<b>Can two sounds give the same samples?</b>${range('tone','Cycles per window',1,15,1,3)}<div data-wave></div>
   <small>The line shows the waveform and the dots show retained samples. The chart below shows only bins 0–8. Height indicates normalized amplitude.</small><div data-spectrum></div>
   ${btn('alias',0,'Switch waveform')}${live('result')}`,()=>{
     $('[data-tone]').oninput=draw;on('alias',()=>{$('[data-tone]').value=value('tone')===8?3:16-value('tone');draw()});draw();
   }];
 }
 function body(){
   let closed=true,pos=20,step=0,delta=0;
   const target=70;
   const move=()=>{const u=closed?(target-pos)/2:step===0?50:0;pos+=u;delta=u;step++};
   function draw(){
     $('[data-track]').innerHTML=`<svg role="img" aria-label="Gripper position ${pos.toFixed(1)} mm, target 70 mm" viewBox="0 0 500 113">
       <path d="M25 72H475" stroke="var(--strong-edge)" stroke-width="4"/>
       <path d="M340 28V86" stroke="var(--sn-accent)" stroke-width="3" stroke-dasharray="6 3"/>
       <text x="340" y="18" text-anchor="middle">Target 70</text>
       <g transform="translate(${25+pos*4.5} 0)" fill="var(--link)"><rect x="-9" y="32" width="18" height="20" rx="4"/><path d="M-15 69V53H15V69" fill="none" stroke="var(--link)" stroke-width="5"/></g>
       <text x="25" y="104">0 mm</text><text x="475" text-anchor="end" y="104">100 mm</text></svg>`;
     $('[data-state]').textContent=`Step ${step} · Position ${pos.toFixed(2)} mm · Last move ${delta.toFixed(2)} mm · Error ${(target-pos).toFixed(2)} mm`;
     $('[data-next]').textContent=closed?'The controller reads the position again, then moves half the remaining distance.':'The controller commands a single 50 mm move without checking the position again.';
   }
   const reset=()=>{pos=20;step=0;delta=0;draw()};
   return [`<b>Give the gripper a target and nudge it midway</b>${choice('feedback',['Position feedback','One command'])}<div data-track></div>
   <div class="sn-tabs">${btn('tick',1,'One step')}${btn('tick',5,'Five steps')}${btn('push',0,'Push left 12 mm')}${btn('restart',0,'Reset')}</div>${live('state')}<small data-next></small>`,()=>{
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
     $('[data-plot]').innerHTML=`<svg viewBox="0 0 365 212" role="img" aria-label="Two reference samples and the measured point">
      <path d="M32 12V184H354" fill="none" stroke="var(--muted)"/><text x="13" y="15">Y</text><text x="350" y="201">X</text>${base.map(([a,b],i)=>`<ellipse cx="${X(a)}" cy="${Y(b)}" rx="56" ry="40" fill="var(--info)" stroke="var(--link)" stroke-dasharray="4 3"/><path d="M${X(a)} ${Y(b)}L${X(x)} ${Y(y)}" stroke="var(--muted)" stroke-dasharray="3 4"/><circle cx="${X(a)}" cy="${Y(b)}" r="4" fill="var(--link)"/><text x="${X(a)}" y="${Y(b)-13}" text-anchor="middle">${i?'B (7, 2)':'A (2, 6)'}</text>`).join('')}<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="var(--sn-accent)" stroke="var(--paper)"/></svg>`;
     $('[data-reply]').textContent=`Reading (${x}, ${y}) · Distance to A ${d[0].toFixed(2)}, distance to B ${d[1].toFixed(2)}. ${d[nearest]<=2?'Class '+(nearest?'B':'A')+'. ':'Both distances exceed 2. Abstain from classification.'}`;
   }
   return [`<b>Can sensor drift change the verdict for the same sample?</b><div class="sn-split"><div data-plot></div><div>${range('xval','Raw X',0,8,1,3)}${range('yval','Raw Y',0,8,1,6)}${range('drift','X drift',0,3,1,0)}${btn('recal',0,'Remove drift')}</div></div>${live('reply')}<small>The dot shows the reading. Dashed circles show acceptance regions. Two synthetic samples illustrate a method applicable to readings from gas or liquid sensors.</small>`,()=>{
     $$('input').forEach(sl=>sl.oninput=draw);on('recal',()=>{$('[data-drift]').value=0;draw()});draw();
   }];
 }
 function boundary(){
   const routes=[
    ['Native image','Joint model','Image output','A native interface can return an image. That alone cannot tell you whether it uses diffusion internally.'],
    ['Image tool','Model requests','Tool returns file','Tool logs distinguish requests from completed images. A complete prompt may remain even if the tool fails.'],
    ['Draw in code','Set rectangles','Browser renders SVG','Numeric values drive this drawing. Change a bar height attribute to check rendering accuracy.']
   ];
   let selected=0;
   function draw(){
     const [,first,last,why]=routes[selected];
     $('[data-chain]').innerHTML=[['Request','Left taller'],['Process',first],['Result',last]].map(([k,n])=>'<div><small>'+k+'</small><b>'+n+'</b></div>').join('');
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
        return '<div><small>'+(i?'Step '+i+' ':'Start')+'</small><svg viewBox="0 0 96 75" role="img" aria-label="The left and right bars represent the current state"><rect x="18" y="'+(70-a)+'" width="26" height="'+a+'" fill="var(--link)"/><rect x="52" y="'+(70-b)+'" width="26" height="'+b+'" fill="var(--sn-accent)"/></svg>'+z.toFixed(2)+'</div>';
     }).join('');
     $('[data-final]').textContent='After step 4, '+(x>0?'the left bar is taller. ':x<0?'the right bar is taller. ':'the bars are equal. ')+'Initial state and conditioning both affect the result. The visual clips heights outside ±1. The numbers retain the actual state.';
   }
   return ['<b>“Draw two bars with the left one taller.”</b>'+choice('mechanism',routes.map(r=>r[0]))+'<div class="sn-flow" data-chain></div>'+live('why')+
   '<div class="sn-proof"><b>Inside a generator · Four denoising steps</b><small>This separate math demo is independent of your choice of interface above. One number represents the height difference. Positive means the left bar is taller.</small>'+
   range('prior','Prior for a taller left bar',5,95,5,80)+range('init','Initial noise',-2,2,0.1,-0.2)+'<div data-frames></div>'+live('final')+'</div>',()=>{
     on('mechanism',k=>{selected=+k;draw()});$$('input').forEach(e=>e.oninput=draw);draw();
   }];
 }
 root.classList.add('sn-lab');
 const [content,setup]=({world,multi,vision,audio,body,chem,boundary})[page]();
 root.innerHTML=content+(eligible.length?`<div class="sn-proof">${page==='world'||eligible.length===1?'':schema()}<div id="sn-grade"></div></div>`:'');
 setup();if(eligible.length)attach();
})();
