.section .text.boot,"ax",@progbits
.globl _start
_start:
    csrw mie, zero
    la sp, __kernel_stack
    la t0, __bss_start
    la t1, __bss_end
1:  beq t0, t1, 2f
    sw zero, 0(t0)
    addi t0, t0, 4
    j 1b
2:  call kernel_main
3:  j 3b

.p2align 2
.globl trap_entry
trap_entry:
    # mscratch holds the current task's context. Keep its user stack untouched.
    csrrw t0, mscratch, t0
    sw ra,   4(t0)
    sw sp,   8(t0)
    sw gp,  12(t0)
    sw tp,  16(t0)
    sw t1,  24(t0)
    csrr t1, mscratch
    sw t1,  20(t0)
    sw t2,  28(t0)
    sw s0,  32(t0)
    sw s1,  36(t0)
    sw a0,  40(t0)
    sw a1,  44(t0)
    sw a2,  48(t0)
    sw a3,  52(t0)
    sw a4,  56(t0)
    sw a5,  60(t0)
    sw a6,  64(t0)
    sw a7,  68(t0)
    sw s2,  72(t0)
    sw s3,  76(t0)
    sw s4,  80(t0)
    sw s5,  84(t0)
    sw s6,  88(t0)
    sw s7,  92(t0)
    sw s8,  96(t0)
    sw s9, 100(t0)
    sw s10,104(t0)
    sw s11,108(t0)
    sw t3, 112(t0)
    sw t4, 116(t0)
    sw t5, 120(t0)
    sw t6, 124(t0)
    csrr t1, mepc
    sw t1, 128(t0)
    la sp, __kernel_stack
    mv a0, t0
    call trap_dispatch
.globl enter_user
enter_user:
    mv t0, a0
    csrw mscratch, t0
    lw t1, 128(t0)
    csrw mepc, t1
    lw ra,   4(t0)
    lw sp,   8(t0)
    lw gp,  12(t0)
    lw tp,  16(t0)
    lw t1,  24(t0)
    lw t2,  28(t0)
    lw s0,  32(t0)
    lw s1,  36(t0)
    lw a0,  40(t0)
    lw a1,  44(t0)
    lw a2,  48(t0)
    lw a3,  52(t0)
    lw a4,  56(t0)
    lw a5,  60(t0)
    lw a6,  64(t0)
    lw a7,  68(t0)
    lw s2,  72(t0)
    lw s3,  76(t0)
    lw s4,  80(t0)
    lw s5,  84(t0)
    lw s6,  88(t0)
    lw s7,  92(t0)
    lw s8,  96(t0)
    lw s9, 100(t0)
    lw s10,104(t0)
    lw s11,108(t0)
    lw t3, 112(t0)
    lw t4, 116(t0)
    lw t5, 120(t0)
    lw t6, 124(t0)
    lw t0,  20(t0)
    mret
