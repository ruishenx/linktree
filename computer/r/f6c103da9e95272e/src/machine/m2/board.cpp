// Freestanding single-hart teaching board. One linked instance owns one complete machine.
using u8 = unsigned char;
using u16 = unsigned short;
using u32 = unsigned int;
using i32 = int;
using u64 = unsigned long long;
static_assert(sizeof(u32) == 4 && sizeof(u64) == 8);
#if defined(__wasm__)
extern "C" void *memset(void *dest, int c, __SIZE_TYPE__ n) {
    auto *d = static_cast<volatile u8 *>(dest);
    for (__SIZE_TYPE__ i = 0; i < n; ++i) d[i] = static_cast<u8>(c);
    return dest;
}
extern "C" void *memcpy(void *dest, const void *src, __SIZE_TYPE__ n) {
    auto *d = static_cast<volatile u8 *>(dest);
    auto *s = static_cast<const u8 *>(src);
    for (__SIZE_TYPE__ i = 0; i < n; ++i) d[i] = s[i];
    return dest;
}
#endif

namespace {
constexpr u32 RAM_SIZE = 256 * 1024, ROM_BASE = 0x20000000, ROM_SIZE = 32 * 1024;
constexpr u32 UART = 0x10000000, IO = 0x10001000, CMP = 0x02004000, TIME = 0x0200bff8;
constexpr u32 MIE = 1u << 3, MPIE = 1u << 7, MPP = 3u << 11, MPRV = 1u << 17;
constexpr u32 MAX_FRAME = 1536, DEPTH = 8, LOG_DEPTH = 1024;
enum Access : u32 { READ = 1, WRITE = 2, EXEC = 4 };

struct Frame {
    u32 length;
    u8 data[MAX_FRAME];
};
struct Queue {
    Frame entries[DEPTH];
    u32 index, count, offset;
    bool push(const u8 *bytes, u32 size) {
        if (count == DEPTH || size == 0 || size > MAX_FRAME) return false;
        Frame &f = entries[(index + count) % DEPTH];
        f.length = size;
        for (u32 i = 0; i < size; i++) f.data[i] = bytes[i];
        count++;
        return true;
    }
    u32 left() const { return count ? entries[index].length - offset : 0; }
    void pop() { index = (index + 1) % DEPTH; count--; offset = 0; }
    u32 takeByte() {
        if (!count) return 0;
        const u32 value = entries[index].data[offset++];
        if (offset == entries[index].length) pop();
        return value;
    }
};
struct Log { u32 kind, value, pc, mode, tickLo, tickHi; };
struct Core {
    u8 ram[RAM_SIZE], rom[ROM_SIZE];
    u32 romLength;
    u32 x[32], pc, mode, mstatus, mie, mtvec, mscratch, mepc, cause, tval, counteren, inhibit;
    u32 pmpaddr[8];
    u8 pmpcfg[8];
    u64 ticks, cycles, retired, compare;
    u32 role, inputOffset, inputLength;
    u8 input[MAX_FRAME], transfer[MAX_FRAME];
    Frame txBuild, reportBuild;
    Queue tx, rx, reports;
    Log logs[LOG_DEPTH], lastLog;
    u32 logFirst, logCount, lostLogs, deviceDrops;
} c;

u32 signExtend(u32 value, u32 bits) {
    const u32 sign = 1u << (bits - 1);
    return (value ^ sign) - sign;
}
void record(u32 kind, u32 value) {
    if (c.logCount == LOG_DEPTH) {
        c.logFirst = (c.logFirst + 1) % LOG_DEPTH;
        c.logCount--;
        c.lostLogs++;
    }
    c.logs[(c.logFirst + c.logCount) % LOG_DEPTH] =
        {kind, value, c.pc, c.mode, u32(c.ticks), u32(c.ticks >> 32)};
    c.logCount++;
}
bool permitted(u32 address, u32 bytes, Access access) {
    u32 mode = c.mode;
    if (mode == 3 && access != EXEC && (c.mstatus & MPRV)) mode = (c.mstatus & MPP) >> 11;
    u64 lo = 0, start = address, end = start + bytes;
    for (u32 i = 0; i < 8; i++) {
        const u8 cfg = c.pmpcfg[i];
        const u64 hi = u64(c.pmpaddr[i]) << 2;
        if ((cfg & 0x18) == 8 && lo < hi && start < hi && end > lo) {
            if (start < lo || end > hi) return false;
            return (mode == 3 && !(cfg & 0x80)) || (cfg & access);
        }
        lo = hi;
    }
    return mode == 3;
}
void trap(u32 cause, u32 value) {
    record(2, cause);
    const u32 old = c.mstatus;
    c.mstatus = (old & ~(MPP | MIE | MPIE)) | (c.mode << 11) | ((old & MIE) ? MPIE : 0);
    c.mepc = c.pc; c.cause = cause; c.tval = value; c.mode = 3;
    const u32 base = c.mtvec & ~3u;
    c.pc = ((cause >> 31) && (c.mtvec & 3) == 1) ? base + ((cause & 0x7fffffffu) << 2) : base;
}
u32 pending() { return c.ticks >= c.compare ? 128 : 0; }
void setHalf(u64 &reg, bool hi, u32 value) {
    if (hi) reg = (reg & 0xffffffffull) | (u64(value) << 32);
    else reg = (reg & 0xffffffff00000000ull) | value;
}
u32 half(u64 value, bool hi) { return hi ? u32(value >> 32) : u32(value); }

bool readBus(u32 address, u32 size, Access access, u32 &value) {
    if (!permitted(address, size, access)) return false;
    const u8 *base = nullptr;
    if (address <= RAM_SIZE - size) base = c.ram + address;
    else if (address >= ROM_BASE && u64(address - ROM_BASE) + size <= c.romLength)
        base = c.rom + (address - ROM_BASE);
    if (base) {
        value = 0;
        for (u32 i = 0; i < size; ++i) value |= u32(base[i]) << (8 * i);
        return true;
    }
    if (access == EXEC || size != 4) return false;
    if (address == TIME || address == TIME + 4) value = half(c.ticks, address == TIME + 4);
    else if (address == CMP || address == CMP + 4) value = half(c.compare, address == CMP + 4);
    else if (address == IO) value = c.role;
    else if (address == IO + 4) value = c.inputLength - c.inputOffset;
    else if (address == IO + 8) value = c.inputOffset < c.inputLength ? c.input[c.inputOffset++] : 0;
    else if (address == IO + 20) value = c.rx.left();
    else if (address == IO + 24) value = c.rx.takeByte();
    else return false;
    return true;
}
void append(Frame &build, u32 value) {
    if (build.length < MAX_FRAME) build.data[build.length++] = u8(value);
    else build.length = MAX_FRAME + 1; // Discard oversized frame as a unit on commit.
}
void commit(Queue &q, Frame &build) {
    if (!q.push(build.data, build.length)) c.deviceDrops++;
    build.length = 0;
}
bool writeBus(u32 address, u32 size, u32 value) {
    if (!permitted(address, size, WRITE)) return false;
    if (address <= RAM_SIZE - size) {
        for (u32 i = 0; i < size; i++) c.ram[address + i] = u8(value >> (8 * i));
        return true;
    }
    if (address == UART && size == 1) { record(1, value & 255); return true; }
    if (size != 4) return false;
    if (address == TIME || address == TIME + 4) setHalf(c.ticks, address == TIME + 4, value);
    else if (address == CMP || address == CMP + 4) setHalf(c.compare, address == CMP + 4, value);
    else if (address == IO + 12) append(c.txBuild, value);
    else if (address == IO + 16 && value == 1) commit(c.tx, c.txBuild);
    else if (address == IO + 28) append(c.reportBuild, value);
    else if (address == IO + 32 && value == 1) commit(c.reports, c.reportBuild);
    else if (address == IO + 36) record(4, value);
    else return false;
    return true;
}

bool readCSR(u32 a, u32 &value) {
    switch (a) {
    case 0x300: value = c.mstatus; break;
    case 0x301: value = 0x40100100; break; // MXL=RV32, U + I
    case 0x304: value = c.mie; break;
    case 0x305: value = c.mtvec; break;
    case 0x306: value = c.counteren; break;
    case 0x310: case 0xf11: case 0xf12: case 0xf13: case 0xf14: case 0xf15: value = 0; break;
    case 0x320: value = c.inhibit; break;
    case 0x340: value = c.mscratch; break;
    case 0x341: value = c.mepc; break;
    case 0x342: value = c.cause; break;
    case 0x343: value = c.tval; break;
    case 0x344: value = pending(); break;
    case 0x3a0: case 0x3a1: {
        u32 i = (a - 0x3a0) * 4;
        value = u32(c.pmpcfg[i]) | u32(c.pmpcfg[i+1]) << 8 |
                u32(c.pmpcfg[i+2]) << 16 | u32(c.pmpcfg[i+3]) << 24;
        break;
    }
    case 0xb00: case 0xb80: case 0xc00: case 0xc80: value = half(c.cycles, a & 128); break;
    case 0xc01: case 0xc81: value = half(c.ticks, a & 128); break;
    case 0xb02: case 0xb82: case 0xc02: case 0xc82: value = half(c.retired, a & 128); break;
    default:
        if (a >= 0x3b0 && a < 0x3b8) value = c.pmpaddr[a - 0x3b0];
        else return false;
    }
    return true;
}
void writeCSR(u32 a, u32 value) {
    switch (a) {
    case 0x300:
        c.mstatus = value & (MIE | MPIE | MPRV);
        if ((value & MPP) == MPP) c.mstatus |= MPP;
        break;
    case 0x304: c.mie = value & 128; break;
    case 0x305: c.mtvec = (value & ~3u) | ((value & 3u) == 1); break;
    case 0x306: c.counteren = value & 7; break;
    case 0x320: c.inhibit = value & 5; break;
    case 0x340: c.mscratch = value; break;
    case 0x341: c.mepc = value & ~3u; break;
    case 0x342: c.cause = value; break;
    case 0x343: c.tval = value; break;
    case 0x3a0: case 0x3a1:
        for (u32 k = 0; k < 4; k++) {
            u8 &cfg = c.pmpcfg[(a-0x3a0)*4+k];
            if (cfg & 128) continue;
            u8 bits = u8(value >> (8*k));
            if (!(bits & 1)) bits &= ~2u;
            cfg = (bits & 0x87) | ((bits & 0x18) == 8 ? 8 : 0);
        }
        break;
    case 0xb00: case 0xb80: setHalf(c.cycles, a & 128, value); break;
    case 0xb02: case 0xb82: setHalf(c.retired, a & 128, value); break;
    default:
        if (a >= 0x3b0 && a < 0x3b8) {
            u32 i = a-0x3b0;
            bool frozen = (c.pmpcfg[i] & 128) || (i < 7 && (c.pmpcfg[i+1] & 0x98) == 0x88);
            if (!frozen) c.pmpaddr[i] = value;
        }
    }
}

void tick() {
    c.ticks++;
    if (!(c.inhibit & 1)) c.cycles++;
    if ((c.mode != 3 || (c.mstatus & MIE)) && (c.mie & pending())) {
        trap(0x80000007, 0); return;
    }
    u32 w;
    if (c.pc & 3) { trap(0, c.pc); return; }
    if (!readBus(c.pc, 4, EXEC, w)) { trap(1,c.pc); return; }
    const u32 op = w & 127, f = (w >> 12) & 7, f7 = w >> 25;
    const u32 rd = (w >> 7) & 31, rs1 = (w >> 15) & 31, rs2 = (w >> 20) & 31;
    const u32 a = c.x[rs1], b = c.x[rs2], imm = signExtend(w >> 20,12);
    u32 next = c.pc + 4, out = 0;
    bool write = true, handled = true, setRetired = false;
    switch (op) {
    case 0x37: out = w & 0xfffff000; break;
    case 0x17: out = c.pc + (w & 0xfffff000); break;
    case 0x6f: {
        const u32 j = ((w >> 31) << 20) | (w & 0xff000) | ((w >> 20 & 1) << 11) | (w >> 21 & 0x3ff) << 1;
        out = next; next = c.pc + signExtend(j,21); break;
    }
    case 0x67:
        if (f) { handled = false; break; }
        out = next; next = (a + imm) & ~1u; break;
    case 0x63: {
        write = false; bool taken = false;
        switch (f) {
        case 0: taken = a == b; break;
        case 1: taken = a != b; break;
        case 4: taken = i32(a) < i32(b); break;
        case 5: taken = i32(a) >= i32(b); break;
        case 6: taken = a < b; break;
        case 7: taken = a >= b; break;
        default: handled = false;
        }
        if (taken) {
            u32 v = ((w >> 31) << 12) | ((w >> 7 & 1) << 11) | ((w >> 25 & 63) << 5) | ((w >> 8 & 15) << 1);
            next = c.pc + signExtend(v,13);
        }
        break;
    }
    case 0x03: case 0x23: {
        const bool load = op == 0x03;
        if (load ? (f == 3 || f > 5) : f > 2) { handled = false; break; }
        u32 size = 1u << (f & 3);
        const u32 address = a + (load ? imm : signExtend(((w >> 25) << 5) | rd, 12));
        if (address & (size-1)) { trap(load ? 4 : 6,address); return; }
        if (load) {
            if (!readBus(address,size,READ,out)) { trap(5,address); return; }
            if (f < 2) out = signExtend(out,size * 8);
        } else {
            write = false;
            if (!writeBus(address,size,b)) { trap(7,address); return; }
        }
        break;
    }
    case 0x13: case 0x33: {
        bool immediate = op == 0x13;
        const u32 v = immediate ? imm : b;
        const u32 amount = v & 31;
        if ((!immediate || f == 1 || f == 5) && f7 != 0 &&
            !(f7 == 0x20 && (f == 5 || (!immediate && f == 0)))) {
            handled = false; break;
        }
        switch (f) {
        case 0: out = !immediate && f7 == 0x20 ? a-b : a+v; break;
        case 1: out = a << amount; break;
        case 2: out = i32(a) < i32(v); break;
        case 3: out = a < v; break;
        case 4: out = a ^ v; break;
        case 5: out = f7 == 0x20 ? u32(i32(a) >> amount) : a >> amount; break;
        case 6: out = a | v; break;
        case 7: out = a & v; break;
        }
        break;
    }
    case 0x0f: write = false; handled = f == 0 || f == 1; break;
    case 0x73: {
        if (f == 0) {
            write = false;
            if (w == 0x00000073) { trap(c.mode == 3 ? 11 : 8,0); return; }
            if (w == 0x00100073) { trap(3,c.pc); return; }
            if (w == 0x30200073 && c.mode == 3) {
                record(3,c.mepc);
                c.mode = (c.mstatus & MPP) >> 11;
                const u32 older = c.mstatus;
                c.mstatus = (older & ~(MPP | MIE | MPIE)) | MPIE | ((older & MPIE) ? MIE : 0);
                if (c.mode != 3) c.mstatus &= ~MPRV;
                next = c.mepc;
            } else if (!(w == 0x10500073 && c.mode == 3)) handled = false;
        } else {
            const u32 csr = w >> 20, action = f & 3, source = (f & 4) ? rs1 : a;
            const bool change = action == 1 || rs1 != 0;
            if (!action || c.mode < ((csr >> 8) & 3) || (change && (csr >> 10) == 3) ||
                (c.mode == 0 && (csr & 0xf00) == 0xc00 && !(c.counteren & (1u << (csr & 31)))) ||
                !readCSR(csr,out)) { handled = false; break; }
            if (change) {
                setRetired = csr == 0xb02 || csr == 0xb82;
                writeCSR(csr, action == 1 ? source : action == 2 ? out | source : out & ~source);
            }
        }
        break;
    }
    default: handled = false;
    }
    if (!handled) { trap(2,w); return; }
    if (next & 3) { trap(0,next); return; }
    if (write && rd != 0) c.x[rd] = out;
    c.pc = next;
    if (!setRetired && !(c.inhibit & 4)) c.retired++;
}

u32 copyOut(Queue &q) {
    const u32 count = q.left();
    if (!count) return 0;
    const Frame &f = q.entries[q.index];
    for (u32 i = 0; i < count; i++) c.transfer[i] = f.data[q.offset+i];
    q.pop();
    return count;
}
} // namespace

