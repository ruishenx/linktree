/* Bare-metal RV32I: lowercase ASCII becomes uppercase, every other byte is echoed. */
typedef unsigned int u32;
typedef unsigned char u8;
#define REG(offset) (*(volatile u32 *)(0x10001000u + (offset)))
__attribute__((noreturn, used)) void bare_main(void) {
    unsigned char input = REG(4) ? (u8)REG(8) : 'A';
    unsigned char result = (input >= 'a' && input <= 'z') ? (u8)(input - 32) : input;
    /* These two registers also serve as the documented teaching probe. */
    __asm__ volatile("mv x18, %0\n\tmv x19, %1" : : "r"(input), "r"(result) : "x18","x19");
    *(volatile u8*)0x10000000u = result;
    REG(28) = result;
    REG(32) = 1;
    __asm__ volatile("mv x18, %0\n\tmv x19, %1\n1: j 1b" : : "r"(input), "r"(result) : "x18", "x19");
    __builtin_unreachable();
}
