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
  const labels=['App A','Kernel A','Router','Kernel B','App B'];
  const hubs=labels.map((v,i)=>`<div class="cc-relay-node">
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]||paths[1]}"/></svg>
    <b>${v}</b></div>`).join('');
  root.innerHTML=`
   <h2>Host A timed out. How many requests reached B?</h2>
   <p>Drop the first reply, run to the end and retry. Then enable deduplication and repeat. Compare how many requests B received with how many entries it recorded.</p>
   <div class="cc-relay-bar">
     <label>Message <select data-echo-char><option>A</option><option value="你">你 (you)</option><option value="你好">你好 (hello)</option></select></label>
     <label><input type="checkbox" data-echo-drop>Drop first reply</label>
     <label><input type="checkbox" data-echo-dedupe>Deduplicate at B by request ID</label>
     <button data-echo-reset>Reset ↺</button>
   </div>
   <div class="cc-relay-stage">
     <div class="cc-relay-meta"><b>Request #17</b><span data-echo-attempt></span><code data-echo-hex></code></div>
     <div class="cc-relay-map">
       <div class="cc-relay-lane"><i></i><em aria-hidden="true"></em></div>
       <div class="cc-relay-lane cc-relay-back"><i></i><em aria-hidden="true"></em></div>
       ${hubs}
     </div>
     <div class="cc-relay-step"><strong data-echo-where></strong><span data-echo-note></span></div>
   </div>
   <div class="cc-relay-controls">
     <button data-echo-send>Run to end</button><button data-echo-play>▶ Play</button>
     <button data-echo-next>Step →</button><button data-echo-retry disabled>Retry #17</button>
   </div>
   <div class="cc-relay-stats" aria-live="polite">
    <div><small>A · Reply</small><b data-echo-status></b></div>
    <div><small>B · Received</small><b data-echo-seen></b></div>
    <div><small>B · Recorded</small><b data-echo-count></b></div>
   </div>
   <div class="cc-relay-help"><b>Agent task</b><span data-echo-check></span><b>Human decision</b><span data-echo-rule></span></div>
   <details class="cc-relay-history"><summary>Trace and limitations</summary>
    <ol data-echo-log></ol>
    <p>Arrows trace the outgoing message and reply. Each host has its own application and kernel queues. A router forwards simplified datagrams. The byte count covers only the UTF-8 payload. The simulation omits headers, queue delays, reordering and system call details. Playback speed is for illustration only.</p>
    <p>An ordinary echo service returns the original bytes. Here B also records an entry to illustrate a side effect. Deduplication lasts for one run. We assume each ID belongs to a single payload and B saves the ID and entry atomically. Real systems need rules for expiration, concurrent requests and restarts. Changing an option resets this run.</p>
    <p>See <a href="https://www.rfc-editor.org/rfc/rfc862" target="_blank" rel="noopener">RFC 862 Echo Protocol</a> and <a href="https://www.rfc-editor.org/rfc/rfc8085" target="_blank" rel="noopener">RFC 8085 UDP usage guidelines</a>. This simulation runs locally without network traffic.</p>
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
    write('play','▶ Play');$('play').setAttribute('aria-pressed','false');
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
    write('attempt',attempt?'Attempt '+attempt:'Ready');
    write('where',(step?step+'/9 · ':'')+where);
    write('note',note);
    write('status',status);write('count',entries.length);write('seen',seen);
    $('status').parentElement.dataset.tone=failed?'warn':done()?'ok':'focus';
    $('count').parentElement.dataset.tone=entries.length>1?'bad':entries.length?'ok':'';
    $('retry').disabled=!(done()&&failed);
    $('send').disabled=$('next').disabled=$('play').disabled=done();
    if (step) {
      const item=document.createElement('li');
      item.textContent='Attempt '+attempt+', step '+step+' · '+where+' — '+note;
      $('log').append(item);
    }
    const issue=entries.length>1;
    write('check',issue?'B recorded the request twice. Use the ID to locate both entries and keep both traces.':
      failed?'Inspect B’s records. It recorded one entry even though A received no reply.':
      done()&&seen>1?'Two requests produced one record. Verify both the reply bytes and the saved entry.':
      'Track payload, ID and reply, then count records at B separately.');
    write('rule',issue?'Stop automatic retries. Identify the valid entry before deciding how to correct the duplicate.':
      failed?'Retry on a copy. Check for duplicate effects before allowing live writes.':
      'Define what counts as one submission. A matching echo alone cannot prove a single write.');
  }
  function reset(){
    pause();step=attempt=seen=0;known=new Map();entries=[];
    left=[];right=[];lost=false;status='Ready';wire=null;
    expected=encoder.encode($('char').value);
    write('hex',toHex(expected)+' · '+expected.length+' B');
    $('log').replaceChildren();
    paint('Start','A will send “'+$('char').value+'”. Step through or run to the end.');
  }
  function tick(){
    if(done())return;
    ++step;
    switch(step){
      case 1:
        ++attempt;status='Waiting';lost=false;
        left.push({id:17,body:expected.slice()});
        paint('App A','Pass the encoded message and request ID to the local kernel.');break;
      case 2:
        wire=left.shift();
        paint('Kernel A','The datagram leaves the queue. Success means local acceptance only.');break;
      case 3:
        paint('Routing','Use the destination address to choose the outgoing interface toward B. Keep the payload intact.');break;
      case 4:
        right.push(wire);wire=null;
        paint('Kernel B','Queued at the receiver. The app has yet to read it.');break;
      case 5:{
        const request=right.shift();seen++;
        const repeated=$('dedupe').checked&&known.has(request.id);
        if(!repeated){entries.push(request.id);known.set(request.id,request.body.slice());}
        right.push({id:request.id,body:known.get(request.id).slice()});
        paint('App B',repeated?'Known ID. Return the saved result without a new record.':
          'Read “'+decoder.decode(request.body)+'”, add one entry and prepare an echo.');break;
      }
      case 6:
        wire=right.shift();
        paint('Kernel B','The reply carries the same ID back to A.');break;
      case 7:
        paint('Routing','The router forwards the reply to A.');break;
      case 8:
        lost=attempt===1&&$('drop').checked;
        if(!lost)left.push(wire);
        wire=null;
        paint(lost?'Reply lost':'Kernel A',lost?'The reply was lost on the last hop. A still waits.':'The reply reached A’s kernel. The application still needs to check it.');break;
      case 9:{
        pause();
        const reply=left.shift();
        if(!reply){status='Timeout';paint('Timeout','A cannot see B’s records. Retry the same request and compare both ends.');break;}
        const ok=reply.id===17&&reply.body.length===expected.length&&reply.body.every((b,i)=>b===expected[i]);
        status=ok?'Verified':'Mismatch';
        paint('Check the echo','A received “'+decoder.decode(reply.body)+'”. '+
          (!ok?'The ID, length or payload differs.':entries.length>1?'The reply matches, but B recorded the request twice.':'The ID, length and every byte match.'));break;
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
    write('play','Ⅱ Pause');$('play').setAttribute('aria-pressed','true');
    timer=setInterval(()=>{if(document.hidden||root.closest('[hidden]'))pause();else tick()},1250);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  reset();
})();
