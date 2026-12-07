"""Boot the RV32 guest on QEMU virt and verify evidence emitted by the guest."""
import argparse
import hashlib
import os
from pathlib import Path
from queue import Empty, Queue
import subprocess
from threading import Thread
from time import monotonic


ROOT = Path(__file__).resolve().parents[1]
SIGNATURES = (
    "M3 BOOT",
    "M3 HEARTBEAT",
    "M3 TIMER",
    "M3 FAULT t2 cause=00000005",
    "M3 SURVIVOR",
)


def read_uart(stream, messages):
    for raw in stream:
        messages.put(raw.decode("utf-8", errors="replace").rstrip())
    messages.put(None)


def check(executable, image, timeout):
    if not image.is_file():
        raise SystemExit(f"Missing {image}. Build the kernel's QEMU target first.")
    print(subprocess.check_output([executable, "--version"], text=True).splitlines()[0])
    print("ELF SHA-256", hashlib.sha256(image.read_bytes()).hexdigest())
    command = [
        executable, "-machine", "virt", "-cpu", "rv32", "-smp", "1", "-m", "32M",
        "-accel", "tcg,thread=single", "-icount", "shift=0,sleep=off",
        "-bios", "none", "-kernel", str(image),
        "-nodefaults", "-display", "none", "-monitor", "none", "-serial", "stdio",
        "-nic", "none", "-no-reboot",
    ]
    seen = set()
    transcript = []
    with subprocess.Popen(command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                          stderr=subprocess.STDOUT) as guest:
        messages = Queue(maxsize=64)
        Thread(target=read_uart, args=(guest.stdout, messages), daemon=True).start()
        deadline = monotonic() + timeout
        try:
            while monotonic() < deadline:
                try:
                    line = messages.get(timeout=max(0, deadline - monotonic()))
                except Empty:
                    break
                if line is None:
                    break
                transcript.append(line)
                transcript = transcript[-30:]
                for signature in SIGNATURES:
                    if signature not in seen and signature in line:
                        if signature == "M3 SURVIVOR" and not all(s in seen for s in SIGNATURES[:-1]):
                            raise SystemExit("Survivor marker preceded required observations: " + str(transcript))
                        print(line)
                        seen.add(signature)
                if len(seen) == len(SIGNATURES):
                    return
        finally:
            guest.kill()
            guest.wait()
    raise SystemExit("Missing " + str(sorted(set(SIGNATURES) - seen)) + "\n" + "\n".join(transcript))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--qemu", default=os.environ.get("QEMU_RISCV32", "qemu-system-riscv32"))
    parser.add_argument("--image", type=Path, default=ROOT / "kernel/out/qemu.elf")
    parser.add_argument("--timeout", type=float, default=12)
    args = parser.parse_args()
    check(args.qemu, args.image, args.timeout)
