const lab={title:'划出第一个达到分数线的位置',controls:[
  ['x','分数线',60,40,100,1],['strict','改为严格大于',false],
  ['disorder','把 55 放到 80 后面',false]
]};
function explore({x,strict,disorder}){
  const a=disorder?[40,60,60,60,70,80,55,95]:[40,55,60,60,60,70,80,95];
  const pass=v=>strict?v>x:v>=x;
  let l=0,r=a.length;
  const steps=[];
  const snapshot=m=>a.map((v,i)=>[String(i),String(v),i===m?'focus':i<l?'warn':i>=r?'ok':''])
    .concat([['末端',String(a.length),l===a.length?'focus':'']]);
  steps.push(['初始','[0, 8)','查找范围包含左端，不含右端，8 是允许的返回值。',snapshot(-1)]);
  while(l<r){
    const m=l+Math.floor((r-l)/2), v=a[m], yes=pass(v);
    const cells=snapshot(m);
    if(yes) r=m;
    else l=m+1;
    steps.push(['检查 '+m,String(v),(yes?'符合，右端移到 ':'不符合，左端移到 ')+(yes?r:l)+'。新区间 ['+l+', '+r+')。',cells]);
  }
  const slow=a.findIndex(pass), first=slow===-1?a.length:slow;
  const valid=a.every((v,i)=>i<first?!pass(v):pass(v));
  const verdict='二分返回 '+l+'，顺序扫描返回 '+first+'。'+(!valid?'条件没有形成连续后缀，本次二分缺乏保证。':l===a.length?'没有人符合条件。':'符合条件的有 '+(a.length-l)+' 人。');
  const cells=snapshot(l);
  steps.push(['边界',String(l),verdict,cells]);
  return {steps,cells,verdict,tone:valid?'ok':'warn'};
}
const sample={x:60,strict:false,disorder:false};
console.log(explore(sample));
