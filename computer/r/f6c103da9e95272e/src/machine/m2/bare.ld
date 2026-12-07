ENTRY(_start)
SECTIONS {
  . = 0;
  .text : { KEEP(*(.text.entry)) *(.text .text.*) }
  .rodata : { *(.rodata .rodata.*) }
  .data : { *(.data .data.* .sdata .sdata.*) }
  .bss (NOLOAD) : { *(.bss .bss.* .sbss .sbss.*) }
  /DISCARD/ : { *(.comment) *(.eh_frame*) *(.riscv.attributes) }
  ASSERT(. < 0x3f000, "Kernel stack requires the last 4 KiB of RAM")
}
