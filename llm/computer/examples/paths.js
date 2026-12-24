const lab={title:'同名替换后再读一次',controls:[
  ['replace','用新文件替换',true],['alias','另有硬链接',true],['reopen','读者重新打开',false]
]};
function explore({replace,alias,reopen}){
  const steps=[],dir={成绩:7},data={7:'旧',8:'新'};
  if(alias)dir.留档=7;
  let fd=null;
  const view=i=>i?i+' · '+data[i]:'无';
  const snapshot=()=>[['成绩',view(dir.成绩),'focus'],['留档',view(dir.留档),''],
    ['描述符 3',view(fd),fd&&fd!==dir.成绩?'warn':''],['新读者',view(dir.成绩),'']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('目录','对象 7','路径与文件对象分开保存。');
  fd=dir.成绩;
  add('打开','描述符 3','这个读者通过打开记录引用对象 7。');
  if(replace)dir.成绩=8;
  else data[dir.成绩]='新';
  add('发布',replace?'换名':'原地改',replace?'把成绩这个名字指到另一对象。':'直接更新对象 7 的内容。');
  if(reopen){ fd=dir.成绩;add('重开','再查目录','关闭后按当前名字重新查找。'); }
  const old=data[fd],fresh=data[dir.成绩];
  const verdict='原读者见'+old+'版，新读者见'+fresh+'版。'+(alias?'留档见'+data[dir.留档]+'版。':'没有留档别名。');
  add('分别读',old+' / '+fresh,verdict);
  return {steps,cells:snapshot(),tone:old!==fresh?'warn':'ok',verdict};
}
const sample={replace:true,alias:true,reopen:false};
console.log(explore(sample));
