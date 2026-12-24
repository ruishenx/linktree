const lab={title:'One sequence, different parse trees',controls:[
  ['a','First number',12,1,20,1],['mode','Rule',0,['Multiply first','Parentheses','Equal precedence, left associative']]
]};
function explore({a,mode}){
  const source=mode===1?'('+a+'+3)*4':a+'+3*4';
  const tokens=source.match(/\d+|[()+*]/g);
  let i=0;
  // Read an atom. Attach binary operators by precedence.
  const rank={'+':1,'*':mode===2?1:2};
  function expr(min){
    const t=tokens[i++];
    let left;
    if(t==='('){
      left=expr(1);
      if(tokens[i++]!==')') throw Error('Missing closing parenthesis');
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
  steps.push(['Tokenize',tokens.length+' items','Consecutive digits form an integer.',cells]);
  const form=x=>typeof x==='number'?x:'('+form(x.left)+x.op+form(x.right)+')';
  steps.push(['Parse',tree.op,'The outermost operation runs last in '+form(tree)+'.',cells]);
  function calc(x){
    if(typeof x==='number') return x;
    const l=calc(x.left),r=calc(x.right),v=x.op==='+'?l+r:l*r;
    const state=[['Left',String(l),''],['Operator',x.op,'focus'],['Right',String(r),''],['Result',String(v),'ok']];
    steps.push(['Evaluate',String(v),l+x.op+r+' = '+v,state]);
    return v;
  }
  const v=calc(tree);
  return {steps,cells:steps.at(-1)[3],tone:mode===2?'warn':'ok',verdict:form(tree)+' = '+v+'. The root determines the final operation.'};
}
const sample={a:12,mode:0};
console.log(explore(sample));
