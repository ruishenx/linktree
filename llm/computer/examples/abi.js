const lab={title:'跟踪第二次调用覆盖的返回地址',controls:[
  ['nested','调用辅助函数',true],['save','保存并恢复返回地址',false],
  ['x','输入分数',70,0,95,1]
]};
function explore({nested,save,x}){
  let ra=104,sp=1024,a0=x,slot=null;
  const steps=[];
  const snapshot=()=>[['ra',String(ra),'focus'],['sp',String(sp),''],
    ['栈中备份',String(slot??'空'),''],['a0',String(a0),'ok']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('进入计分','ra = 104','主程序在地址 100 执行四字节调用指令。');
  if(save){
    sp-=16;slot=ra;
    add('保存现场','sp = '+sp,'在新栈帧中保存原来的返回地址。');
  }
  if(nested){
    ra=212;
    add('嵌套调用','ra = '+ra,'地址 208 的调用把返回地址换成 212。');
    a0+=5;
    add('辅助返回','回到 '+ra,'结果放在 a0，控制权交还计分函数。');
  } else {
    a0+=5;
    add('本地计算',String(a0),'本地加五，不覆盖 ra。');
  }
  if(save){
    ra=slot;slot=null;sp+=16;
    add('恢复现场',String(ra),'取回原返回地址，释放栈帧。');
  }
  const ok=ra===104;
  const verdict='得分 '+a0+'，将跳到 '+ra+'。'+(ok?'回到主程序。':'仍在计分函数内，丢失了外层返回地址。');
  add('计分返回',String(ra),verdict);
  return {steps,cells:snapshot(),tone:ok?'ok':'bad',verdict};
}
const sample={nested:true,save:false,x:70};
console.log(explore(sample));
