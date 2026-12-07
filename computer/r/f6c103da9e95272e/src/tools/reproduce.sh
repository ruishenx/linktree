#!/usr/bin/env bash
# Run from any working directory; verified on Linux with Zig 0.13.0, Node 22+ and Python 3.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -z "${ZIG:-}" ]]; then
  if command -v zig >/dev/null; then ZIG=$(command -v zig)
  else ZIG=$(python3 -c 'import pathlib,ziglang; print(pathlib.Path(ziglang.__file__).parent / "zig")'); fi
fi
export ZIG
[[ "$("$ZIG" version)" == 0.13.0 ]] || { echo 'Zig 0.13.0 is required to reproduce the published binaries.' >&2; exit 1; }
snapshot=$(mktemp)
trap 'rm -f "$snapshot"' EXIT
sha256sum machine/m2/{board.wasm,bare.bin} kernel/kernel.bin netsim/network.wasm > "$snapshot"
bash machine/m2/build.sh
python3 kernel/build.py
bash netsim/build.sh
sha256sum --check "$snapshot"
npm test
python3 tests/check_reference.py
node kernel/verify.mjs
node scenarios/run.mjs echo '你好，CPU'
if [[ "${1:-}" == '--qemu' ]]; then
  python3 kernel/build.py --qemu
  python3 tests/qemu-boot.py
  python3 tests/qemu-isa.py
fi
