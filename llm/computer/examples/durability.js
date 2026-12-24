const lab={title:'什么时候可以告诉提交者已保存',controls:[
  ['fileSync','同步临时文件',true],['dirSync','同步父目录',false],
  ['cut','第几步后断电',4,1,4,1]
]};
function explore({fileSync,dirSync,cut}){
  const steps=[];
  let content=false, visible=false, name=false;
  const mark=(label,v)=>[label,v?'已完成':'未确认',v?'ok':'warn'];
  const snapshot=()=>[['当前路径',visible?'新':'旧','focus'],mark('新数据同步',content),
    mark('目录同步',name),['可承诺',name&&content?'新版本':'待核对',name&&content?'ok':'warn']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('写临时文件','缓存','同一目录中新建临时文件，写入新数据。');
  if(cut>=2){
    content=fileSync;
    add('文件同步',content?'成功':'跳过','只把成功的文件同步算作数据稳定的证据。');
  }
  if(cut>=3){
    visible=true;
    add('原子换名','新路径可见','此时新打开的读者已能看到新版。');
  }
  if(cut>=4){
    name=dirSync;
    add('目录同步',name?'成功':'跳过','检查名字变更是否得到持久化确认。');
  }
  add('断电','清空缓存','保守评估能承诺的结果，不推测设备的后台回写。');
  const safe=name&&content;
  const verdict=safe?'本模型下新内容和新名字均有持久化依据。':
    !visible?'仍是原来的稳定版本，新版尚未发布。':
    !content?'新版数据缺少独立同步确认。':'当前可见新版，但重启后的名字变更还没有保证。';
  add('评估承诺',safe?'可确认':'先别确认',verdict);
  return {steps,cells:snapshot(),tone:safe?'ok':'warn',verdict};
}
const sample={fileSync:true,dirSync:false,cut:4};
console.log(explore(sample));
