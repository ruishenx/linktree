#include "board.h"

typedef struct { u32 reg[32]; u32 pc; } Context;
_Static_assert(sizeof(Context) == 132, "trap entry layout mismatch");
extern void trap_entry(void), enter_user(Context *) __attribute__((noreturn));
extern void message_task(void), heartbeat_task(void), fault_task(void);

static Context contexts[3];
static u32 current, active[3], timer_seen, fault_seen, heart_seen, survivor_seen;
static u32 role;
#define CSR_WRITE(name, value) asm volatile("csrw " #name ", %0" :: "r"((u32)(value)) : "memory")
#define CSR_READ(name, var) asm volatile("csrr %0, " #name : "=r"(var))
static void say(const char *s) {
    for (; *s; ++s) {
#ifdef QEMU_VIRT
        while (!(*(volatile u8 *)(UART_TX + 5) & 0x20u)) { }
#endif
        *(volatile u8 *)UART_TX = (u8)*s;
    }
}
static void hex8(u32 n) {
    const char *digits = "0123456789abcdef";
    char buf[9]; buf[8]=0;
    for (unsigned i=8; i; --i) { buf[i-1]=digits[n & 15u]; n >>= 4; }
    say(buf);
}

static void next_timer(void) {
    u32 hi, lo;
    do { hi=mmio_read(0x0200bffcu); lo=mmio_read(0x0200bff8u); }
    while (mmio_read(0x0200bffcu) != hi);
#ifdef QEMU_VIRT
    const u32 interval = 30000; // virt clock is 10 MHz.
#else
    const u32 interval = 2000; // teaching board advances by one tick per instruction.
#endif
    u32 deadline = lo + interval;
    if (deadline < lo) ++hi;
    // RV32: avoid a transient comparison against an earlier partially written value.
    mmio_write(0x02004000u, 0xffffffffu);
    mmio_write(0x02004004u, hi);
    mmio_write(0x02004000u, deadline);
}

static void set_protection(u32 task) {
    // TOR regions in priority order: deny kernel, RX shared user code, deny gap,
    // RW private task stack/data; unmatched U-mode accesses fault.
    CSR_WRITE(pmpcfg0, 0);
    CSR_WRITE(pmpaddr0, USER_START >> 2);
    CSR_WRITE(pmpaddr1, USER_TEXT_END >> 2);
    CSR_WRITE(pmpaddr2, PRIVATE_BASE(task) >> 2);
    CSR_WRITE(pmpaddr3, PRIVATE_END(task) >> 2);
    CSR_WRITE(pmpcfg0, 0x0b080d08u);
}

static Context *schedule(void) {
    do { current = current == 2 ? 0 : current + 1; } while (!active[current]);
    set_protection(current);
    mark(MARK_SCHEDULE, current);
    return &contexts[current];
}
static int valid_buffer(u32 address, u32 length) {
    u32 low=PRIVATE_BASE(current), end=PRIVATE_END(current);
    return length > 0 && length <= MAX_PAYLOAD && address >= low && address < end && length <= end-address;
}
static void syscall_mark(u32 id) { mark(MARK_SYSCALL, (current << 8) | id); }

Context *trap_dispatch(Context *c) {
    u32 cause;
    CSR_READ(mcause, cause);
    if (cause == 0x80000007u) {
        if (!timer_seen) { timer_seen=1; say("M3 TIMER\n"); }
        mark(MARK_TIMER, current);
        next_timer();
        net_poll();
        return schedule();
    }
    if (cause != 8) {
        mark(MARK_FAULT, (current << 16) | (cause & 0xffffu));
        say("M3 FAULT t");
        char n[2] = {(char)('0'+current), 0}; say(n); say(" cause="); hex8(cause); say("\n");
        active[current] = 0; fault_seen=1;
        return schedule();
    }
    // ECALL from U mode is four bytes on the supported instruction profile.
    c->pc += 4;
    const u32 id=c->reg[17], ptr=c->reg[10], size=c->reg[11];
    u8 *buffer=(u8 *)ptr;
    int result=0;
    switch (id) {
    case S_ROLE: syscall_mark(id); result=(int)role; break;
    case S_INPUT: {
        if (!valid_buffer(ptr,size)) { result=-1; break; }
        u32 count=dev_read(INPUT_LEN);
        if (!count) break;
        syscall_mark(id);
        for (u32 i=0; i<count; ++i) {
            u8 b=(u8)dev_read(INPUT_POP);
            if (i<size) buffer[i]=b;
        }
        result=count<=size ? (int)count : -1;
        break;
    }
    case S_SEND:
        syscall_mark(id);
        result=valid_buffer(ptr,size) ? net_send(buffer,size) : -1;
        break;
    case S_RECV:
        if (!valid_buffer(ptr,size)) { result=-1; break; }
        net_poll();
        result=(int)net_receive(buffer,size);
        if (result) syscall_mark(id);
        break;
    case S_REPORT:
        if (!valid_buffer(ptr,size)) { result=-1; break; }
        syscall_mark(id);
        for (u32 i=0; i<size; ++i) dev_write(APP_BYTE,buffer[i]);
        dev_write(APP_COMMIT,1); result=(int)size;
        break;
    case S_YIELD: c->reg[10]=0; return schedule();
    case S_PULSE:
        if (!heart_seen) { heart_seen=1; mark(MARK_HEARTBEAT,current); say("M3 HEARTBEAT\n"); }
        if (fault_seen && timer_seen && !survivor_seen) {
            survivor_seen=1; mark(MARK_HEARTBEAT,current); say("M3 SURVIVOR\n");
        }
        break;
    case S_EXIT: active[current]=0; return schedule();
    default: result=-1; break;
    }
    c->reg[10]=(u32)result;
    return c;
}

void kernel_main(void) {
    role=dev_read(ROLE);
    say("M3 BOOT\n"); mark(MARK_BOOT, role);
    net_init(role);
    void (*const entry[3])(void)={message_task, heartbeat_task, fault_task};
    for (unsigned i=0;i<3;++i) {
        active[i]=1;
        contexts[i].pc=(u32)entry[i];
        contexts[i].reg[2]=PRIVATE_END(i)-16;
    }
    current=0;
    set_protection(current);
    CSR_WRITE(mtvec, (u32)trap_entry);
    next_timer();
    CSR_WRITE(mie, 1u<<7);
    CSR_WRITE(mstatus, 1u<<7); // MPP=U, MPIE=1. MRET restores MIE.
    mark(MARK_SCHEDULE, current);
    enter_user(&contexts[current]);
}

// Freestanding support for lowering constant arrays and byte copies.
void *memcpy(void *to, const void *from, unsigned n) {
    u8 *d=to; const u8 *s=from; while(n--) *d++=*s++; return to;
}
void *memset(void *to, int value, unsigned n) {
    u8 *d=to; while(n--) *d++=(u8)value; return to;
}