#if defined(__wasm__)
#define API(name) __attribute__((export_name(#name)))
#else
#define API(name)
#endif
extern "C" {
API(board_reset) void board_reset(u32 role) {
    auto *all = reinterpret_cast<u8 *>(&c);
    for (__SIZE_TYPE__ i=0; i<sizeof(c); i++) all[i]=0;
    c.mode=3; c.role=role; c.compare=~u64(0);
}
API(board_ram) u8 *board_ram() { return c.ram; }
API(board_rom) u8 *board_rom() { return c.rom; }
API(board_transfer) u8 *board_transfer() { return c.transfer; }
API(board_rom_length) void board_rom_length(u32 n) { c.romLength = n <= ROM_SIZE ? n : 0; }
API(board_set_input) u32 board_set_input(u32 n) {
    if (n > MAX_FRAME) return 0;
    for (u32 i=0;i<n;i++) c.input[i]=c.transfer[i];
    c.inputLength=n; c.inputOffset=0; return 1;
}
API(board_step) u32 board_step(u32 n) { if (n > 100000) n=100000; for (u32 i=0;i<n;i++) tick(); return n; }
API(board_receive) u32 board_receive(u32 n) { bool ok=c.rx.push(c.transfer,n); if (!ok) c.deviceDrops++; return ok; }
API(board_take_tx) u32 board_take_tx() { return copyOut(c.tx); }
API(board_take_report) u32 board_take_report() { return copyOut(c.reports); }
API(board_take_log) const void *board_take_log() {
    if (!c.logCount) return nullptr;
    c.lastLog=c.logs[c.logFirst]; c.logFirst=(c.logFirst+1)%LOG_DEPTH; c.logCount--; return &c.lastLog;
}
API(board_pc) u32 board_pc() { return c.pc; }
API(board_mode) u32 board_mode() { return c.mode; }
API(board_register) u32 board_register(u32 n) { return n<32 ? c.x[n] : 0; }
API(board_csr) u32 board_csr(u32 a) { u32 v=0; readCSR(a,v); return v; }
API(board_ticks_low) u32 board_ticks_low() { return u32(c.ticks); }
API(board_ticks_high) u32 board_ticks_high() { return u32(c.ticks>>32); }
API(board_lost_logs) u32 board_lost_logs() { return c.lostLogs; }
API(board_device_drops) u32 board_device_drops() { return c.deviceDrops; }
}
