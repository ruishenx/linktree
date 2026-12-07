// Teaching guest endpoint: Ethernet II, ARP, IPv4 (no fragments), UDP with checksum.
#include "board.h"

static u32 local_ip, peer_ip, gateway_ip;
static u32 local_port, peer_port;
static u8 local_mac[6], gateway_mac[6];
static int gateway_known;
static u8 pending[MAX_PAYLOAD], inbox[MAX_PAYLOAD];
static unsigned pending_len, inbox_len, packet_id;

static void copy(u8 *to, const u8 *from, unsigned count) {
    for (unsigned i = 0; i < count; ++i) to[i] = from[i];
}
static int equal(const u8 *a, const u8 *b, unsigned count) {
    for (unsigned i = 0; i < count; ++i) if (a[i] != b[i]) return 0;
    return 1;
}
static unsigned read16(const u8 *b) { return ((u32)b[0] << 8) | b[1]; }
static u32 read32(const u8 *b) { return (read16(b) << 16) | read16(b + 2); }
static void put16(u8 *b, unsigned x) { b[0] = (u8)(x >> 8); b[1] = (u8)x; }
static void put32(u8 *b, u32 x) { put16(b, x >> 16); put16(b + 2, x); }
static u32 sum_bytes(u32 sum, const u8 *b, unsigned n) {
    while (n >= 2) { sum += read16(b); b += 2; n -= 2; }
    if (n) sum += ((u32)b[0] << 8);
    return sum;
}
static unsigned checksum(u32 sum) {
    while (sum >> 16) sum = (sum & 0xffffu) + (sum >> 16);
    return (~sum) & 0xffffu;
}
static u32 pseudo(u32 src, u32 dst, unsigned length) {
    return (src >> 16) + (src & 0xffffu) + (dst >> 16) + (dst & 0xffffu) + 17 + length;
}
static void send_frame(const u8 *frame, unsigned length) {
    for (unsigned i = 0; i < length; ++i) dev_write(TX_BYTE, frame[i]);
    dev_write(TX_SEND, 1);
}
static void ethernet(u8 *frame, const u8 *destination, unsigned type) {
    copy(frame, destination, 6);
    copy(frame + 6, local_mac, 6);
    put16(frame + 12, type);
}
static void send_arp(int reply, const u8 *target_mac, u32 target_ip) {
    static const u8 broadcast[6] = {255,255,255,255,255,255};
    u8 frame[42];
    ethernet(frame, reply ? target_mac : broadcast, 0x0806);
    u8 *a = frame + 14;
    put16(a, 1); put16(a + 2, 0x0800); a[4] = 6; a[5] = 4;
    put16(a + 6, reply ? 2 : 1);
    copy(a + 8, local_mac, 6); put32(a + 14, local_ip);
    for (unsigned i = 0; i < 6; ++i) a[18+i] = reply ? target_mac[i] : 0;
    put32(a + 24, target_ip);
    send_frame(frame, sizeof(frame));
}
static void send_pending(void) {
    if (!pending_len || !gateway_known) return;
    u8 frame[14 + 20 + 8 + MAX_PAYLOAD];
    const unsigned udp_len = 8 + pending_len;
    ethernet(frame, gateway_mac, 0x0800);
    u8 *ip = frame + 14;
    ip[0] = 0x45; ip[1] = 0; put16(ip + 2, 20 + udp_len);
    put16(ip + 4, ++packet_id); put16(ip + 6, 0x4000);
    ip[8] = 64; ip[9] = 17; put16(ip + 10, 0);
    put32(ip + 12, local_ip); put32(ip + 16, peer_ip);
    put16(ip + 10, checksum(sum_bytes(0, ip, 20)));
    u8 *udp = ip + 20;
    put16(udp, local_port); put16(udp + 2, peer_port); put16(udp + 4, udp_len);
    put16(udp + 6, 0); copy(udp + 8, pending, pending_len);
    unsigned check = checksum(sum_bytes(pseudo(local_ip, peer_ip, udp_len), udp, udp_len));
    put16(udp + 6, check ? check : 0xffffu);
    send_frame(frame, 14 + 20 + udp_len);
    mark(MARK_SENT, pending_len);
    pending_len = 0;
}
static void accept_arp(const u8 *frame, unsigned len) {
    if (len < 42) return;
    const u8 *a = frame + 14;
    if (read16(a) != 1 || read16(a+2) != 0x0800 || a[4] != 6 || a[5] != 4) return;
    unsigned op = read16(a + 6);
    u32 sender = read32(a + 14);
    if (read32(a + 24) != local_ip || (op != 1 && op != 2) || !equal(a + 8, frame + 6, 6)) return;
    if (op == 2 && !equal(a + 18, local_mac, 6)) return;
    if (op == 1) send_arp(1, a + 8, sender);
    if (sender == gateway_ip) {
        copy(gateway_mac, a + 8, 6);
        gateway_known = 1;
        mark(MARK_ARP, gateway_ip & 0xffffu);
        send_pending();
    }
}
static void accept_ip(const u8 *frame, unsigned len) {
    if (len < 42 || !equal(frame, local_mac, 6)) return;
    const u8 *ip = frame + 14;
    unsigned header = (ip[0] & 15u) << 2;
    unsigned total = read16(ip + 2);
    if ((ip[0] >> 4) != 4 || header < 20 || total > len - 14 ||
        total < header + 8 || ip[9] != 17 || !ip[8] || (read16(ip + 6) & 0x3fffu) ||
        read32(ip + 12) != peer_ip || read32(ip + 16) != local_ip ||
        checksum(sum_bytes(0, ip, header)) != 0) return;
    const u8 *udp = ip + header;
    unsigned udp_len = read16(udp + 4);
    if (udp_len != total - header || read16(udp) != peer_port || read16(udp+2) != local_port) return;
    if (read16(udp + 6) && checksum(sum_bytes(pseudo(peer_ip, local_ip, udp_len), udp, udp_len))) return;
    unsigned payload = udp_len - 8;
    if (!payload || payload > MAX_PAYLOAD || inbox_len) return;
    copy(inbox, udp + 8, payload); inbox_len = payload;
    mark(MARK_RECEIVED, payload);
}
void net_init(unsigned role) {
    unsigned subnet = role == 1 ? 2 : 1;
    local_ip = 0x0a000002u | (subnet << 8);
    peer_ip = 0x0a000002u | ((3u - subnet) << 8);
    gateway_ip = (local_ip & ~255u) | 1;
    local_mac[0] = 2; local_mac[4] = (u8)subnet; local_mac[5] = 2;
    local_port = role == 1 ? 41002 : 41001;
    peer_port = role == 1 ? 41001 : 41002;
}
int net_send(const u8 *message, unsigned length) {
    if (!length || length > MAX_PAYLOAD || pending_len) return -1;
    copy(pending, message, length); pending_len = length;
    if (gateway_known) send_pending();
    else send_arp(0, 0, gateway_ip);
    return (int)length;
}
unsigned net_receive(u8 *message, unsigned capacity) {
    if (!inbox_len || inbox_len > capacity) return 0;
    unsigned n = inbox_len;
    copy(message, inbox, n); inbox_len = 0;
    return n;
}
void net_poll(void) {
    // Consume at most one complete frame per poll. The device drops a popped frame's
    // FIFO entry exactly when its final byte is read.
    unsigned n = dev_read(RX_LEN);
    if (!n) return;
    static u8 frame[1514];
    for (unsigned i = 0; i < n; ++i) {
        u8 value = (u8)dev_read(RX_POP);
        if (i < sizeof(frame)) frame[i] = value;
    }
    if (n < 14 || n > sizeof(frame)) return;
    unsigned type = read16(frame + 12);
    mark(MARK_FRAME, type);
    if (type == 0x0806) accept_arp(frame, n);
    if (type == 0x0800) accept_ip(frame, n);
}
