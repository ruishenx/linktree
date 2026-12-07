# Position independent RV32I program: QEMU virt and the teaching board run identical bytes.
.option norvc
.option norelax
.globl _start
_start:
    lla s0, scratch
    li t0, 0x1234ab80
    sw t0, 0(s0)
    lb a0, 0(s0)
    jal ra, print_word
    lbu a0, 0(s0)
    jal ra, print_word
    lhu a0, 2(s0)
    jal ra, print_word
    lb t0, 0(s0)
    srai a0, t0, 3
    jal ra, print_word
    li t0, 5
    li a0, 0
sum_loop:
    add a0, a0, t0
    addi t0, t0, -1
    bne t0, zero, sum_loop
    jal ra, print_word
    li t0, -1
    addi a0, t0, 1
    jal ra, print_word
    li t0, 0x10000000
    li t1, 10
    sb t1, 0(t0)
halt:
    j halt

# Print a word as eight lowercase hexadecimal digits followed by a space.
print_word:
    li t2, 8
    li t3, 0x10000000
hex_loop:
    srli t0, a0, 28
    slli a0, a0, 4
    li t1, 10
    bltu t0, t1, digit
    addi t0, t0, 39
digit:
    addi t0, t0, 48
    sb t0, 0(t3)
    addi t2, t2, -1
    bne t2, zero, hex_loop
    li t0, 32
    sb t0, 0(t3)
    ret
.p2align 2
scratch: .word 0
