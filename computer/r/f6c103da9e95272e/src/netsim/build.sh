#!/bin/sh
set -eu
cd "$(dirname "$0")"
: "${ZIG:=zig}"
obj=$(mktemp)
trap 'rm -f "$obj"' EXIT
"$ZIG" c++ -target wasm32-freestanding -std=c++17 -Oz -fno-exceptions -fno-rtti -ffreestanding -c net.cpp -o "$obj"
"$ZIG" wasm-ld --no-entry --strip-all --export-memory --allow-undefined \
  --export=net_init --export=net_buffer --export=net_send --export=net_rx \
  --export=net_now --export=net_next --export=net_advance --export=net_rx_id \
  --export=net_demo_start --export=net_demo_received --export=net_demo_result --export=net_background \
  -z stack-size=131072 -o network.wasm "$obj"
