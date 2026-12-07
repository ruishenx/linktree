"""Build the RV32 guest. Set ZIG to Zig 0.13 or use --zig /path/to/zig."""
import argparse
import os
from pathlib import Path
import struct
import subprocess

KERNEL = Path(__file__).resolve().parent


def flat_image(elf):
    """Copy file-backed ELF32 LOAD segments into the virtual teaching RAM image."""
    data = elf.read_bytes()
    if data[:6] != b'\x7fELF\x01\x01' or struct.unpack_from('<H', data, 18)[0] != 243:
        raise ValueError('expected a little-endian RV32 ELF')
    offset = struct.unpack_from('<I', data, 28)[0]
    entry_size, count = struct.unpack_from('<HH', data, 42)
    segments=[]
    for i in range(count):
        kind, pos, virtual, physical, file_size, memory_size, flags, align = struct.unpack_from(
            '<8I', data, offset + i*entry_size)
        if kind == 1 and file_size:
            if physical != virtual or physical + memory_size > 0x40000:
                raise ValueError('segment outside teaching RAM')
            segments.append((physical, data[pos:pos+file_size]))
    flat = bytearray(max(addr + len(section) for addr, section in segments))
    for addr, section in segments:
        flat[addr:addr+len(section)] = section
    return bytes(flat)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--zig', default=os.environ.get('ZIG', 'zig'))
    parser.add_argument('--qemu', action='store_true', help='build virt board ELF with standard UART and CLINT')
    parser.add_argument('--output-directory', type=Path, default=KERNEL / 'out')
    args = parser.parse_args()
    args.output_directory = args.output_directory.resolve()
    args.output_directory.mkdir(parents=True, exist_ok=True)
    out = args.output_directory / ('qemu.elf' if args.qemu else 'board.elf')
    linker = args.output_directory / ('qemu.ld' if args.qemu else 'board.ld')
    linker.write_text((KERNEL / 'link.ld').read_text().replace('BOARD_BASE', '0x80000000' if args.qemu else '0'))
    command = [args.zig, 'cc', '--target=riscv32-freestanding', '-mcpu=generic_rv32+zicsr',
               '-mabi=ilp32','-ffreestanding','-nostdlib','-fno-builtin','-fno-stack-protector',
               '-fno-unwind-tables','-fno-asynchronous-unwind-tables','-mno-relax','-msmall-data-limit=0',
               '-Os','-T',str(linker)]
    if args.qemu:
        command.append('-DQEMU_VIRT')
    subprocess.run([*command, 'boot.S','kernel.c','user.c','net.c','-o',str(out)], cwd=KERNEL, check=True)
    if args.qemu:
        print(out)
    else:
        image = KERNEL / 'kernel.bin'
        image.write_bytes(flat_image(out))
        print(f'{image} ({image.stat().st_size} bytes)')


if __name__ == '__main__':
    main()
