// Usage: board-native raw-image.bin [ASCII-input] [slots] [role=0|1]
#include "board.h"
#include <charconv>
#include <cstdint>
#include <cstring>
#include <fstream>
#include <iostream>
#include <string_view>

static bool unsignedArg(const char *s, uint32_t &value) {
    const std::string_view text(s);
    const auto parsed=std::from_chars(text.data(),text.data()+text.size(),value);
    return parsed.ec==std::errc{} && parsed.ptr==text.data()+text.size();
}
static void printBytes(uint32_t n) {
    std::cout << '[';
    for (uint32_t i=0;i<n;i++) std::cout << (i ? "," : "") << +board_transfer()[i];
    std::cout << ']';
}
int main(int argc, char **argv) {
    uint32_t slots=256, role=0;
    if (argc<2 || argc>5 || (argc>3 && !unsignedArg(argv[3],slots)) ||
        (argc>4 && !unsignedArg(argv[4],role)) || role>1 || slots>10000000) {
        std::cerr<<"usage: board-native IMAGE [INPUT] [SLOTS<=10000000] [ROLE=0|1]\n"; return 2;
    }
    std::ifstream input(argv[1],std::ios::binary|std::ios::ate);
    if (!input || input.tellg()<=0 || input.tellg()>256*1024) { std::cerr<<"invalid RAM image\n"; return 2; }
    const auto size=input.tellg(); input.seekg(0); board_reset(role);
    if (!input.read(reinterpret_cast<char *>(board_ram()),size)) return 2;
    if (argc>2) {
        const auto n=std::strlen(argv[2]);
        if (n>1536) { std::cerr<<"input exceeds device buffer\n"; return 2; }
        std::memcpy(board_transfer(),argv[2],n);
        board_set_input(static_cast<uint32_t>(n));
    }
    while (slots) slots-=board_step(slots);
    std::cout<<"{\"pc\":"<<board_pc()<<",\"privilege\":\""<<(board_mode()==3?"M":"U")
        <<"\",\"ticks\":"<<((uint64_t(board_ticks_high())<<32)|board_ticks_low())<<",\"registers\":[";
    for (uint32_t i=0;i<32;i++) std::cout<<(i?",":"")<<board_register(i);
    std::cout<<"],\"reports\":[";
    bool first=true;
    while(auto count=board_take_report()) { if (!first) std::cout<<','; first=false; printBytes(count); }
    std::cout<<"],\"uart\":[";
    first=true;
    while(const void *ptr=board_take_log()) {
        uint32_t fields[6]; std::memcpy(fields,ptr,sizeof(fields));
        if(fields[0]==1) { if(!first) std::cout<<','; first=false; std::cout<<fields[1]; }
    }
    std::cout<<"],\"mcause\":"<<board_csr(0x342)<<",\"mtval\":"<<board_csr(0x343)
        <<",\"deviceDrops\":"<<board_device_drops()<<",\"lostLogs\":"<<board_lost_logs()<<"}\n";
}
