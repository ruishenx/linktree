const lab={title:'Did changing the header rebuild the object file?',controls:[
  ['value','New bonus',5,0,9,1],['rebuild','Recompile scorer',false],
  ['include','Link scorer',true]
]};
function explore({value,rebuild,include}){
  const steps=[],initial=2,base=70;
  let obj=initial,symbol='Unresolved',answer='·';
  const snapshot=()=>[['Header',String(value),'focus'],['score.o',String(obj),obj===value?'ok':'warn'],
    ['Symbol score',symbol,''],['Score',String(answer),'']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('Header','BONUS '+value,'Return the base score plus the BONUS macro.');
  if(rebuild){
    add('Preprocess','x + '+value,'Substitute the updated macro constant.');
    add('Compile','Add '+value,'Emit a schematic add-immediate instruction.');
    obj=value;
    add('Assemble','score.o','The new object carries the new constant.');
  } else add('Reuse cache','Old score.o','The header was not reread.');
  const symbols=include?{score:obj}:{};
  const found=Object.hasOwn(symbols,'score');
  symbol=found?'Resolved':'Undefined';
  add('Link',symbol,found?'The reference to score is resolved.':'No implementation of score was found.');
  if(found) answer=base+symbols.score;
  const expected=base+value;
  const verdict=!found?'Link failed. There is no new program to check.':
    'Got '+answer+', expected '+expected+'. '+(expected===answer?'This example matches.':'Linked successfully with a stale constant.');
  add('Acceptance',String(answer),verdict);
  return {steps,cells:snapshot(),tone:answer===expected?'ok':'bad',verdict};
}
const sample={value:5,rebuild:false,include:true};
console.log(explore(sample));
