/* Offline teaching simulations. All operations stay within the simulation. */
(() => {
  'use strict';
  const root = document.querySelector('[data-stack-demo]');
  if (!root) return;
  const name=root.dataset.stackDemo;
  const modes = {tools, retrieval, mcp, agent, memory, guard, skydive, compare};
  if (!Object.hasOwn(modes,name)) return;
  root.classList.add('do-lab');
  // The markup below uses only built-in, finite selections.
  const button=(id,text,active,disabled=false,kind='')=>`<button type="button" data-act="${id}" class="${kind}" ${active===undefined?'':`aria-pressed="${!!active}"`} ${disabled?'disabled':''}>${text}</button>`;
  const tab=(arr,chosen,prefix='m')=>`<div class="do-tabs">${arr.map((t,i)=>button(prefix+i,t,chosen===i)).join('')}</div>`;
  const title=(a,b)=>`<div class="do-caption"><strong>${a}</strong><span>${b}</span></div>`;
  const note=(a,b)=>`<div class="do-note" role="status"><strong>${a}</strong>${b}</div>`;
  const code=(s)=>`<code class="do-wire">${s}</code>`;
  const flow=(nodes,pass=-1,stop=-1)=>`<ol class="do-pipe">${nodes.map(([a,b],i)=>`<li class="${i===stop?'bad':i<pass?'ok':i===pass?'on':''}"><span>${a}</span><b>${b}</b></li>`).join('')}</ol>`;
  const paint=(html)=>{
    const f=root.contains(document.activeElement)?document.activeElement.dataset.act:null;
    root.innerHTML=html;
    if(f)root.querySelector(`button[data-act="${f}"]:not(:disabled)`)?.focus({preventScroll:true});
  };
  const initial=[['Math',86],['Physics',0],['Chemistry',null],['Biology',93]];
  const fmt=x=>x===null?'Blank':x;
  function listen(callback) {
    root.addEventListener('click',event=>{
      const btn=event.target.closest('button[data-act]');
      if(btn&&!btn.disabled) callback(btn.dataset.act);
    });
  }
  modes[name]();

  function tools(){
    let mode=0;
    function draw(){
      const bad=mode===2,none=mode===1,cloud=mode===3;
      const args=bad?'B0':'B4';
      const idx=Number(args.slice(1))-2;
      const result=(idx>=0&&idx<initial.length)?initial[idx][1]:'No such row';
      paint(title('Does B4 contain a grade?','Roles')+
        tab(['Sheet API','Text only','Wrong row','Scan'],mode)+
        flow([
          ['Input',cloud?'Scanned page':'Question'],
          ['Model',none?'Answer':cloud?'Request OCR':'Build arguments'],
          ['Host',none?'Disconnected':bad?'Reject range':'Check access'],
          [cloud?'OCR model':'Sheet',none||bad?'Idle':cloud?'Read pixels':'Return null'],
        ],none?2:bad?2:4,none||bad?2:-1)+
        code(none?'No sheet or tools available.':cloud?'ocr(page_1) → {cell: "B4", text: "", review: true}':`read_cell({cell: "${args}"}) → ${bad?result:JSON.stringify({value:result})}`)+
        note(...[
          ['Evidence found','The sheet returns null for a blank. The zero in B3 is a recorded grade.'],
          ['Observation missing','Many sheets fit the same question. Text alone cannot establish the current B4 value.'],
          ['Bad input blocked','A valid-looking address can be outside the sheet. Check bounds before reading.'],
          ['Inspect the image','Simulated OCR. Empty text can also indicate missed recognition. A native vision model may recognize the image internally.']
        ][mode]));
    }
    listen(k=>{mode=+k.slice(1);draw()});draw();
  }
  function retrieval(){
    let q=0,filter=0,k=1;
    const docs=[
      ['Old','Count absence as zero','V1', [1,0]],
      ['Current','Leave blank and record the reason','V2',[4,1]],
      ['Current','Record zero as given','V2',[1,4]]
    ];
    function draw(){
      const query=q?[0,1]:[1,0];
      const sorted=docs.map(([tag,txt,ver,vec])=>({tag,txt,ver,vec,sim:(query[0]*vec[0]+query[1]*vec[1])/Math.hypot(...vec)})).sort((a,b)=>b.sim-a.sim);
      const selected=sorted.filter(x=>!filter||x.ver==='V2').slice(0,k);
      const stale=selected.some(x=>x.ver==='V1');
      const known=selected.some(x=>x.txt===docs[q?2:1][1]);
      const hint=stale?(known?['Conflicting versions','The model received both versions. Identify the active version or filter before retrieval.']:['Similar but stale','The closest rule is outdated. Turn on “Current only.”']):['Valid rule',q?'Zero is known. Record it as given and check which term the rule covers.':'Leave absences blank with a separate reason. A blank alone cannot prove absence.'];
      paint(title('Find evidence in three rules','Sample vectors · cosine similarity')+
        tab(['How should absences be recorded?','What about a zero?'],q)+
        `<div class="do-slab"><div class="do-controls">${button('v','Current only',filter)}${button('k','Take top two',k===2)}<small>Query vector [${query}]</small></div>
        <ul class="do-docs">${sorted.map(x=>`<li class="${selected.includes(x)?'hit':''}"><b>${x.ver} · ${x.tag}</b><span>${x.txt}<small>Vector [${x.vec}]</small></span><i><em style="width:${100*x.sim}%"></em></i><code>${x.sim.toFixed(2)}</code><small>${selected.includes(x)?'Included':filter&&x.ver==='V1'?'Filtered':'Skipped'}</small></li>`).join('')}</ul></div>`+note(...hint));
    }
    listen(id=>{if(id==='v')filter=!filter;else if(id==='k')k=3-k;else q=+id.slice(1);draw()});draw();
  }
  function mcp(){
    let stage=0,write=false,available=true;
    const names=['Discover','List','Call','Return'];
    function draw(){
      const call=write?'mark_cell':'read_cell';
      const denied=!available||write;
      const rows=[
        ['Client → server','server/discover','Confirm version and features. Tool support grants no edit rights.'],
        ['Server → client','tools/list → [read_cell]','These credentials are read-only. The host may further limit the tools shown.'],
        [write?'Host · refused':'Client → server',write?'mark_cell ∉ {read_cell}':`tools/call → ${call}({cell: "B4"})`,write?'Write requested. The host blocks it before transmission.':'After host validation the client builds the message. The server checks access independently.'],
        [write?'Host → model':'Server → client → model',write?'DENIED · No write':'id=7 · isError=false · value=null',write?'Report insufficient permissions. Never forge a success receipt.':'Pair result and request. The read succeeded. Null means the cell is blank.']
      ];
      const [heading,msg,why]=available?rows[stage]:['Disconnected','Unreachable','The protocol defines communication. No service means no sheet data.'];
      paint(title('Trace a request across processes','MCP · 2026-07-28')+
        `<div class="do-controls">${button('w','Request write',write)}${button('s','Service offline',!available)}</div>`+
        flow([['Model','Propose'],['Host','Check scope'],['MCP Client','Send'],['Server','Read sheet']],!available?2:write&&stage>=2?1:stage===3?4:stage===2?3:2,denied&&stage>=2?(!available?2:1):-1)+
        tab(names,stage)+code(msg)+note(heading,why));
    }
    listen(id=>{if(id==='w'){write=!write;stage=2}else if(id==='s')available=!available;else stage=+id.slice(1);draw()});draw();
  }
  function memory(){
    let mode=0,changed=false;
    const records=[['Mark blanks only. Preserve scores.',5],['Open sheet',3],['Old instructions',4],['B4 blank · v7',4],['View colors',3],['Back to sheet',3]];
    function draw(){
      const items=mode===2?[...records,['Reread · v8',4]]:records;
      const chosen=mode===0?[3,4,5]:mode===1?[0,3]:[0,6];
      const use=chosen.reduce((t,i)=>t+items[i][1],0);
      const state=mode===0?['Goal lost','The last three entries retain the blank in B4 but omit the ban on changing grades.']:mode===1&&changed?['Stale evidence','The summary retains v7. The sheet is v8. Read again first.']:mode===2?['Check again',changed?'The value is now 76. It no longer qualifies. Stop.':'Rereading v8 confirms B4 is still empty. Propose a highlight.']:['Constraints kept','Keep restrictions and versioned evidence in context. Check the version before editing.'];
      paint(title('What survives a context change?','Budget of 10 simulated tokens')+
        tab(['Keep latest','Pin key facts','Read on demand'],mode)+
        `<div class="do-slab"><div class="do-controls">${button('c','Set B4 to 76',changed)}<small>Sheet ${changed||mode===2?'v8':'v7'} · B4 ${changed?'76':'Blank'}</small></div>
        <div class="do-tape">${items.map(([label,n],i)=>`<span class="${chosen.includes(i)?'keep':''}">${label} · ${n}</span>`).join('')}</div>
        <div class="do-meter" aria-label="Used ${use} units">${Array.from({length:10},(_,i)=>`<i class="${i<use?'full':''}"></i>`).join('')}</div><small>Only blue entries reach the next step. ${use} of 10 slots used.</small></div>`+note(...state));
    }
    listen(id=>{if(id==='c')changed=!changed;else mode=+id.slice(1);draw()});draw();
  }
  function guard(){
    let mode=0,have=false;
    const samples=[['Mark blank','B4','v7'],['Send sheet','External','v7'],['Mark blank','B5','v7'],['Mark blank','B4','v8']];
    function draw(){
      const [action,target,ver]=samples[mode],stop=mode===1?0:mode===2?1:mode===3?2:have?-1:3;
      paint(title('Independently validate a write','Simulation · no files touched')+
        tab(['Original','Unauthorized send','Wrong row','Changed version'],mode)+
        code(`Request · ${action} · ${target} · ${ver}`)+
        flow([['Action','Mark only'],['Target','B4 only'],['Version','v7 only'],['Permission','One request']],stop<0?4:stop,stop)+
        `<div class="do-controls">${button('allow','Approve marking B4 in v7',have)}<small>Only this object and version</small></div>`+
        note(...(stop===-1?['Ready to execute','Validation only. After writing, check the receipt and final state.']:[
          ['Wrong action','An instruction inside the sheet does not authorize sending it.'],
          ['Wrong target','Approval for one cell does not cover another.'],
          ['Version mismatch','Content changed. Reread and seek fresh approval.'],
          ['Missing approval','Check for specific authorization after validating action, target and version.']
        ][stop])));
    }
    listen(id=>{if(id==='allow')have=!have;else mode=+id.slice(1);draw()});draw();
  }
  function compare(){
    let i=0;
    const products=[
      ['OpenAI','Responses API','Screenshot','Action or code','Host executes','New observation','Connect a controlled browser or desktop. Message formats depend on tooling and integration.'],
      ['Google','Gemini Computer Use','UI screenshot','function_call','Client executes','function_result','When require_confirmation appears, ask the user before returning a result.'],
      ['Anthropic','Claude Computer Use','UI screenshot','tool_use','App executes','tool_result','One reply may contain several requests. Check each separately and match results to calls.'],
      ['OpenAI','Skydive Desktop','Audio and video','Proposal','Operate','Observe live','The system can see and hear corrections during execution. These cards describe public behavior. Internal message formats are undisclosed.']
    ];
    function draw(){
      const [org,model,x,y,z,w,body]=products[i];
      paint(title('Who clicks?','Compare public APIs and products')+
        tab(['OpenAI API','Gemini','Claude','Skydive'],i)+
        flow([['Sense',x],['Model',y],['Program',z],['Feedback',w]],2)+note(org+' · '+model,body)+
        '<small>Interfaces reveal responsibilities for a task. They cannot rank model performance.</small>');
    }
    listen(id=>{i=+id.slice(1);draw()});draw();
  }


  function sheet(rows,focus,marked,isSky,phase){
    return `<div class="do-sheet"><div class="do-bar"><span>▦ Final grades · copy</span><small>${isSky?'Demo desktop':'Local simulation'}</small></div>
      <table aria-label="Demo sheet"><thead><tr><th></th><th>A</th><th>B</th></tr></thead><tbody><tr class="do-names"><th>1</th><td>Subject</td><td>Grade</td></tr>
      ${rows.map(([subject,score],i)=>`<tr><th>${i+2}</th><td>${subject}</td><td class="${marked===i?'marked':''} ${focus===i?'focus':''}" aria-label="B${i+2}, ${fmt(score)}${marked===i?', marked':''}">${score===null?'':score}${focus===i?`<span class="do-target">B${i+2}</span>${isSky&&phase!==1?'<svg class="do-pointer" viewBox="0 0 26 30" aria-hidden="true"><path d="M2 2 L23 14 L14 16 L20 26 L15 29 L9 19 L3 26 Z"/></svg>':''}`:''}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function agent(){
    let phase=0,reverse=false,acted=false,iterations=0,log=[],failed=false,loop=false,cell=-1,marked=-1;
    const rows=()=>reverse?[...initial].reverse():initial;
    function reset(){phase=0;reverse=false;iterations=0;log=[];failed=false;cell=-1;marked=-1;acted=false}
    function advance(){
      if(phase===0){
        cell=rows().findIndex(x=>x[1]===null);
        iterations++;
        log.push(`Read ${iterations} · B${cell+2} is blank.`);phase=1;
      }else if(phase===1){
        log.push(`Propose marking B${cell+2}. Preserve grades.`);phase=2;
      }else if(phase===2){
        if(loop){reverse=!reverse;log.push('Rows reordered.')}
        if(rows()[cell][1]!==null){
          log.push('Stale coordinates. Marking blocked.');
          if(iterations>=3){phase=5;failed=true;log.push('Three attempts used. Hand off to a person.');}
          else phase=0;
        }else{
          marked=cell;acted=true;log.push(`Executor highlighted B${cell+2}.`);phase=3;
        }
      }else if(phase===3){
        failed=!(acted&&rows()[marked][1]===null);
        log.push(failed?'Check failed. Stop.':'Verified. Blank marked.');phase=4;
      }
      draw();
    }
    function draw(){
      const end=phase>=4;
      paint(title('Mark blank grades without changing scores','Up to 3 reads')+
        flow([['Observe','Read sheet'],['Decide','Pick target'],['Act','Check and write'],['Feedback','Inspect result']],Math.min(phase,4),failed?3:-1)+
        `<div class="do-desk">${sheet(rows(),phase>0&&!end?cell:-1,marked,false,phase)}
        <div class="do-log"><strong>Activity · ${iterations} / 3</strong><ol aria-live="polite">${log.length?log.slice(-4).map(s=>`<li>${s}</li>`).join(''):'<li>Read the sheet to locate the blank.</li>'}</ol></div></div>
        <div class="do-controls">${button('next',end?'Stopped':['Read sheet','Pick target','Try marking','Verify'][phase],undefined,end,'go')}${button('sort','Reverse rows',undefined,phase!==1&&phase!==2)}${button('loop','Reverse before each write',loop,phase>=3)}${button('reset','Reset')}</div>`+
        note(...(failed?['Undelivered','If changes persist, ask a person to lock the version. An attempt alone is insufficient.']:end?['Done','The blank cell now has the expected background.']:['Inject a change','Reverse rows after reading. Stale coordinates force a fresh observation. Fixed rules simulate decisions.'])));
    }
    listen(id=>{if(id==='next')return advance();if(id==='reset'){reset();loop=false}else if(id==='sort'){reverse=!reverse;log.push('You reversed the rows.')}else if(id==='loop')loop=!loop;draw()});draw();
  }
  function skydive(){
    let phase=0,zero=false,reverse=false,approved=false,paused=false,auto=false,timer,marked=-1,feedback='';
    const rows=()=>reverse?[...initial].reverse():initial;
    const idx=()=>rows().findIndex(x=>x[1]===(zero?0:null));
    function halt(){
      auto=false;
      clearTimeout(timer);
    }
    function reset(){
      halt();phase=0;zero=false;reverse=false;approved=false;paused=false;marked=-1;feedback='';
    }
    function tick(){
      if(paused||phase===5)return;
      if(phase===3&&!approved){halt();draw();return}
      if(phase===3)marked=idx();
      phase++;
      if(phase===3&&!approved||phase===5)halt();
      draw();
      if(auto)timer=setTimeout(tick,1350);
    }
    function draw(){
      const point=idx(),target=`B${point+2}`,done=phase===5,pending=phase===3&&!approved;
      const step=['Observe','Locate','Propose','Approve','Verify','Done'];
      const current=phase===4||phase===5;
      const text=[
        'Start and observe. Try changing the instruction or the row order.',
        'One blank and one zero. No click yet.',
        `Match the goal to the screen. Highlight only ${target}.`,
        approved?`Approval covers ${target} on this screen only. Continue once.`:`No change yet. Check ${target} and approve this action.`,
        `Marked ${target}. Check the updated screen.`,
        `Verified. ${target} is highlighted. All scores are unchanged.`
      ];
      paint(title('Desktop exercise · Highlight one cell','Simulation with no device access')+
        `<div class="do-speech"><span class="do-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>“Highlight the ${zero?'zero':'blank'} in yellow.”</div>
        <div class="do-desk">${sheet(rows(),phase>=1&&!done?point:-1,marked,true,phase)}
          <div class="do-log"><strong>${paused?'Paused':step[phase]} · ${phase+1} / 6</strong><div class="do-steps">${step.map((s,i)=>`<i title="${s}" class="${phase>=i?'full':''}"></i>`).join('')}</div>
          <p aria-live="polite">${text[phase]}</p><small>${feedback||'Fixed data · rule-based vision and decisions'}</small></div>
        </div>
        <div class="do-controls">${pending?button('yes',`Approve marking ${target}`,undefined,paused,'go'):button('step',done?'Verified':'Next',undefined,paused||auto||done,'go')}${button('play',paused?'Resume':auto?'Pause':'Auto',undefined,done||pending&&!paused)}${!paused&&!auto?button('pause','Pause',undefined,done):''}${button('reset','Reset')}</div>
        <div class="do-controls extras">${button('change',zero?'Switch to blank':'Switch to zero',undefined,current)}${button('sort','Reverse rows',undefined,current)}<small>${approved?'Highlight approved':current?'Action dispatched':'Awaiting permission'}</small></div>`+
        note('Change the instruction before acting','Goal or row changes invalidate the proposal and approval. Only virtual cells change color. Approval rules are specific to this demo.'));
    }
    listen(id=>{
      if(id==='reset')reset();
      else if(id==='change'||id==='sort'){
        if(id==='change')zero=!zero;else reverse=!reverse;
        approved=false;phase=1;
        feedback=id==='change'?'New target. Locate again.':'Rows moved. Old coordinates expired.';
      }else if(id==='yes'){approved=true;feedback='This action is now authorized.'}
      else if(id==='step')return tick();
      else if(id==='pause'||auto){halt();paused=true}
      else if(paused)paused=false;
      else{auto=true;return tick()}
      draw();
    });
    draw();
  }
})();
