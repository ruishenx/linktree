// One WASM instance is one board. No guest operation accesses the host's native network.
const RAM = 256 * 1024;
const ROM = 0x20000000;
const FRAME = 1536;
const kinds = ['', 'uart', 'trap', 'mret', 'marker'];

function bytes(value, cap, name) {
  if (!(value instanceof Uint8Array) || value.length > cap)
    throw new RangeError(name + ' must be a Uint8Array of at most ' + cap + ' bytes');
  return value;
}

export class Board {
  constructor(module, image, role = 0, input = new Uint8Array()) {
    if (!(module instanceof WebAssembly.Module)) throw new TypeError('A compiled WebAssembly.Module is required');
    if (role !== 0 && role !== 1) throw new RangeError('role must be 0 or 1');
    bytes(image, RAM, 'RAM image');
    if (image.length === 0) throw new RangeError('RAM image is empty');
    this.core = new WebAssembly.Instance(module, {}).exports;
    this.core.board_reset(role);
    this.memory = new Uint8Array(this.core.memory.buffer);
    this.ramBase = this.core.board_ram();
    this.romBase = this.core.board_rom();
    this.transfer = this.core.board_transfer();
    this.romSize = 0;
    this.memory.set(image, this.ramBase);
    this.setInput(input);
  }

  setInput(input) {
    this.memory.set(bytes(input, FRAME, 'input'), this.transfer);
    this.core.board_set_input(input.length);
  }

  loadROM(rom) {
    this.memory.set(bytes(rom, 32768, 'ROM image'), this.romBase);
    this.core.board_rom_length(rom.length);
    this.romSize = rom.length;
  }

  step(slots = 1) {
    if (!Number.isInteger(slots) || slots < 0 || slots > 100000)
      throw new RangeError('step count must be between 0 and 100000');
    return this.core.board_step(slots);
  }

  receive(frame) {
    bytes(frame, FRAME, 'Ethernet frame');
    this.memory.set(frame, this.transfer);
    return Boolean(this.core.board_receive(frame.length));
  }

  takeTx() { return this.takeBytes(this.core.board_take_tx()); }
  takeReport() { return this.takeBytes(this.core.board_take_report()); }
  takeBytes(size) { return size ? this.memory.slice(this.transfer, this.transfer + size) : null; }

  takeLog() {
    const ptr = this.core.board_take_log();
    if (!ptr) return null;
    const d = new DataView(this.memory.buffer, ptr, 24);
    return {kind:kinds[d.getUint32(0,true)], value:d.getUint32(4,true), pc:d.getUint32(8,true),
      privilege:d.getUint32(12,true) === 3 ? 'M' : 'U',
      tick:d.getUint32(16,true) + d.getUint32(20,true)*0x100000000};
  }

  get pc() { return this.core.board_pc() >>> 0; }
  get privilege() { return this.core.board_mode() === 3 ? 'M' : 'U'; }
  get registers() { return Uint32Array.from({length:32}, (_, i) => this.core.board_register(i)); }
  get ticks() { return (this.core.board_ticks_low() >>> 0) + (this.core.board_ticks_high() >>> 0) * 0x100000000; }
  get lostLogs() { return this.core.board_lost_logs() >>> 0; }
  get deviceDrops() { return this.core.board_device_drops() >>> 0; }
  readCsr(address) { return this.core.board_csr(address) >>> 0; }
  readMemory(address, length) {
    if (!Number.isSafeInteger(address) || !Number.isSafeInteger(length) || length < 0 || address < 0)
      throw new RangeError('Invalid memory span');
    let start;
    if (address <= RAM && length <= RAM-address) start = this.ramBase + address;
    else if (address >= ROM && address- ROM <= this.romSize && length <= this.romSize-(address-ROM))
      start = this.romBase + address-ROM;
    else throw new RangeError('Inspection is limited to RAM and loaded ROM');
    return this.memory.slice(start,start+length);
  }
  word(address = this.pc) {
    if (address % 4) throw new RangeError('Instruction address must be 4-byte aligned');
    const data=this.readMemory(address,4);
    return new DataView(data.buffer,data.byteOffset,4).getUint32(0,true);
  }
}
