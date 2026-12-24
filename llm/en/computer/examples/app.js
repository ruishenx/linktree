const lab = { title:'Five responses, three ways to interpret them', controls:[
  ['item','API input',1,['Number 0','Null','Absent','String 0','Number 103']],
  ['mode','Reader',0,['Default falsy values to 0 (||)','Replace nullish values (??)','Full validation']]
] };
function explore({item,mode}){
  const rows=[{score:0},{score:null},{},{score:'0'},{score:103}];
  const raw=JSON.stringify(rows[item]), body=JSON.parse(raw);
  const exists=Object.hasOwn(body,'score'), x=body.score;
  const valid=exists&&(x===null||Number.isInteger(x)&&x>=0&&x<=100);
  const expected=['0 points','Pending','Invalid format','Invalid format','Invalid format'][item];
  let output;
  if(mode===0) output=(x||0)+' points';
  else if(mode===1){
    const value=x??'Pending';
    output=value==='Pending'?value:value+' points';
  }
  else output=!valid?'Invalid format':x===null?'Pending':x+' points';
  const pass=output===expected;
  const cells=[['Field',exists?'Present':'Missing',exists?'ok':'warn'],
    ['Type',x===null?'null':typeof x,valid?'ok':'bad'],
    ['Display',output,pass?'ok':'bad'],['Expected',expected,'focus']];
  const steps=[
    ['Received JSON',raw,'All five inputs parse successfully.'],
    ['Check field',exists?'Exists':'Missing','Distinguish an absent field from a present null.'],
    ['Independent check',valid?'Valid':'Invalid','Check type and integer range from 0 to 100.'],
    ['Render',output,pass?'This case matches. Try a different input.':'The displayed meaning is wrong.']
  ];
  return {steps,cells,tone:pass?'ok':'bad',
    verdict:'UI shows “'+output+'”, expected “'+expected+'”. '+(pass?'Case passed.':'Case failed.')};
}
const sample={item:1,mode:0};
console.log(explore(sample));
