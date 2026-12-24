const lab = { title:'让旧缓冲区接收新字节', controls:[
  ['delay','设备完成的时刻',3,1,4,1],
  ['wait','等到完成通知再读',true],
  ['sync','归还 CPU 前执行同步',true]
] };
function explore({delay,wait,sync}) {
  // 教学模型采用非一致性缓存。演示的是可能的旧值，绝非真实驱动。
  let ram='A', cache='A', owner='设备', read='未读';
  const steps=[];
  const add=(name,label,note)=>steps.push([name,label,note,[
    ['使用权',owner,'focus'],['内存',ram,ram==='B'?'ok':''],
    ['CPU 副本',cache,cache===ram?'':'warn'],['上交结果',read,read==='A'?'bad':'']
  ]]);
  add('发起','时刻 0','向仿真设备寄存器写入启动命令。');
  if (!wait) {
    read=cache;
    add('过早读取','时刻 0','设备仍拥有缓冲区，此时读取没有保证。图中保留旧值。');
  }
  ram='B';
  add('传输完成','时刻 '+delay,'设备写入 B，旧 CPU 副本尚未更新。');
  add('通知','已完成','驱动收到完成信号，随后准备取回使用权。');
  if (sync) {
    cache=ram; owner='CPU';
    add('同步','CPU 可读','用刷新后的观察表示完成同步的效果。');
  }
  if (wait) {
    read=cache;
    add('取值',read,sync?'读取同步后的内容。':'尚未交接使用权，可能读到旧值。');
  } else {
    add('核对',read,'后续通知不会自动更正已上交的结果。');
  }
  return {steps,cells:steps.at(-1)[3],tone:wait&&sync?'ok':'bad',
    verdict:'时刻 '+(wait?delay:0)+' 上交 '+read+'。'+
      (wait&&sync?'本次遵守了交接次序。':'此次演示出现了过早读取旧数据的风险。')};
}
const sample = {delay:3,wait:true,sync:true};
console.log(explore(sample));
