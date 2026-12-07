#ifndef TEACHING_BOARD_H
#define TEACHING_BOARD_H
typedef unsigned int u32;
typedef unsigned char u8;
_Static_assert(sizeof(void *) == 4 && sizeof(u32) == 4, "ILP32 guest required");

#ifdef QEMU_VIRT
#define RAM_BASE 0x80000000u
#else
#define RAM_BASE 0u
#endif
#define UART_TX 0x10000000u
#define NIC_BASE 0x10001000u
#define USER_START (RAM_BASE + 0x20000u)
#define USER_TEXT_END (RAM_BASE + 0x21000u)
#define PRIVATE_BASE(t) (RAM_BASE + 0x22000u + (t) * 0x4000u)
#define PRIVATE_END(t) (PRIVATE_BASE(t) + 0x4000u)
#define MAX_PAYLOAD 256u

static inline u32 mmio_read(u32 addr) { return *(volatile u32 *)addr; }
static inline void mmio_write(u32 addr, u32 value) { *(volatile u32 *)addr = value; }
enum { ROLE=0, INPUT_LEN=4, INPUT_POP=8, TX_BYTE=12, TX_SEND=16, RX_LEN=20,
       RX_POP=24, APP_BYTE=28, APP_COMMIT=32, TRACE=36 };
static inline u32 dev_read(unsigned offset) {
#ifdef QEMU_VIRT
    (void)offset; return 0;
#else
    return mmio_read(NIC_BASE + offset);
#endif
}
static inline void dev_write(unsigned offset, u32 value) {
#ifndef QEMU_VIRT
    mmio_write(NIC_BASE + offset, value);
#else
    (void)offset; (void)value;
#endif
}
enum { MARK_BOOT=1, MARK_SCHEDULE, MARK_SYSCALL, MARK_FAULT, MARK_TIMER,
       MARK_ARP, MARK_SENT, MARK_RECEIVED, MARK_HEARTBEAT, MARK_FRAME };
static inline void mark(unsigned event, u32 argument) {
    dev_write(TRACE, (event << 24) | (argument & 0x00ffffffu));
}
enum { S_ROLE=1, S_INPUT, S_SEND, S_RECV, S_REPORT, S_YIELD, S_PULSE, S_EXIT };

void net_init(unsigned role);
int net_send(const u8 *message, unsigned length);
unsigned net_receive(u8 *message, unsigned capacity);
void net_poll(void);
#endif
