#!/bin/sh
# Build the checked-in WebAssembly engine and the bare-metal reference image using Zig 0.13.
set -eu
cd "$(dirname "$0")"
ZIG=${ZIG:-zig}
tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT
"$ZIG" c++ --target=wasm32-freestanding -std=c++17 -Oz -ffreestanding -fno-exceptions -fno-rtti -fno-builtin -nostdlib \
    -Wl,--no-entry -Wl,--export-dynamic -Wl,--export-memory -Wl,--strip-all board.cpp -o "$tmp_dir/board.wasm"
"$ZIG" cc --target=riscv32-freestanding -mcpu=generic_rv32-m-a-f-d-c+zicsr -mabi=ilp32 -Os -ffreestanding -fno-builtin -fno-stack-protector \
    -nostdlib -mno-relax -Wl,-T,bare.ld start.S bare.c -o "$tmp_dir/bare.elf"
"$ZIG" objcopy -O binary "$tmp_dir/bare.elf" "$tmp_dir/bare.bin"
cp "$tmp_dir/board.wasm" board.wasm
cp "$tmp_dir/bare.bin" bare.bin
