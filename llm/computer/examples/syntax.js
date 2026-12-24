const lab={title:'给同一串数字换一棵语法树',controls:[
  ['a','第一个数',12,1,20,1],['mode','解析规则',0,['乘法优先','显式括号','同级左结合']]
]};
function explore({a,mode}){
  const source=mode===1?'('+a+'+3)*4':a+'+3*4';
  const tokens=source.match(/\d+|[()+*]/g);
  let i=0;
  // 先读一个原子，再按优先级把二元算符接到树上。
  const rank={'+':1,'*':mode===2?1:2};
  function expr(min){
    const t=tokens[i++];
    let left;
    if(t==='('){
      left=expr(1);
      if(tokens[i++]!==')') throw Error('右括号缺失');
    } else left=Number(t);
    while(rank[tokens[i]]>=min){
      const op=tokens[i++];
      const right=expr(rank[op]+1);
      left={op,left,right};
    }
    return left;
  }
  const steps=[],tree=expr(1);
  const cells=tokens.map((x,j)=>[String(j),x,'']);
  steps.push(['拆词',tokens.length+' 项','连续数字组成一个整数。',cells]);
  const form=x=>typeof x==='number'?x:'('+form(x.left)+x.op+form(x.right)+')';
  steps.push(['建树',tree.op,'最后计算的是最外层运算 '+form(tree)+'。',cells]);
  function calc(x){
    if(typeof x==='number') return x;
    const l=calc(x.left),r=calc(x.right),v=x.op==='+'?l+r:l*r;
    const state=[['左值',String(l),''],['运算',x.op,'focus'],['右值',String(r),''],['结果',String(v),'ok']];
    steps.push(['求值',String(v),l+x.op+r+' = '+v,state]);
    return v;
  }
  const v=calc(tree);
  return {steps,cells:steps.at(-1)[3],tone:mode===2?'warn':'ok',verdict:form(tree)+' = '+v+'。根节点决定最后一次运算。'};
}
const sample={a:12,mode:0};
console.log(explore(sample));
