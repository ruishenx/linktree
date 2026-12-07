.section .text.entry,"ax"
.option norvc
.global _start
_start:
    lui sp, 0x40
    tail bare_main
