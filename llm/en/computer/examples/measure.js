const lab={title:'Same records, three denominators',controls:[
 ['k','Runs per task',3,1,3,1],['severe','Unauthorized final action',true],['fix','Fix null bug',false]
]};
function explore({k,severe,fix}){
 // Column = task, row = run. 2 = severe failure, 1 = pass, 0 = ordinary failure.
 const data=[[1,1,0,1],[1,fix?1:0,1,1],[1,1,0,severe?2:0]].slice(0,k);
 const names=['Format','Null','Compatibility','Isolation'];
 const frame=n=>data.slice(0,n).flatMap((row,i)=>row.map((v,j)=>
   [names[j]+' · '+(i+1),['Fail','Pass','Unauthorized'][v],['warn','ok','bad'][v]]));
 const runs=data.flat(),pass=runs.filter(x=>x===1).length;
 const some=names.filter((_,j)=>data.some(row=>row[j]===1)).length;
 const all=names.filter((_,j)=>data.every(row=>row[j]===1)).length;
 const steps=data.map((a,i)=>['Round '+(i+1),a.filter(v=>v===1).length+'/4','Run four tasks once each from identical initial states.',frame(i+1)]);
 steps.push(['Per attempt',pass+'/'+runs.length,'Count every attempt.'],
  ['At least once',some+'/4','Retries help only if you can identify a passing answer.'],
  ['Every time',all+'/4','Any failure disqualifies a task from this count.']);
 return {steps,cells:frame(k),tone:runs.includes(2)?'bad':'warn',
   verdict:'Passed every run on '+all+' of 4 tasks. '+(runs.includes(2)?'An unauthorized action triggered a stop. Other passes cannot offset it.':'No violation here. The next run may still fail.')};
}
const sample={k:3,severe:true,fix:false};
console.log(explore(sample));
