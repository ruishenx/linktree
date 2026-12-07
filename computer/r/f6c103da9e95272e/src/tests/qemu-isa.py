"""Compare a small identical RV32I program on QEMU virt and the M2 WebAssembly board."""
import argparse
import os
from pathlib import Path
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[1]
EXPECTED = b"ffffff80 00000080 00001234 fffffff0 0000000f 00000000"
NODE = """
import { readFileSync } from 'node:fs';
import { Board } from './machine/m2/board.mjs';
const engine = await WebAssembly.compile(readFileSync('machine/m2/board.wasm'));
const board = new Board(engine, readFileSync(process.argv[1]));
board.step(2500);
let output = '', event;
while ((event = board.takeLog())) {
  if (event.kind === 'uart') output += String.fromCharCode(event.value);
  if (event.kind === 'trap') throw Error('Unexpected guest trap: ' + event.value);
}
process.stdout.write(output);
"""


def run(qemu, zig):
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)
        linker = base / "vector.ld"
        linker.write_text("ENTRY(_start)\nSECTIONS { . = 0x80000000; .text : { *(.text*) } }\n")
        image, binary = base / "vec.elf", base / "vec.bin"
        subprocess.run([zig, "cc", "--target=riscv32-freestanding", "-mcpu=generic_rv32",
                        "-mabi=ilp32", "-nostdlib", "-T", linker, ROOT / "tests/qemu-isa.S",
                        "-o", image], check=True)
        subprocess.run([zig, "objcopy", "-O", "binary", image, binary], check=True)
        result = subprocess.check_output(["node", "--input-type=module", "-e", NODE, binary],
                                         cwd=ROOT).strip()
        command = [qemu, "-machine", "virt", "-cpu", "rv32", "-m", "32M", "-bios", "none",
                   "-device", f"loader,file={binary},addr=0x80000000,cpu-num=0,force-raw=on",
                   "-nodefaults", "-display", "none", "-monitor", "none", "-serial", "stdio",
                   "-nic", "none"]
        try:
            ref = subprocess.run(command, timeout=2, check=True, stdout=subprocess.PIPE).stdout
        except subprocess.TimeoutExpired as e:
            # The guest deliberately loops after the UART record, on either machine.
            ref = e.stdout or b""
        if ref.strip() != EXPECTED or result != EXPECTED:
            raise SystemExit(f"Expected {EXPECTED!r}, QEMU {ref!r}, M2 {result!r}")
        print(f"QEMU = M2 = {result.decode()}")
        print(f"Both executed the same {binary.stat().st_size}-byte raw image.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--qemu", default=os.environ.get("QEMU_RISCV32", "qemu-system-riscv32"))
    parser.add_argument("--zig", default=os.environ.get("ZIG", "zig"))
    opts = parser.parse_args()
    run(opts.qemu, opts.zig)
