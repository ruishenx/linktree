const lab = { title:'Sixteen records on four leaf pages', controls:[
  ['sortBy','First key field',0,['Class','Seat']],
  ['filter','Predicate',0,['Same class','Same seat']],
  ['target','Target ID',3,1,4,1]
] };
function explore({sortBy,filter,target}){
  const rows=Array.from({length:16},(_,i)=>[Math.floor(i/4)+1,i%4+1]);
  rows.sort((a,b)=>a[sortBy]-b[sortBy] || a[1-sortBy]-b[1-sortBy]);
  // Rows display class · seat regardless of sort order.
  const seen=new Set(), hits=new Set(), steps=[];
  const cells=()=>rows.map((r,i)=>['Page '+(1+Math.floor(i/4)),r.join('·'),
    hits.has(i)?'ok':seen.has(i)?'focus':'']);
  for(let p=0;p<4;p++){
    const start=p*4;
    const skip=sortBy===filter && rows[start][filter]!==target;
    if(!skip){
      for(let i=start;i<start+4;i++){
        seen.add(i);
        if(rows[i][filter]===target) hits.add(i);
      }
    }
    steps.push(['Page '+(p+1),skip?'Skip':'Matches so far · '+hits.size,
      skip?'First-column bounds exclude this page.':'Inspect this page. Matches are green.',cells()]);
  }
  return {steps,cells:cells(),tone:seen.size===4?'ok':'focus',
    verdict:'Matches · '+hits.size+'. Leaf pages read · '+seen.size/4+'. This count excludes internal navigation, base records and caching.'};
}
const sample={sortBy:0,filter:0,target:3};
console.log(explore(sample));
