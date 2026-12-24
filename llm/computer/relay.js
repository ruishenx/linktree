/* Application-level echo over a model datagram transport. No traffic leaves the page. */
(()=>{
  'use strict';
  const root=document.getElementById('cc-relay');
  if(!root)return;
  const paths=[
    'M4 4H28V22H4ZM10 28H22M16 22V28M9 10L13 13L9 16M16 16H22',
    'M7 7H25V25H7ZM12 12H20V20H12ZM11 3V7M16 3V7M21 3V7M11 25V29M16 25V29M21 25V29M3 11H7M3 16H7M3 21H7M25 11H29M25 16H29M25 21H29',
    'M16 2A14 14 0 1 1 15.99 2ZM7 12H24L20 8M25 20H8L12 24',
    '',
    'M5 4H27V14H5ZM5 18H27V28H5ZM10 9H12M10 23H12M19 9H22M19 23H22'
  ];
  const labels=['甲应用','甲内核','路由器','乙内核','乙应用'];
  const hubs=labels.map((v,i)=>`<div class="cc-relay-node">
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]||paths[1]}"/></svg>
    <b>${v}</b></div>`).join('');
  root.innerHTML=`
   <h2>甲机超时，乙机究竟收到了几次？</h2>
   <p>勾选「丢掉首次回包」，试着重发。再启用去重，重做同一次实验。</p>
   <div class="cc-relay-bar">
     <label>字符 <select data-echo-char><option>A</option><option>你</option><option>你好</option></select></label>
     <label><input type="checkbox" data-echo-drop>丢掉首次回包</label>
     <label><input type="checkbox" data-echo-dedupe>乙机按请求号去重</label>
     <button data-echo-reset>重置 ↺</button>
   </div>
   <div class="cc-relay-stage">
     <div class="cc-relay-meta"><b>请求 #17</b><span data-echo-attempt></span><code data-echo-hex></code></div>
     <div class="cc-relay-map">
       <div class="cc-relay-lane"><i></i><em aria-hidden="true"></em></div>
       <div class="cc-relay-lane cc-relay-back"><i></i><em aria-hidden="true"></em></div>
       ${hubs}
     </div>
     <div class="cc-relay-step"><strong data-echo-where></strong><span data-echo-note></span></div>
   </div>
   <div class="cc-relay-controls">
     <button data-echo-send>发送到终点</button><button data-echo-play>▶ 播放</button>
     <button data-echo-next>单步 →</button><button data-echo-retry disabled>重发 #17</button>
   </div>
   <div class="cc-relay-stats" aria-live="polite">
    <div><small>甲机 · 回包</small><b data-echo-status></b></div>
    <div><small>乙机 · 收到次数</small><b data-echo-seen></b></div>
    <div><small>乙机 · 记账次数</small><b data-echo-count></b></div>
   </div>
   <div class="cc-relay-help"><b>交给 Agent</b><span data-echo-check></span><b>人工决定</b><span data-echo-rule></span></div>
   <details class="cc-relay-history"><summary>逐步记录与实验边界</summary>
    <ol data-echo-log></ol>
    <p>图中箭头表示应用消息的去程和回程。两台主机各有独立的应用和内核队列，路由器转发简化的数据报。只计 UTF-8 正文大小，忽略首部、排队时长、链路重排和系统调用细节。播放间隔不代表网络时延。</p>
    <p>普通回声只需原样送回。本例另加一次记账，表示有副作用的业务提交。去重表只在一次实验中有效，假设请求号与正文绑定、记录写入与登记请求号一起完成。真实系统还要规定去重期限、并发冲突和重启恢复。更改选项会从头开始。</p>
    <p>可对照 <a href="https://www.rfc-editor.org/rfc/rfc862" target="_blank" rel="noopener">RFC 862 回声协议</a>及 <a href="https://www.rfc-editor.org/rfc/rfc8085" target="_blank" rel="noopener">RFC 8085 数据报使用建议</a>。本页只在本地运算，不发送网络请求。</p>
   </details>`;
  const $=key=>root.querySelector('[data-echo-'+key+']');
  const write=(k,msg)=>{$(k).textContent=msg};
  const hubsEls=[...root.querySelectorAll('.cc-relay-node')];
  const [out,back]=root.querySelectorAll('.cc-relay-lane');
  const toHex=a=>Array.from(a,n=>n.toString(16).padStart(2,'0').toUpperCase()).join(' ');
  const encoder=new TextEncoder(), decoder=new TextDecoder('utf-8',{fatal:true});
  let attempt,step,seen,entries,known,timer,status,wire,left,right,lost,expected;
  const done=()=>step===9;
  function pause(){
    clearInterval(timer);timer=null;
    write('play','▶ 播放');$('play').setAttribute('aria-pressed','false');
  }
  function track(line,pct,active,dropped){
    line.style.setProperty('--echo-end',pct+'%');
    line.dataset.path=dropped?'lost':active?'active':'idle';
  }
  function paint(where,note){
    const failed=lost&&step>=8;
    const location=failed?-1:step<=1?0:step<=5?step-1:9-step;
    hubsEls.forEach((el,i)=>{
      el.classList.toggle('cc-relay-on',i===location);
      el.classList.toggle('cc-relay-active',i<step&&i!==location);
    });
    track(out,Math.max(0,Math.min(4,step-1))*25,step<=5,false);
    track(back,failed?62.5:Math.max(0,step-5)*25,step>5,failed);
    write('attempt',attempt?'第 '+attempt+' 次发送':'待发送');
    write('where',(step?step+'/9　':'')+where);
    write('note',note);
    write('status',status);write('count',entries.length);write('seen',seen);
    $('status').parentElement.dataset.tone=failed?'warn':done()?'ok':'focus';
    $('count').parentElement.dataset.tone=entries.length>1?'bad':entries.length?'ok':'';
    $('retry').disabled=!(done()&&failed);
    $('send').disabled=$('next').disabled=$('play').disabled=done();
    if (step) {
      const item=document.createElement('li');
      item.textContent=attempt+'·'+step+'　'+where+'　'+note;
      $('log').append(item);
    }
    const issue=entries.length>1;
    write('check',issue?'同一请求记了两次。按请求号列出重复项，并保留两次收发记录。':
      failed?'核对乙机记录。甲机没有收到应答，乙机已经完成了一次记账。':
      done()&&seen>1?'两次请求只记一笔，复核回包字节和业务记录两份证据。':
      '跟踪正文、请求号和回包，另查乙机最终记录数。');
    write('rule',issue?'停止自动重试。先确认哪一笔有效，再决定是否补偿。':
      failed?'在副本中试重发。真实写入前先确定重试会不会重复产生效果。':
      '定义“一次提交”按什么识别。收到相同回声无法单独证明只记了一次。');
  }
  function reset(){
    pause();step=attempt=seen=0;known=new Map();entries=[];
    left=[];right=[];lost=false;status='待发送';wire=null;
    expected=encoder.encode($('char').value);
    write('hex',toHex(expected)+' · '+expected.length+' B');
    $('log').replaceChildren();
    paint('起点','甲机准备发送「'+$('char').value+'」。选择单步跟踪，或直接运行到终点。');
  }
  function tick(){
    if(done())return;
    ++step;
    switch(step){
      case 1:
        ++attempt;status='等待中';lost=false;
        left.push({id:17,body:expected.slice()});
        paint('甲应用','编码后交给本机内核。请求号与正文一起提交。');break;
      case 2:
        wire=left.shift();
        paint('甲内核','数据报离开发送队列。发送成功只表明本机接受了请求。');break;
      case 3:
        paint('路由转发','依据目标地址选择通往乙机的出口，正文保持不变。');break;
      case 4:
        right.push(wire);wire=null;
        paint('乙内核','报文已入接收队列，应用还没取走它。');break;
      case 5:{
        const request=right.shift();seen++;
        const repeated=$('dedupe').checked&&known.has(request.id);
        if(!repeated){entries.push(request.id);known.set(request.id,request.body.slice());}
        right.push({id:request.id,body:known.get(request.id).slice()});
        paint('乙应用',repeated?'识别到旧请求号，返回上次结果，不再记账。':
          '读出「'+decoder.decode(request.body)+'」，新增一笔记录，准备原样回送。');break;
      }
      case 6:
        wire=right.shift();
        paint('乙内核','回包带着同一个请求号，目的地换成甲机。');break;
      case 7:
        paint('路由转发','回包已到路由器，向甲机转发。');break;
      case 8:
        lost=attempt===1&&$('drop').checked;
        if(!lost)left.push(wire);
        wire=null;
        paint(lost?'回包丢失':'甲内核',lost?'回包在最后一段丢失，甲机仍在等待。':'回包到达甲机内核，等待应用核对。');break;
      case 9:{
        pause();
        const reply=left.shift();
        if(!reply){status='超时';paint('超时','甲机看不到乙机的记账结果。重发同一请求，再比较两端。');break;}
        const ok=reply.id===17&&reply.body.length===expected.length&&reply.body.every((b,i)=>b===expected[i]);
        status=ok?'已核对':'不一致';
        paint('核对回声','甲机收到「'+decoder.decode(reply.body)+'」。'+
          (entries.length>1?'回包内容正确，但乙机已经重复记账。':'核对了请求号、长度与每一个字节。'));break;
      }
    }
  }
  function finish(){pause();while(!done())tick();}
  for(const name of ['char','drop','dedupe'])$(name).onchange=reset;
  $('reset').onclick=reset;
  $('next').onclick=()=>{pause();tick();};
  $('send').onclick=finish;
  $('retry').onclick=()=>{if(done()&&lost){step=0;finish();}};
  $('play').onclick=()=>{
    if(timer)return pause();
    tick();if(done())return;
    write('play','Ⅱ 暂停');$('play').setAttribute('aria-pressed','true');
    timer=setInterval(()=>{if(document.hidden||root.closest('[hidden]'))pause();else tick()},1250);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  reset();
})();
