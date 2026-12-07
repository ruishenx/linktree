#include "board.h"
#define USER __attribute__((section(".user.text"), noreturn))
static __attribute__((always_inline)) inline int request(u32 id, u32 argument, u32 size) {
    register u32 a0 asm("a0") = argument;
    register u32 a1 asm("a1") = size;
    register u32 a7 asm("a7") = id;
    asm volatile("ecall" : "+r"(a0) : "r"(a1), "r"(a7) : "memory");
    return (int)a0;
}

USER void message_task(void) {
    u8 data[MAX_PAYLOAD];
    int role = request(S_ROLE, 0, 0);
    for (;;) {
        if (role == 0) {
            int n = request(S_INPUT, (u32)data, sizeof(data));
            if (n > 0) request(S_SEND, (u32)data, (u32)n);
        }
        int n = request(S_RECV, (u32)data, sizeof(data));
        if (n > 0) {
            request(S_REPORT, (u32)data, (u32)n);
            if (role == 1) request(S_SEND, (u32)data, (u32)n);
        }
        request(S_YIELD, 0, 0);
    }
}

USER void heartbeat_task(void) {
    for (;;) {
        request(S_PULSE, 0, 0);
        // Remain runnable long enough for the timer to preempt this task.
        for (volatile unsigned i = 0; i < 96; ++i) { }
        request(S_YIELD, 0, 0);
    }
}

USER void fault_task(void) {
    // A legitimate isolation test: the user task reads the kernel's protected region.
    // The faulting task is retired. The kernel continues scheduling the other two.
    u32 discarded;
    asm volatile("lw %0, 0(%1)" : "=r"(discarded) : "r"(RAM_BASE) : "memory");
    request(S_EXIT, 0, 0);
    for (;;) { }
}
