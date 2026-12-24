const lab={title:'What stays open after a file is replaced?',controls:[
  ['replace','Replace with new file',true],['alias','Extra hard link',true],['reopen','Reader reopens',false]
]};
function explore({replace,alias,reopen}){
  const steps=[],dir={Grades:7},data={7:'Old',8:'New'};
  if(alias)dir.Archive=7;
  let fd=null;
  const view=i=>i?i+' · '+data[i]:'None';
  const snapshot=()=>[['Grades',view(dir.Grades),'focus'],['Archive',view(dir.Archive),''],
    ['Descriptor 3',view(fd),fd&&fd!==dir.Grades?'warn':''],['New reader',view(dir.Grades),'']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('Directory','Target 7','Store paths separately from file objects.');
  fd=dir.Grades;
  add('Open','Descriptor 3','The open handle references object 7.');
  if(replace)dir.Grades=8;
  else data[dir.Grades]='New';
  add('Release',replace?'Rename':'In place',replace?'Point the Grades entry to a new object.':'Update object 7 directly.');
  if(reopen){ fd=dir.Grades;add('Reopen','Look up again','Close and look up the current name.'); }
  const old=data[fd],fresh=data[dir.Grades];
  const verdict='The original reader sees '+old+' and a new reader sees '+fresh+'. '+(alias?'The archive points to '+data[dir.Archive]+'.':'No archive alias.');
  add('Compare reads',old+' / '+fresh,verdict);
  return {steps,cells:snapshot(),tone:old!==fresh?'warn':'ok',verdict};
}
const sample={replace:true,alias:true,reopen:false};
console.log(explore(sample));
