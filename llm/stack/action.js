/* Offline teaching simulations. They neither read nor control the user's computer. */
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
  const initial=[['数学',86],['物理',0],['化学',null],['生物',93]];
  const fmt=x=>x===null?'空白':x;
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
      const result=(idx>=0&&idx<initial.length)?initial[idx][1]:'无此行';
      paint(title('B4 有没有填分数？','工具分工')+
        tab(['读表接口','纯文字','错误行号','扫描图片'],mode)+
        flow([
          ['输入',cloud?'扫描页':'用户提问'],
          ['模型',none?'生成回答':cloud?'请求识别':'构造参数'],
          ['宿主',none?'未连接':bad?'拒绝越界':'校验权限'],
          [cloud?'专用模型':'工作表',none||bad?'未运行':cloud?'识别像素':'返回空值'],
        ],none?2:bad?2:4,none||bad?2:-1)+
        code(none?'没有附上工作表，也没有可用的工具。':cloud?'ocr(page_1) → {cell: "B4", text: "", review: true}':`read_cell({cell: "${args}"}) → ${bad?result:JSON.stringify({value:result})}`)+
        note(...[
          ['已取得证据','本例的工作表程序返回 null，表示空白。相邻 B3 的 0 是已填写的成绩。'],
          ['缺少观察','同一句问题可以对应许多张表。只凭文字无法确定 B4 的实时值。'],
          ['参数被拦下','模型可以给出格式正确、实际不存在的地址。程序应当在读取前检查范围。'],
          ['需看原图','此处模拟专用 OCR 的返回。空字符串也可能来自漏识别。换成原生视觉模型时，识别步骤可以在模型内完成。']
        ][mode]));
    }
    listen(k=>{mode=+k.slice(1);draw()});draw();
  }
  function retrieval(){
    let q=0,filter=0,k=1;
    const docs=[
      ['旧版','缺考计零分','V1', [1,0]],
      ['现行','缺考保留空白，另记原因','V2',[4,1]],
      ['现行','零分照实录入','V2',[1,4]]
    ];
    function draw(){
      const query=q?[0,1]:[1,0];
      const sorted=docs.map(([tag,txt,ver,vec])=>({tag,txt,ver,vec,sim:(query[0]*vec[0]+query[1]*vec[1])/Math.hypot(...vec)})).sort((a,b)=>b.sim-a.sim);
      const selected=sorted.filter(x=>!filter||x.ver==='V2').slice(0,k);
      const stale=selected.some(x=>x.ver==='V1');
      const known=selected.some(x=>x.txt===docs[q?2:1][1]);
      const hint=stale?(known?['新旧冲突','两条都进了上下文。还要识别生效版本，或在检索前限制版本。']:['相似却过期','最像问题的恰好是旧规定。打开「只取现行」再看。']):['找到有效条款',q?'零分是已知数值，应原样录入。仍需核对这条规定适用的学期。':'缺考须保留空白，并另记原因。反过来，空白并不足以证明缺考。'];
      paint(title('从三条规定里找依据','教学向量 · 余弦相似度')+
        tab(['缺考怎么录？','考了零分呢？'],q)+
        `<div class="do-slab"><div class="do-controls">${button('v','只取现行',filter)}${button('k','取前两条',k===2)}<small>查询向量 [${query}]</small></div>
        <ul class="do-docs">${sorted.map(x=>`<li class="${selected.includes(x)?'hit':''}"><b>${x.ver} · ${x.tag}</b><span>${x.txt}<small>向量 [${x.vec}]</small></span><i><em style="width:${100*x.sim}%"></em></i><code>${x.sim.toFixed(2)}</code><small>${selected.includes(x)?'送入':filter&&x.ver==='V1'?'过滤':'略过'}</small></li>`).join('')}</ul></div>`+note(...hint));
    }
    listen(id=>{if(id==='v')filter=!filter;else if(id==='k')k=3-k;else q=+id.slice(1);draw()});draw();
  }
  function mcp(){
    let stage=0,write=false,available=true;
    const names=['发现','列举','调用','回传'];
    function draw(){
      const call=write?'mark_cell':'read_cell';
      const denied=!available||write;
      const rows=[
        ['客户端 → 服务端','server/discover','确认版本与能力。服务端支持工具，并不表示当前用户获准修改表格。'],
        ['服务端 → 客户端','tools/list → [read_cell]','本例凭据仅能读取。宿主还可以进一步收窄模型看到的工具。'],
        [write?'宿主 · 拒绝':'客户端 → 服务端',write?'mark_cell ∉ {read_cell}':`tools/call → ${call}({cell: "B4"})`,write?'模型请求了写入。宿主在请求发出前拦截。':'宿主校验后让客户端构造协议消息。服务端也要独立鉴权。'],
        [write?'宿主 → 模型':'服务端 → 客户端 → 模型',write?'DENIED · 没有写入':'id=7 · isError=false · value=null',write?'提供权限不足的信息，不能伪造成功回执。':'把工具结果与请求配对。null 是业务内容，协议层请求已成功。']
      ];
      const [heading,msg,why]=available?rows[stage]:['连接中断','服务不可达','协议只约定交流方式。没有服务，也就拿不到工作表数据。'];
      paint(title('同一条命令怎样跨进程？','MCP · 2026-07-28')+
        `<div class="do-controls">${button('w','请求写入',write)}${button('s','服务离线',!available)}</div>`+
        flow([['模型','提议'],['宿主','检查范围'],['MCP 客户端','发送消息'],['服务端','读表']],!available?2:write&&stage>=2?1:stage===3?4:stage===2?3:2,denied&&stage>=2?(!available?2:1):-1)+
        tab(names,stage)+code(msg)+note(heading,why));
    }
    listen(id=>{if(id==='w'){write=!write;stage=2}else if(id==='s')available=!available;else stage=+id.slice(1);draw()});draw();
  }
  function memory(){
    let mode=0,changed=false;
    const records=[['只标空白，不改分数',5],['打开表格',3],['旧版说明',4],['B4 空白 · v7',4],['查看配色',3],['返回表格',3]];
    function draw(){
      const items=mode===2?[...records,['重新读取 · v8',4]]:records;
      const chosen=mode===0?[3,4,5]:mode===1?[0,3]:[0,6];
      const use=chosen.reduce((t,i)=>t+items[i][1],0);
      const state=mode===0?['丢了目标','只留最后三条，虽然知道 B4 曾经为空，却忘了用户禁止改分。']:mode===1&&changed?['证据已过期','摘要保留的是 v7，表格已变为 v8。重新读取后再决定。']:mode===2?['重新核对',changed?'输入已变成 76，原目标不再成立。停止标记。':'本例重新取得 v8，B4 仍为空。此时可以提出标记建议。']:['保住关键条件','把限制与带版本的证据放在上下文里。修改之前仍需检查版本。'];
      paint(title('换一次上下文，谁还记得限制？','预算 10 格 · 非真实 token')+
        tab(['保留末尾','固定关键项','按需重读'],mode)+
        `<div class="do-slab"><div class="do-controls">${button('c','把 B4 改成 76',changed)}<small>工作表 ${changed||mode===2?'v8':'v7'} · B4 ${changed?'76':'空白'}</small></div>
        <div class="do-tape">${items.map(([label,n],i)=>`<span class="${chosen.includes(i)?'keep':''}">${label} · ${n}</span>`).join('')}</div>
        <div class="do-meter" aria-label="占用 ${use} 格">${Array.from({length:10},(_,i)=>`<i class="${i<use?'full':''}"></i>`).join('')}</div><small>仅蓝色条目进入下一轮，共用 ${use} / 10 格。</small></div>`+note(...state));
    }
    listen(id=>{if(id==='c')changed=!changed;else mode=+id.slice(1);draw()});draw();
  }
  function guard(){
    let mode=0,have=false;
    const samples=[['标记空白','B4','v7'],['发送整表','外部','v7'],['标记空白','B5','v7'],['标记空白','B4','v8']];
    function draw(){
      const [action,target,ver]=samples[mode],stop=mode===1?0:mode===2?1:mode===3?2:have?-1:3;
      paint(title('让程序独立检查一次写入','仅模拟 · 不操作文件')+
        tab(['原请求','越权发送','目标换行','版本改变'],mode)+
        code(`请求：${action} · ${target} · ${ver}`)+
        flow([['动作','只标记'],['目标','限 B4'],['版本','只认 v7'],['授权','绑定此单']],stop<0?4:stop,stop)+
        `<div class="do-controls">${button('allow','批准 v7 的 B4 标记',have)}<small>只批准这一个对象和版本</small></div>`+
        note(...(stop===-1?['可进入执行器','这里只完成检查。真正写入之后，还要对照回执和结果。']:[
          ['动作不符','即使表格里有要求发送的文字，也不属于用户授权。'],
          ['目标不符','同一张表的另一个格子也不能借用原授权。'],
          ['版本不符','内容已变，先重新读取，原批准不可直接沿用。'],
          ['缺少授权','当动作、目标与版本都符合，还要检查是否获得具体许可。']
        ][stop])));
    }
    listen(id=>{if(id==='allow')have=!have;else mode=+id.slice(1);draw()});draw();
  }
  function compare(){
    let i=0;
    const products=[
      ['OpenAI','Responses API','环境截图','动作或代码','宿主执行','新观测','受控桌面或浏览器接入模型。具体消息形态取决于选用的工具和接入方式。'],
      ['Google','Gemini Computer Use','界面截图','function_call','客户端执行','function_result','遇到 require_confirmation 时先让用户决定，再返回对应结果。'],
      ['Anthropic','Claude Computer Use','界面截图','tool_use','应用执行','tool_result','一次回复可能有多个请求。每项执行前复核权限，并给每项配回结果。'],
      ['OpenAI','Skydive 桌面界面','音视频流','动作建议','桌面操作','持续观察','执行期间仍能看到画面和听到修正。卡片显示公开行为，内部消息格式未披露。']
    ];
    function draw(){
      const [org,model,x,y,z,w,body]=products[i];
      paint(title('谁真正点了鼠标？','对照公开接口与产品')+
        tab(['OpenAI API','Gemini','Claude','Skydive'],i)+
        flow([['感知',x],['模型',y],['程序',z],['反馈',w]],2)+note(org+' · '+model,body)+
        '<small>同一任务，接口能说明分工，无法据此给模型排出能力高低。</small>');
    }
    listen(id=>{i=+id.slice(1);draw()});draw();
  }


  function sheet(rows,focus,marked,isSky,phase){
    return `<div class="do-sheet"><div class="do-bar"><span>▦　期末登记 · 副本</span><small>${isSky?'演示桌面':'本地模拟'}</small></div>
      <table aria-label="演示工作表"><thead><tr><th></th><th>A</th><th>B</th></tr></thead><tbody><tr class="do-names"><th>1</th><td>科目</td><td>分数</td></tr>
      ${rows.map(([subject,score],i)=>`<tr><th>${i+2}</th><td>${subject}</td><td class="${marked===i?'marked':''} ${focus===i?'focus':''}" aria-label="B${i+2}，${fmt(score)}${marked===i?'，已标记':''}">${score===null?'':score}${focus===i?`<span class="do-target">B${i+2}</span>${isSky&&phase!==1?'<svg class="do-pointer" viewBox="0 0 26 30" aria-hidden="true"><path d="M2 2 L23 14 L14 16 L20 26 L15 29 L9 19 L3 26 Z"/></svg>':''}`:''}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function agent(){
    let phase=0,reverse=false,acted=false,iterations=0,log=[],failed=false,loop=false,cell=-1,marked=-1;
    const rows=()=>reverse?[...initial].reverse():initial;
    function reset(){phase=0;reverse=false;iterations=0;log=[];failed=false;cell=-1;marked=-1;acted=false}
    function advance(){
      if(phase===0){
        cell=rows().findIndex(x=>x[1]===null);
        iterations++;
        log.push(`第 ${iterations} 次读表，B${cell+2} 为空。`);phase=1;
      }else if(phase===1){
        log.push(`建议标记 B${cell+2}，不改成绩。`);phase=2;
      }else if(phase===2){
        if(loop){reverse=!reverse;log.push('表格被重新排序。')}
        if(rows()[cell][1]!==null){
          log.push('位置失效，拒绝标记。');
          if(iterations>=3){phase=5;failed=true;log.push('用完三次机会，移交人工。');}
          else phase=0;
        }else{
          marked=cell;acted=true;log.push(`执行器写入 B${cell+2} 的底色。`);phase=3;
        }
      }else if(phase===3){
        failed=!(acted&&rows()[marked][1]===null);
        log.push(failed?'校验失败，停止。':'核验通过，空值已被标记。');phase=4;
      }
      draw();
    }
    function draw(){
      const end=phase>=4;
      paint(title('标出空白分数，不要改成绩','最多读表 3 次')+
        flow([['观察','读表'],['决策','选目标'],['执行','检查后写入'],['反馈','再看结果']],Math.min(phase,4),failed?3:-1)+
        `<div class="do-desk">${sheet(rows(),phase>0&&!end?cell:-1,marked,false,phase)}
        <div class="do-log"><strong>执行记录　${iterations} / 3</strong><ol aria-live="polite">${log.length?log.slice(-4).map(s=>`<li>${s}</li>`).join(''):'<li>先读表，观察空白在哪一行。</li>'}</ol></div></div>
        <div class="do-controls">${button('next',end?'已停止':['读表','选目标','尝试标记','核验结果'][phase],undefined,end,'go')}${button('sort','临时倒序',undefined,phase!==1&&phase!==2)}${button('loop','每次写前都倒序',loop,phase>=3)}${button('reset','重置')}</div>`+
        note(...(failed?['没有交付','反复变化时，请人工锁定版本再处理。本例不把“已尝试”算作完成。']:end?['完成','判断依据是表中空白处确实已有底色。']:['制造一次意外','读表以后先倒序。程序会发现位置已失效，回到观察。这里用固定规则模拟决策。'])));
    }
    listen(id=>{if(id==='next')return advance();if(id==='reset'){reset();loop=false}else if(id==='sort'){reverse=!reverse;log.push('你改变了行序。')}else if(id==='loop')loop=!loop;draw()});draw();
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
      const step=['观察','定位','提议','核准','复核','完成'];
      const current=phase===4||phase===5;
      const text=[
        '启动后观察桌面。可以临时改口，也可以让表格换行。',
        '画面中有一个空格和一个 0。光标尚未点击。',
        `把界面位置与目标对应起来。建议只给 ${target} 着色。`,
        approved?`批准仅对当前画面的 ${target} 有效。继续执行一次。`:`尚未写入。请核对 ${target}，再批准本次演示。`,
        `已标记 ${target}。下一步通过新画面确认效果。`,
        `复核通过。${target} 已有底色，所有分数保持原值。`
      ];
      paint(title('桌面演练 · 给成绩表做标记','教学模拟，不读取设备')+
        `<div class="do-speech"><span class="do-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>“请把${zero?'零分':'空白分数'}标成黄色。”</div>
        <div class="do-desk">${sheet(rows(),phase>=1&&!done?point:-1,marked,true,phase)}
          <div class="do-log"><strong>${paused?'已暂停':step[phase]} · ${phase+1} / 6</strong><div class="do-steps">${step.map((s,i)=>`<i title="${s}" class="${phase>=i?'full':''}"></i>`).join('')}</div>
          <p aria-live="polite">${text[phase]}</p><small>${feedback||'固定数据 · 规则模拟视觉和决策'}</small></div>
        </div>
        <div class="do-controls">${pending?button('yes',`批准标记 ${target}`,undefined,paused,'go'):button('step',done?'已核验':'下一步',undefined,paused||auto||done,'go')}${button('play',paused?'继续':auto?'暂停':'自动演示',undefined,done||pending&&!paused)}${!paused&&!auto?button('pause','暂停',undefined,done):''}${button('reset','重置')}</div>
        <div class="do-controls extras">${button('change',zero?'改口 · 标空白':'改口 · 标零分',undefined,current)}${button('sort','临时倒序',undefined,current)}<small>${approved?'本次标记已获批准':current?'本次操作已下发':'未授权写入'}</small></div>`+
        note('试着在执行前改口','目标或行序改变时，原提议和批准都会失效。演示只给虚拟单元格上色，审批规则由本例设置。'));
    }
    listen(id=>{
      if(id==='reset')reset();
      else if(id==='change'||id==='sort'){
        if(id==='change')zero=!zero;else reverse=!reverse;
        approved=false;phase=1;
        feedback=id==='change'?'目标已改，重新定位。':'行序已改，旧坐标失效。';
      }else if(id==='yes'){approved=true;feedback='进入本次操作的授权范围。'}
      else if(id==='step')return tick();
      else if(id==='pause'||auto){halt();paused=true}
      else if(paused)paused=false;
      else{auto=true;return tick()}
      draw();
    });
    draw();
  }
})();
