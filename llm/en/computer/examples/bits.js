const lab = { title: 'Flip one bit. What happens to the letter?', controls: [
  ['value','Original byte',65,0,255,1],
  ['index','Bit index',5,0,7,1],
  ['flip','Flip selected bit',true]
] };
function explore({value,index,flip}) {
  const mask = 1 << index;
  const result = flip ? value ^ mask : value;
  const cellsFor = (n) => Array.from({length:8}, (_,j) => {
    const i = 7-j;
    return ['Bit '+i, String(n >> i & 1), i===index?'focus':(n>>i&1)?'ok':''];
  });
  const weights = [];
  for (let i=7; i>=0; --i) if (result >> i & 1) weights.push(2**i);
  const hex = result.toString(16).toUpperCase().padStart(2,'0');
  const symbol = result>127?'Non-ASCII':result===32?'Space':
    result<32 || result===127?'Control character':String.fromCharCode(result);
  const cells = cellsFor(result);
  return {steps:[
    ['Original',String(value),'Bit 0 is on the right. Blue marks the selected bit.',cellsFor(value)],
    ['Mask',String(mask),'Set only the target bit to 1.',cellsFor(mask)],
    [flip?'XOR':'Hold',String(result),'Sum the weights of set bits to get '+(weights.join(' + ')||'0')+'.',cells],
    ['Character table',symbol,'One hex digit corresponds to four bits.',cells]
  ],cells,verdict:'Unsigned '+result+', hex 0x'+hex+', ASCII “'+symbol+'”.',tone:'ok'};
}
const sample = {value:65,index:5,flip:true};
console.log(explore(sample));
