import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assemble, createMachine, MAX_STEPS, programForChar, runMachine, stepMachine, UART_TX} from '../site-assets/machine-core.mjs';

const make = source => createMachine(assemble(source));
const words = program => {
  const view = new DataView(program.image.buffer);
  return program.lines.map((_, i) => view.getUint32(i * 4, true));
};

test('A: three known little-endian words, real UART write and unchanged source image', () => {
  const program = assemble(programForChar('A'));
  assert.deepEqual(words(program), [0x100000b7, 0x04100113, 0x00208023]);
  assert.deepEqual([...program.image.subarray(0, 4)], [0xb7, 0x00, 0x00, 0x10]);
  const machine = createMachine(program);
  const trace = runMachine(machine);
  assert.deepEqual(trace.map(e => e.pc), [0,4,8]);
  assert.equal(trace[2].serial, 65);
  assert.equal(machine.registers[1], UART_TX);
  assert.equal(machine.pc, 12);
  assert.ok(machine.done);
  assert.throws(() => stepMachine(machine), /程序末尾/);
  assert.deepEqual(machine.output, [65]);
});

test('all printable ASCII inputs, including spaces and punctuation', () => {
  for (let code = 32; code <= 126; code++) {
    const machine = make(programForChar(String.fromCharCode(code)));
    runMachine(machine);
    assert.deepEqual(machine.output, [code]);
  }
  for (const value of ['', 'AB', '\n', '中']) assert.throws(() => programForChar(value));
});

test('ADDI sign extension, unsigned wrap, ADD, x0', () => {
  const machine = make('addi x0,x0,44\naddi x1,x0,-1\naddi x2,x0,2\nadd x3,x1,x2\naddi x4,x1,1');
  runMachine(machine);
  assert.deepEqual([...machine.registers.slice(0,5)], [0,0xffffffff,2,1,0]);
});

test('SB decodes signed S offset and writes only the low byte', () => {
  const machine = make('addi x1,x0,200\naddi x2,x0,-1\nsb x2,-32(x1)');
  runMachine(machine);
  assert.equal(machine.ram[168], 255);
  assert.equal(machine.ram[167], 0);
  assert.equal(machine.ram[169], 0);
});

test('relative backward / forward branches, taken and untaken', () => {
  const machine = make('addi x1,x0,4\nloop: addi x1,x1,-1\nbeq x1,x0,end\nbeq x0,x0,loop\nend: addi x3,x0,98');
  runMachine(machine);
  assert.equal(machine.steps, 13);
  assert.equal(machine.registers[3], 98);
  assert.equal(machine.registers[1], 0);
  assert.equal(words(assemble('top: add x0,x0,x0\nbeq x0,x0,top'))[1], 0xfe000ee3);
});

test('fetch observes bytes in RAM, fresh machine restores program', () => {
  const program = assemble('addi x1,x0,1');
  const first = createMachine(program);
  first.ram[2] = 0x20;
  stepMachine(first);
  assert.equal(first.registers[1], 2);
  const second = createMachine(program);
  stepMachine(second);
  assert.equal(second.registers[1], 1);
});

test('faults for illegal instr, misaligned branch, invalid fetch and unmapped store', () => {
  const invalid = make('add x0,x0,x0');
  invalid.ram.fill(0,0,4);
  assert.throws(() => stepMachine(invalid), /无法解码/);
  assert.throws(() => stepMachine(make('beq x0,x0,2')), /对齐/);
  assert.throws(() => runMachine(make('beq x0,x0,8')), /取指地址/);
  assert.throws(() => runMachine(make('lui x1,0x20000\nsb x1,0(x1)')), /未映射/);
});

test('assembly checks source locations, ranges, labels and syntax', () => {
  assert.deepEqual(words(assemble('# comment\nlabel: lui x3, 0xfffff # ok')), [0xfffff1b7]);
  for (const source of ['abc x1,x0', 'add x32,x1,x0', 'addi x1,x1,2048', 'beq x1,x0,1',
    'beq x0,x0,missing', 'lui x2,-1','sb x2,bad','addi x1,x2,4.1']) {
    assert.throws(() => assemble(source), /第 1 行/);
  }
  assert.throws(() => assemble('foo: add x0,x0,x0\nfoo: add x0,x0,x0'), /第 2 行/);
  assert.throws(() => assemble(''));
});

test('manual stepping and run slice are bounded with a repeatable paused state', () => {
  const machine = make('loop: beq x0,x0,loop');
  assert.equal(runMachine(machine, 4).length, 4);
  assert.equal(machine.pc, 0);
  assert.equal(machine.steps, 4);
  runMachine(machine, MAX_STEPS - 4);
  assert.throws(() => stepMachine(machine), /上限/);
});
