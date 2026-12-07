#include "net.h"
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
struct Capture {
    u32 time;
    std::vector<u8> bytes;
};
static std::vector<Capture> captures;
static unsigned drops = 0;
static const char *reasons[] = {"",
                                "queue-full",
                                "policy",
                                "runt",
                                "destination-mac",
                                "invalid-arp",
                                "invalid-ipv4",
                                "ipv4-checksum",
                                "ttl-expired",
                                "no-route",
                                "arp-pending-full",
                                "arp-timeout",
                                "rx-full",
                                "unsupported-ethertype",
                                "invalid-udp",
                                "udp-checksum",
                                "resource-limit",
                                "frame-too-large",
                                "router-local"};
extern "C" void emit_event(u32 time, u32 kind, u32 link, u32 length, u32 reason, u32 frame,
                           u32 /*parent*/) {
    const char *links[] = {"A>R", "R>A", "B>R", "R>B"};
    if (kind == 4) {
        ++drops;
        std::cout << "drop " << time << " us " << links[link] << " frame=" << frame
                  << " bytes=" << length << " reason=" << reasons[reason] << "\n";
    }
}
extern "C" void emit_wire(u32 t, u32, const u8 *b, u32 len) {
    captures.push_back({t, {b, b + len}});
}
void little(std::ostream &out, u32 value, unsigned width) {
    for (unsigned i = 0; i < width; ++i)
        out.put(char((value >> (i * 8)) & 255));
}
void save_pcap(const std::string &file) {
    std::ofstream out(file, std::ios::binary);
    little(out, 0xa1b2c3d4, 4);
    little(out, 2, 2);
    little(out, 4, 2);
    little(out, 0, 4);
    little(out, 0, 4);
    little(out, 65535, 4);
    little(out, 1, 4);
    for (const auto &p : captures) {
        little(out, p.time / 1000000, 4);
        little(out, p.time % 1000000, 4);
        little(out, u32(p.bytes.size()), 4);
        little(out, u32(p.bytes.size()), 4);
        out.write(reinterpret_cast<const char *>(p.bytes.data()),
                  std::streamsize(p.bytes.size()));
    }
    if (!out)
        throw std::runtime_error("could not write PCAP");
}
unsigned parse_uint(const std::string &val, unsigned low, unsigned high) {
    size_t used = 0;
    auto n = std::stoul(val, &used);
    if (used != val.size() || n < low || n > high)
        throw std::invalid_argument("integer option out of range");
    return unsigned(n);
}
int main(int argc, char **argv) {
    try {
        std::string message = "hello", output;
        u32 kbps = 10000, delay = 50, capacity = 8, drop = 0, bg = 0, ttl = 64;
        for (int i = 1; i < argc; ++i) {
            std::string opt = argv[i];
            if (opt == "--help") {
                std::cout << "Usage: netsim [--message TEXT] [--bandwidth-mbps N] [--delay-us N] "
                             "[--queue-capacity N] [--background N] [--drop-nth-ipv4 N] [--ttl "
                             "N] [--pcap FILE]\n";
                return 0;
            }
            if (i + 1 >= argc)
                throw std::invalid_argument("missing option value");
            std::string value = argv[++i];
            if (opt == "--message")
                message = value;
            else if (opt == "--pcap")
                output = value;
            else if (opt == "--bandwidth-mbps") {
                size_t used = 0;
                auto speed = std::stod(value, &used);
                if (used != value.size() || !std::isfinite(speed) || speed < .001 ||
                    speed > 10000)
                    throw std::out_of_range("bandwidth");
                kbps = u32(std::round(speed * 1000));
            } else if (opt == "--delay-us")
                delay = parse_uint(value, 0, 10000000);
            else if (opt == "--queue-capacity")
                capacity = parse_uint(value, 1, 64);
            else if (opt == "--drop-nth-ipv4")
                drop = parse_uint(value, 0, 0x7fffffff);
            else if (opt == "--background")
                bg = parse_uint(value, 0, 256);
            else if (opt == "--ttl")
                ttl = parse_uint(value, 1, 255);
            else
                throw std::invalid_argument("unknown option: " + opt);
        }
        if (message.size() > 1472)
            throw std::invalid_argument("max 1472 UTF-8 payload bytes");
        net_init(kbps, delay, capacity, drop);
        std::memcpy(net_buffer(), message.data(), message.size());
        if (!net_demo_start(int(message.size()), int(ttl), int(bg)))
            throw std::runtime_error("could not start model");
        for (u32 t = net_next(); t != 0xffffffffu; t = net_next())
            net_advance(t);
        int received = net_demo_received();
        if (received >= 0)
            std::cout << "received_at_B="
                      << std::string(reinterpret_cast<const char *>(net_buffer()),
                                     unsigned(received))
                      << "\n";
        int len = net_demo_result();
        if (len >= 0)
            std::cout << "reply="
                      << std::string(reinterpret_cast<const char *>(net_buffer()), unsigned(len))
                      << "\n";
        std::cout << "delivered=" << (len >= 0 ? "true" : "false") << " elapsed_us=" << net_now()
                  << " wire_frames=" << captures.size() << " drops=" << drops << "\n";
        if (!output.empty())
            save_pcap(output);
        return len >= 0 ? 0 : 2;
    } catch (const std::exception &e) {
        std::cerr << e.what() << "\n";
        return 1;
    }
}
