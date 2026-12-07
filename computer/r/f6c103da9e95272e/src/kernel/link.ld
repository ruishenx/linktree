OUTPUT_ARCH(riscv)
ENTRY(_start)
SECTIONS
{
  . = BOARD_BASE;
  image_start = .;
  .text : { KEEP(*(.text.boot)) *(.text .text.*) }
  .rodata : { *(.rodata .rodata.* .srodata .srodata.*) }
  .data : { *(.sdata .sdata.* .data .data.*) }
  . = ALIGN(4); __bss_start = .;
  .bss (NOLOAD) : { *(.sbss .sbss.* .bss .bss.* COMMON) }
  . = ALIGN(4); __bss_end = .;
  ASSERT(__bss_end <= image_start + 0x10000, "kernel area too large")
  __kernel_stack = image_start + 0x1f000;
  . = image_start + 0x20000;
  .user : { KEEP(*(.user.text .user.text.*)) }
  ASSERT(. <= image_start + 0x21000, "user text too large")
  /DISCARD/ : { *(.comment .eh_frame .riscv.attributes .note.*) }
}
