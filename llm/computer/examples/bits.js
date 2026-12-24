const lab = { title: '翻转一位，猜猜字母会怎样变', controls: [
  ['value','原始字节',65,0,255,1],
  ['index','位号',5,0,7,1],
  ['flip','翻转所选位',true]
] };
function explore({value,index,flip}) {
  const mask = 1 << index;
  const result = flip ? value ^ mask : value;
  const cellsFor = (n) => Array.from({length:8}, (_,j) => {
    const i = 7-j;
    return ['位 '+i, String(n >> i & 1), i===index?'focus':(n>>i&1)?'ok':''];
  });
  const weights = [];
  for (let i=7; i>=0; --i) if (result >> i & 1) weights.push(2**i);
  const hex = result.toString(16).toUpperCase().padStart(2,'0');
  const symbol = result>127?'非 ASCII':result===32?'空格':
    result<32 || result===127?'控制字符':String.fromCharCode(result);
  const cells = cellsFor(result);
  return {steps:[
    ['原值',String(value),'右端是第 0 位，蓝色是待观察位置。',cellsFor(value)],
    ['掩码',String(mask),'只在目标位置放一个 1。',cellsFor(mask)],
    [flip?'异或':'保持',String(result),'置 1 的位权相加得到 '+(weights.join(' + ')||'0')+'。',cells],
    ['字符表',symbol,'十六进制每一位对应四个比特。',cells]
  ],cells,verdict:'无符号值 '+result+'，十六进制 0x'+hex+'，ASCII 解释为「'+symbol+'」。',tone:'ok'};
}
const sample = {value:65,index:5,flip:true};
console.log(explore(sample));
