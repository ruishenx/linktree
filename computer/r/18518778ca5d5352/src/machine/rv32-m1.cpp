// M1 teaching machine. Build with: c++ -std=c++17 -O2 rv32-m1.cpp -o rv32-m1
// Feed space-separated 32-bit instruction words in hex, in program order.
#include <array>
#include <charconv>
#include <cstdint>
#include <iostream>
#include <stdexcept>
#include <string>
#include <string_view>
#include <vector>

using Word = std::uint32_t;
constexpr Word kRamSize = 4096;
constexpr Word kUartTx = 0x10000000;
constexpr unsigned kMaxSteps = 4096;

// Left over high bits implement a negative offset under RV32 modular addition.
Word sign_extend(Word field, unsigned width) {
    const Word sign = 1u << (width - 1);
    return (field ^ sign) - sign;
}

struct Machine {
    std::array<std::uint8_t, kRamSize> ram{};
    std::array<Word, 32> reg{};
    std::vector<std::uint8_t> uart;
    Word pc = 0;
    Word text_end = 0;
    unsigned steps = 0;

    void load(Word instruction) {
        if (text_end == kRamSize) throw std::runtime_error("program exceeds 4 KiB");
        for (unsigned byte = 0; byte < 4; ++byte) {
            ram[text_end++] = static_cast<std::uint8_t>(instruction >> (8 * byte));
        }
    }

    Word fetch() const {
        if (pc % 4 != 0 || pc >= text_end) throw std::runtime_error("invalid instruction address");
        Word instruction = 0;
        for (unsigned byte = 0; byte < 4; ++byte) {
            instruction |= Word{ram[pc + byte]} << (8 * byte);
        }
        return instruction;
    }

    void store_byte(Word address, Word value) {
        const auto byte = static_cast<std::uint8_t>(value);
        if (address == kUartTx) uart.push_back(byte);
        else if (address < kRamSize) ram[address] = byte;
        else throw std::runtime_error("unmapped store address");
    }

    void execute(Word instruction) {
        const Word opcode = instruction & 0x7f;
        const Word funct3 = (instruction >> 12) & 7;
        const Word rs1 = (instruction >> 15) & 31;
        const Word rs2 = (instruction >> 20) & 31;
        const Word rd = (instruction >> 7) & 31;
        Word next_pc = pc + 4;
        if (opcode == 0x37) {                                    // LUI
            reg[rd] = instruction & 0xfffff000u;
        } else if (opcode == 0x13 && funct3 == 0) {             // ADDI
            reg[rd] = reg[rs1] + sign_extend(instruction >> 20, 12);
        } else if (opcode == 0x33 && funct3 == 0 && (instruction >> 25) == 0) { // ADD
            reg[rd] = reg[rs1] + reg[rs2];
        } else if (opcode == 0x23 && funct3 == 0) {             // SB
            const Word offset = ((instruction >> 25) << 5) | rd;
            store_byte(reg[rs1] + sign_extend(offset, 12), reg[rs2]);
        } else if (opcode == 0x63 && funct3 == 0) {             // BEQ
            if (reg[rs1] == reg[rs2]) {
                const Word offset = ((instruction >> 31) << 12)
                    | (((instruction >> 7) & 1) << 11)
                    | (((instruction >> 25) & 63) << 5)
                    | (((instruction >> 8) & 15) << 1);
                next_pc = pc + sign_extend(offset, 13);
                if (next_pc % 4 != 0) throw std::runtime_error("unaligned branch target");
            }
        } else {
            throw std::runtime_error("unsupported instruction");
        }
        reg[0] = 0;
        pc = next_pc;
        ++steps;
    }

    void run() {
        if (text_end == 0) throw std::runtime_error("program is empty");
        while (pc != text_end) { // End of the loaded text is the board's stop convention.
            if (steps == kMaxSteps) throw std::runtime_error("step limit reached");
            execute(fetch());
        }
    }
};

Word parse_word(std::string_view token) {
    if (token.substr(0, 2) == "0x" || token.substr(0, 2) == "0X") token.remove_prefix(2);
    if (token.empty() || token.size() > 8) throw std::runtime_error("expected 1 to 8 hex digits");
    Word instruction = 0;
    const auto result = std::from_chars(token.data(), token.data() + token.size(), instruction, 16);
    if (result.ec != std::errc{} || result.ptr != token.data() + token.size()) {
        throw std::runtime_error("invalid hex word");
    }
    return instruction;
}

template <typename Values>
void print_numbers(const Values& values) {
    std::cout << '[';
    bool first = true;
    for (const auto value : values) {
        if (!first) std::cout << ',';
        std::cout << static_cast<Word>(value);
        first = false;
    }
    std::cout << ']';
}

int main(int argc, char** argv) {
    if (argc > 1) {
        std::cout << "rv32-m1: read hex instruction words from stdin. Output JSON contains PC, "
                     "step count, registers x0..x31 and UART bytes.\n"
                     "Example input: 100000b7 04100113 00208023\n";
        return argc == 2 && std::string_view(argv[1]) == "--help" ? 0 : 2;
    }
    Machine board;
    try {
        std::string token;
        while (std::cin >> token) board.load(parse_word(token));
        board.run();
        std::cout << "{\"pc\":" << board.pc << ",\"steps\":" << board.steps << ",\"registers\":";
        print_numbers(board.reg);
        std::cout << ",\"uart\":";
        print_numbers(board.uart);
        std::cout << "}\n";
    } catch (const std::exception& error) {
        std::cerr << "M1: " << error.what() << " (PC=0x" << std::hex << board.pc << ")\n";
        return 1;
    }
}
