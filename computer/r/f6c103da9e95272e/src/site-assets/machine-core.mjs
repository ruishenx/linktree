// M1 teaching board: one RV32I core, 4 KiB of little-endian RAM and a TX register.
export const RAM_BYTES = 4096;
export const UART_TX = 0x10000000;
export const MAX_STEPS = 4096;
export const hex = value => '0x' + (value >>> 0).toString(16).padStart(8, '0');

function numberToken(text) {
  if (!/^[+-]?(?:0x[0-9a-f]+|\d+)$/i.test(text)) throw Error('需要十进制或十六进制整数：' + text);
  const magnitude = Number(text.replace(/^[+-]/, ''));
  return text[0] === '-' ? -magnitude : magnitude;
}

function inRange(value, min, max, kind) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw Error(kind + ' 的范围是 ' + min + ' 到 ' + max);
  }
  return value;
}

function reg(text) {
  if (!/^x(?:[0-9]|[12][0-9]|3[01])$/i.test(text)) throw Error('寄存器必须写为 x0 到 x31：' + text);
  return Number(text.slice(1));
}

function operands(args, count) {
  const parts = args.split(',').map(part => part.trim());
  if (parts.length !== count || parts.some(part => !part)) throw Error('需要 ' + count + ' 个用逗号分隔的操作数');
  return parts;
}

function encode(line, pc, labels) {
  const match = /^(\S+)(?:\s+(.*))?$/.exec(line);
  const op = match[1].toLowerCase();
  const args = match[2] || '';
  if (op === 'lui') {
    const [rd, value] = operands(args, 2);
    const upper = inRange(numberToken(value), 0, 0xfffff, 'LUI 的 20 位立即数');
    return (upper << 12 | reg(rd) << 7 | 0x37) >>> 0;
  }
  if (op === 'addi') {
    const [rd, rs, value] = operands(args, 3);
    const immediate = inRange(numberToken(value), -2048, 2047, 'ADDI 立即数');
    return ((immediate & 0xfff) << 20 | reg(rs) << 15 | reg(rd) << 7 | 0x13) >>> 0;
  }
  if (op === 'add') {
    const [rd, rs1, rs2] = operands(args, 3);
    return (reg(rs2) << 20 | reg(rs1) << 15 | reg(rd) << 7 | 0x33) >>> 0;
  }
  if (op === 'sb') {
    const [rs2, address] = operands(args, 2);
    const base = /^([^()]+)\(\s*(x\d+)\s*\)$/i.exec(address);
    if (!base) throw Error('地址应写成 偏移(寄存器)，例如 0(x1)');
    const immediate = inRange(numberToken(base[1].trim()), -2048, 2047, 'SB 偏移') & 0xfff;
    return ((immediate >> 5) << 25 | reg(rs2) << 20 | reg(base[2]) << 15 |
      (immediate & 31) << 7 | 0x23) >>> 0;
  }
  if (op === 'beq') {
    const [rs1, rs2, target] = operands(args, 3);
    let offset;
    if (labels.has(target)) offset = labels.get(target) - pc;
    else if (/^[a-z_.]/i.test(target)) throw Error('找不到标签 ' + target);
    else offset = numberToken(target);
    inRange(offset, -4096, 4094, 'BEQ 的相对字节偏移');
    if (offset % 2) throw Error('BEQ 的字节偏移必须是 2 的倍数');
    const imm = offset & 0x1fff;
    return ((imm >> 12) << 31 | ((imm >> 5) & 63) << 25 | reg(rs2) << 20 | reg(rs1) << 15 |
      ((imm >> 1) & 15) << 8 | ((imm >> 11) & 1) << 7 | 0x63) >>> 0;
  }
  throw Error('未支持指令 ' + op + '。可用 lui、addi、add、sb、beq');
}

export function assemble(source) {
  if (typeof source !== 'string' || source.length > 24000) throw Error('源程序最多 24000 个字符');
  const labels = new Map();
  const lines = [];
  for (const [index, original] of source.split(/\r?\n/).entries()) {
    let text = original.split('#', 1)[0].trim();
    while (text) {
      const label = /^([a-z_.][\w.]*):\s*/i.exec(text);
      if (!label) break;
      if (labels.has(label[1])) throw Error('第 ' + (index + 1) + ' 行：重复标签 ' + label[1]);
      labels.set(label[1], lines.length * 4);
      text = text.slice(label[0].length).trim();
    }
    if (text) lines.push({text, line: index + 1});
  }
  if (!lines.length) throw Error('请输入至少一条指令');
  if (lines.length * 4 > RAM_BYTES) throw Error('程序超出 4 KiB 数据内存');
  const image = new Uint8Array(lines.length * 4);
  const view = new DataView(image.buffer);
  for (const [index, entry] of lines.entries()) {
    try {
      view.setUint32(index * 4, encode(entry.text, index * 4, labels), true);
    } catch (error) {
      throw Error('第 ' + entry.line + ' 行：' + error.message);
    }
  }
  return {image, lines};
}

