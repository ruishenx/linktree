"""Compare a separately decoded C++ RV32 model to the browser's assembler and CPU."""
import json
from pathlib import Path
import os
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
CASES = [
    ("A", "lui x1,0x10000\naddi x2,x0,65\nsb x2,0(x1)",
     "100000b7 04100113 00208023", [65], 3),
    ("B", "lui x1,0x10000\naddi x2,x0,66\nsb x2,0(x1)",
     "100000b7 04200113 00208023", [66], 3),
    ("taken BEQ and ADD",
     "lui x1,0x10000\naddi x2,x0,33\nadd x3,x2,x2\naddi x4,x0,66\n"
     "beq x3,x4,emit\naddi x3,x0,33\nemit: sb x3,0(x1)",
     "100000b7 02100113 002101b3 04200213 00418463 02100193 00308023",
     [66], 6),
    ("negative immediate and x0", "addi x0,x0,123\naddi x1,x0,-1\nadd x2,x1,x1",
     "07b00013 fff00093 00108133", [], 3),
]

BROWSER = """
import fs from 'node:fs';
import {assemble, createMachine, runMachine} from './site-assets/machine-core.mjs';
const p = assemble(fs.readFileSync(0,'utf8'));
const m = createMachine(p);
runMachine(m,4096);
const v = new DataView(p.image.buffer);
const words = Array.from({length:p.image.byteLength/4}, (_,i)=>v.getUint32(i*4,true));
console.log(JSON.stringify({words,pc:m.pc,steps:m.steps,registers:Array.from(m.registers),uart:m.output}));
"""


def main():
    with tempfile.TemporaryDirectory() as directory:
        binary = Path(directory) / "rv32-m1"
        subprocess.run([os.environ.get("CXX", "c++"), "-std=c++17", "-O2", "-Wall",
                        "-Wextra", "-pedantic", str(ROOT / "machine/rv32-m1.cpp"),
                        "-o", str(binary)], check=True)

        def execute(words):
            return subprocess.run([binary], input=words, text=True, capture_output=True)

        for name, source, words, uart, steps in CASES:
            browser = subprocess.run(["node", "--input-type=module", "-e", BROWSER],
                                     cwd=ROOT, input=source, text=True, capture_output=True, check=True)
            web = json.loads(browser.stdout)
            assert web.pop("words") == [int(w, 16) for w in words.split()], name
            native = execute(words)
            native.check_returncode()
            snapshot = json.loads(native.stdout)
            assert snapshot == web, name
            assert snapshot["uart"] == uart and snapshot["steps"] == steps, name
            assert snapshot["pc"] == len(words.split()) * 4 and snapshot["registers"][0] == 0, name

        for words, expected in [("00000063", "step limit"), ("00000000", "unsupported instruction"),
                                ("00000263 0", "unsupported instruction"),
                                ("00000163", "unaligned branch"), ("!", "invalid hex word"),
                                ("", "program is empty")]:
            result = execute(words)
            assert result.returncode != 0 and expected in result.stderr, (words, result.stderr)
    print(f"{len(CASES)} independent C++/browser comparisons and 6 native error cases passed")


if __name__ == "__main__":
    main()
