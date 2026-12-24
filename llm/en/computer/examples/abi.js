const lab={title:'A nested call overwrites the return address',controls:[
  ['nested','Call helper',true],['save','Save and restore return address',false],
  ['x','Score input',70,0,95,1]
]};
function explore({nested,save,x}){
  let ra=104,sp=1024,a0=x,slot=null;
  const steps=[];
  const snapshot=()=>[['ra',String(ra),'focus'],['sp',String(sp),''],
    ['Stack copy',String(slot??'Empty'),''],['a0',String(a0),'ok']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('Enter scorer','ra = 104','The main program calls from address 100 with a four-byte instruction.');
  if(save){
    sp-=16;slot=ra;
    add('Save state','sp = '+sp,'Store the original return address in a new frame.');
  }
  if(nested){
    ra=212;
    add('Nested call','ra = '+ra,'The call at 208 sets the return address to 212.');
    a0+=5;
    add('Helper returns','Back to '+ra,'The result goes into a0 and control returns to the scorer.');
  } else {
    a0+=5;
    add('Local computation',String(a0),'Add five locally without changing ra.');
  }
  if(save){
    ra=slot;slot=null;sp+=16;
    add('Restore state',String(ra),'Recover the address and free the frame.');
  }
  const ok=ra===104;
  const verdict='Score '+a0+'. Return to address '+ra+'. '+(ok?'Back in main.':'Still in the scorer. The outer return address was lost.');
  add('Scorer returns',String(ra),verdict);
  return {steps,cells:snapshot(),tone:ok?'ok':'bad',verdict};
}
const sample={nested:true,save:false,x:70};
console.log(explore(sample));
