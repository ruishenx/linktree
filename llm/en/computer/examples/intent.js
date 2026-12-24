const lab={title:'Four records, three averages',controls:[
 ['rule','Count',0,['Graded only','Entire class','Skip falsy']],
 ['mark','Score A',90,0,100,1],['extra','C updated to 60',false]
]};
function explore({rule,mark,extra}){
 const scores=[mark,0,extra?60:null,null],state=['Graded','Graded',extra?'Graded':'Pending entry','Absent'];
 const use=scores.map((x,i)=>[state[i]==='Graded',true,Boolean(x)][rule]);
 const grid=n=>scores.map((v,i)=>['ABCD'[i]+' · '+state[i],v??'Empty',i>=n?'':use[i]?'ok':'warn']);
 let sum=0,count=0;
 const steps=scores.map((x,i)=>{
   if(use[i]){sum+=x??0;count++}
   return ['Process '+'ABCD'[i],sum+' ÷ '+count,
    (use[i]?'Include row. ':'Skip row. ')+'Sum '+sum+', denominator '+count+'.',grid(i+1)];
 });
 const mean=count?+(sum/count).toFixed(2):'Undefined';
 const right=use.every((u,i)=>u===(state[i]==='Graded'));
 steps.push(['Mean',mean,'Check which rows entered the denominator before checking division.']);
 return {steps,cells:grid(4),tone:right?'ok':'bad',verdict:'Mean · '+mean+'. '+
   (right?'Matches the graded-only rule.':'Membership differs. An equal mean by chance fails the test.')};
}
const sample={rule:0,mark:90,extra:false};
console.log(explore(sample));