export function programForChar(char) {
  if (!/^[\x20-\x7e]$/.test(char) || char.length !== 1) throw Error('请输入一个可打印的 ASCII 字符，例如 B、7 或 !');
  return 'lui  x1, 0x10000\naddi x2, x0, ' + char.charCodeAt(0) + '\nsb   x2, 0(x1)';
}

export function createMachine(program) {
  const ram = new Uint8Array(RAM_BYTES);
  ram.set(program.image);
  return {program, ram, registers:new Uint32Array(32), pc:0, steps:0, output:[], done:false};
}

const signed = (x, bits) => (x << (32 - bits)) >> (32 - bits);

export function stepMachine(machine) {
  if (machine.done) throw Error('已到程序末尾');
  if (machine.steps >= MAX_STEPS) throw Error('已达到仿真机的 ' + MAX_STEPS + ' 步上限，请复位后再试');
  const pc = machine.pc;
  const end = machine.program.image.byteLength;
  if ((pc & 3) || pc >= end) throw Error('取指地址超出程序或未对齐：' + hex(pc));
  const word = new DataView(machine.ram.buffer).getUint32(pc, true);
  const opcode = word & 0x7f;
  const rd = word >>> 7 & 31;
  const rs1 = word >>> 15 & 31;
  const rs2 = word >>> 20 & 31;
  const funct3 = word >>> 12 & 7;
  let nextPC = (pc + 4) >>> 0;
  const event = {pc, word, op:'', effect:'', serial:null};
  const registers = machine.registers;
  function writeRegister(value) {
    if (rd !== 0) registers[rd] = value >>> 0;
    event.effect = rd === 0 ? 'x0 保持 0' : 'x' + rd + ' ← ' + hex(registers[rd]);
  }
  if (opcode === 0x37) {
    event.op = 'LUI';
    writeRegister(word & 0xfffff000);
  } else if (opcode === 0x13 && funct3 === 0) {
    event.op = 'ADDI';
    writeRegister(registers[rs1] + (word >> 20));
  } else if (opcode === 0x33 && funct3 === 0 && word >>> 25 === 0) {
    event.op = 'ADD';
    writeRegister(registers[rs1] + registers[rs2]);
  } else if (opcode === 0x23 && funct3 === 0) {
    event.op = 'SB';
    const immediate = signed((word >>> 25 << 5) | (word >>> 7 & 31), 12);
    const address = (registers[rs1] + immediate) >>> 0;
    const byte = registers[rs2] & 255;
    if (address === UART_TX) {
      machine.output.push(byte);
      event.serial = byte;
      event.effect = '串口 TX ← ' + byte + ' (' + hex(address) + ')';
    } else if (address < RAM_BYTES) {
      machine.ram[address] = byte;
      event.effect = 'RAM[' + hex(address) + '] ← ' + byte;
    } else throw Error('SB 写到未映射地址 ' + hex(address));
  } else if (opcode === 0x63 && funct3 === 0) {
    event.op = 'BEQ';
    const taken = registers[rs1] === registers[rs2];
    if (taken) {
      const imm = (word >>> 31) << 12 | (word >>> 7 & 1) << 11 |
        (word >>> 25 & 63) << 5 | (word >>> 8 & 15) << 1;
      nextPC = (pc + signed(imm, 13)) >>> 0;
      if (nextPC & 3) throw Error('分支目标未按 4 字节对齐：' + hex(nextPC));
    }
    event.effect = (taken ? '相等，跳转至 ' : '不等，顺序执行至 ') + hex(nextPC);
  } else throw Error('本阶段无法解码 ' + hex(word) + '，PC = ' + hex(pc));
  machine.steps++;
  machine.pc = nextPC;
  machine.done = nextPC === end;
  event.nextPC = nextPC;
  return event;
}

export function runMachine(machine, limit = 256) {
  inRange(limit, 1, MAX_STEPS, '单次运行步数');
  const events = [];
  while (!machine.done && events.length < limit) events.push(stepMachine(machine));
  return events;
}
