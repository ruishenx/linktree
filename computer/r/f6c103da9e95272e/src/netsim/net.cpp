#include "net.h"
namespace {
constexpr int MTU_FRAME = 1514, MAX_JOBS = 128, RX_DEPTH = 16, PENDING = 8, NEIGHBORS = 4;
constexpr u32 NONE = 0xffffffffu, LIMIT = 0x7fffffffu;
enum Kind {
    ENQUEUE,
    START,
    WIRE,
    ARRIVE,
    DROP,
    ARP_REQUEST,
    ARP_REPLY,
    ARP_LEARN,
    ROUTE,
    WAIT_ARP,
    HOST_UDP,
    HOST_ECHO,
    HOST_REPLY,
    BACKGROUND,
    BACKGROUND_SINK,
    HOST_RECEIVE
};
enum Why {
    OK,
    QUEUE_FULL,
    POLICY,
    RUNT,
    BAD_MAC,
    BAD_ARP,
    BAD_IP,
    BAD_IP_SUM,
    EXPIRED_TTL,
    NO_ROUTE,
    ARP_FULL,
    ARP_TIMEOUT,
    RX_FULL,
    UNSUPPORTED,
    BAD_UDP,
    BAD_UDP_SUM,
    RESOURCE,
    TOO_LARGE,
    ROUTER_LOCAL
};
struct Frame {
    u8 b[MTU_FRAME];
    int n;
    u32 id, parent;
};
struct Job {
    int stage, link;
    u32 due, arrival, finish, sequence;
    Frame frame;
};
struct Link {
    u32 available;
    int occupied;
};
struct Rx {
    Frame frames[RX_DEPTH];
    int first, count;
};
struct Neighbor {
    u32 ip;
    bool known, request;
    u8 mac[6];
    Frame frames[PENDING];
    int count;
    u32 timeout, sequence;
};
struct Model {
    bool enabled, awaiting, replied;
    u8 message[1472], reply[1472], received[1472];
    int length, reply_length, received_length, ttl, background;
    bool cache[2];
    u8 gateway[2][6];
};
struct NetworkState {
    u32 now, kbps, delay, capacity, drop_nth, ipv4_count, id, order, last_rx_id;
    Job jobs[MAX_JOBS];
    Link links[4];
    Rx inbox[2];
    Neighbor neighbors[2][NEIGHBORS];
    Model model;
};
NetworkState n;
u8 buffer[MTU_FRAME];
constexpr u32 host_ip(int i) {
    return i == 0 ? 0x0a000102u : 0x0a000202u;
}
constexpr u32 gw_ip(int i) {
    return host_ip(i) - 1;
}
void set_mac(u8 *a, int host, bool router) {
    a[0] = 2;
    a[1] = a[2] = a[3] = 0;
    a[4] = u8(host + 1);
    a[5] = router ? 1 : 2;
}
void copy(u8 *d, const u8 *s, int count) {
    for (int i = 0; i < count; i++)
        d[i] = s[i];
}
bool equal(const u8 *a, const u8 *b, int count) {
    for (int i = 0; i < count; i++)
        if (a[i] != b[i])
            return false;
    return true;
}
bool is_mac(const u8 *p, int i, bool router) {
    u8 m[6];
    set_mac(m, i, router);
    return equal(p, m, 6);
}
bool broadcast(const u8 *a) {
    for (int i = 0; i < 6; i++)
        if (a[i] != 255)
            return false;
    return true;
}
u16 read16(const u8 *p) {
    return u16((u16(p[0]) << 8) | p[1]);
}
u32 read32(const u8 *p) {
    return (u32(read16(p)) << 16) | read16(p + 2);
}
void put16(u8 *p, u32 v) {
    p[0] = u8(v >> 8);
    p[1] = u8(v);
}
void put32(u8 *p, u32 v) {
    put16(p, v >> 16);
    put16(p + 2, v);
}
u32 sum(const u8 *p, int len, u32 s = 0) {
    while (len >= 2) {
        s += read16(p);
        p += 2;
        len -= 2;
    }
    if (len)
        s += u16(p[0]) << 8;
    return s;
}
u16 folded(u32 s) {
    while (s >> 16)
        s = (s & 0xffff) + (s >> 16);
    return u16(~s);
}
u16 udp_checksum(const u8 *ip, const u8 *udp, int len) {
    return folded(sum(udp, len, sum(ip + 12, 8) + 17 + u32(len)));
}
void event(Kind k, int link, const Frame &f, Why why = OK) {
    emit_event(n.now, k, u32(link), u32(f.n), why, f.id, f.parent);
}
bool loss(int link, const Frame &f, Why why) {
    event(DROP, link, f, why);
    return false;
}
void label(Frame &f, u32 parent = 0) {
    f.id = ++n.id;
    f.parent = parent;
}
int host_link(int h) {
    return h * 2;
}
int router_link(int h) {
    return h * 2 + 1;
}
// Tail-drop capacity counts the frame in service, but excludes frames already propagating.
bool enqueue(int link, Frame &f) {
    if (f.n < 14)
        return loss(link, f, RUNT);
    if (f.n > MTU_FRAME)
        return loss(link, f, TOO_LARGE);
    for (; f.n < 60; f.n++)
        f.b[f.n] = 0; // physical padding; CRC/preamble/IFG excluded
    Link &l = n.links[link];
    if (u32(l.occupied) >= n.capacity)
        return loss(link, f, QUEUE_FULL);
    int slot = 0;
    while (slot < MAX_JOBS && n.jobs[slot].stage)
        ++slot;
    if (slot == MAX_JOBS)
        return loss(link, f, RESOURCE);
    const u32 start = l.available > n.now ? l.available : n.now;
    const u32 serialization = (u32(f.n) * 8000 + n.kbps - 1) / n.kbps;
    if (start > LIMIT - serialization || start + serialization > LIMIT - n.delay)
        return loss(link, f, RESOURCE);
    Job &j = n.jobs[slot];
    j.stage = 1;
    j.link = link;
    j.due = start;
    j.finish = start + serialization;
    j.arrival = j.finish + n.delay;
    j.sequence = ++n.order;
    j.frame = f;
    l.available = j.finish;
    ++l.occupied;
    event(ENQUEUE, link, f);
    return true;
}
Frame arp(int h, bool router, int op, const u8 *target_mac, u32 target_ip, u32 parent) {
    Frame f{};
    f.n = 42;
    label(f, parent);
    u8 *b = f.b;
    if (op == 1)
        for (int i = 0; i < 6; i++)
            b[i] = 255;
    else
        copy(b, target_mac, 6);
    set_mac(b + 6, h, router);
    put16(b + 12, 0x0806);
    put16(b + 14, 1);
    put16(b + 16, 0x800);
    b[18] = 6;
    b[19] = 4;
    put16(b + 20, op);
    copy(b + 22, b + 6, 6);
    put32(b + 28, router ? gw_ip(h) : host_ip(h));
    if (op == 2)
        copy(b + 32, target_mac, 6);
    put32(b + 38, target_ip);
    return f;
}
bool valid_arp(const Frame &f) {
    const u8 *b = f.b;
    return f.n >= 42 && read16(b + 14) == 1 && read16(b + 16) == 0x800 && b[18] == 6 &&
           b[19] == 4 && (read16(b + 20) == 1 || read16(b + 20) == 2) && equal(b + 6, b + 22, 6);
}
int ip_header(const Frame &f, Why &why) {
    const u8 *ip = f.b + 14;
    if (f.n < 34 || (ip[0] >> 4) != 4) {
        why = BAD_IP;
        return 0;
    }
    int h = (ip[0] & 15) * 4;
    int len = read16(ip + 2);
    if (h < 20 || len < h || 14 + len > f.n) {
        why = BAD_IP;
        return 0;
    }
    if (folded(sum(ip, h)) != 0) {
        why = BAD_IP_SUM;
        return 0;
    }
    return h;
}
Neighbor *find_neighbor(int side, u32 ip) {
    for (Neighbor &d : n.neighbors[side])
        if (d.ip == ip)
            return &d;
    Neighbor *free = nullptr;
    for (Neighbor &d : n.neighbors[side])
        if (!d.ip) {
            free = &d;
            break;
        }
    if (!free)
        for (Neighbor &d : n.neighbors[side])
            if (!d.request && !d.count) {
                free = &d;
                break;
            }
    if (free) {
        free->known = false;
        free->request = false;
        free->count = 0;
        free->ip = ip;
    }
    return free;
}
// Wait for one ARP result per next-hop address. All waiting packets share that lookup.
void forward(int target, u32 ip, Frame &f) {
    int out = router_link(target);
    Neighbor *entry = find_neighbor(target, ip);
    if (!entry) {
        loss(out, f, ARP_FULL);
        return;
    }
    Neighbor &dest = *entry;
    if (dest.known) {
        copy(f.b, dest.mac, 6);
        set_mac(f.b + 6, target, true);
        enqueue(out, f);
        return;
    }
    if (dest.count == PENDING) {
        loss(out, f, ARP_FULL);
        return;
    }
    dest.frames[dest.count++] = f;
    event(WAIT_ARP, out, f);
    if (!dest.request) {
        dest.request = true;
        dest.timeout = n.now > LIMIT - 1000000 ? LIMIT : n.now + 1000000;
        dest.sequence = ++n.order;
        Frame req = arp(target, true, 1, nullptr, ip, f.id);
        event(ARP_REQUEST, out, req);
        enqueue(out, req);
    }
}
void router_arrive(int side, Frame &f) {
    const int in = host_link(side);
    const u8 *b = f.b;
    const u16 type = read16(b + 12);
    if (!(is_mac(b, side, true) || (type == 0x806 && broadcast(b)))) {
        loss(in, f, BAD_MAC);
        return;
    }
    if (type == 0x806) {
        const u32 sender = read32(b + 28);
        if (!valid_arp(f) || (sender >> 8) != (host_ip(side) >> 8) || (sender & 255) < 2 ||
            (sender & 255) == 255 || (read16(b + 20) == 2 && !is_mac(b + 32, side, true))) {
            loss(in, f, BAD_ARP);
            return;
        }
        if (read32(b + 38) != gw_ip(side))
            return;
        Neighbor *entry = find_neighbor(side, sender);
        if (!entry) {
            loss(in, f, ARP_FULL);
            return;
        }
        Neighbor &neighbor = *entry;
        copy(neighbor.mac, b + 22, 6);
        neighbor.known = true;
        neighbor.request = false;
        event(ARP_LEARN, in, f);
        if (read16(b + 20) == 1) {
            Frame answer = arp(side, true, 2, b + 22, read32(b + 28), f.id);
            event(ARP_REPLY, router_link(side), answer);
            enqueue(router_link(side), answer);
        }
        for (int i = 0; i < neighbor.count; i++)
            forward(side, sender, neighbor.frames[i]);
        neighbor.count = 0;
        return;
    }
    if (type == 0x88b5) {
        event(BACKGROUND_SINK, in, f);
        return;
    }
    if (type != 0x800) {
        loss(in, f, UNSUPPORTED);
        return;
    }
    Why why = OK;
    int h = ip_header(f, why);
    if (!h) {
        loss(in, f, why);
        return;
    }
    if (b[22] <= 1) {
        loss(in, f, EXPIRED_TTL);
        return;
    }
    u32 dst = read32(b + 30);
    if (dst == gw_ip(0) || dst == gw_ip(1)) {
        loss(in, f, ROUTER_LOCAL);
        return;
    }
    int side_out = (dst >> 8) == (host_ip(0) >> 8) ? 0 : (dst >> 8) == (host_ip(1) >> 8) ? 1 : -1;
    if ((dst & 255) == 0 || (dst & 255) == 255)
        side_out = -1;
    if (side_out < 0) {
        loss(in, f, NO_ROUTE);
        return;
    }
    if (++n.ipv4_count == n.drop_nth) {
        loss(in, f, POLICY);
        return;
    }
    // Routing starts a new link-layer frame. Preserve both IP addresses and UDP bytes.
    Frame out = f;
    label(out, f.id);
    out.n = 14 + read16(b + 16);
    --out.b[22];
    put16(out.b + 24, 0);
    put16(out.b + 24, folded(sum(out.b + 14, h)));
    event(ROUTE, router_link(side_out), out);
    forward(side_out, dst, out);
}
Frame udp_frame(int host, const u8 *payload, int length, u32 parent) {
    Frame f{};
    f.n = 42 + length;
    label(f, parent);
    u8 *b = f.b;
    copy(b, n.model.gateway[host], 6);
    set_mac(b + 6, host, false);
    put16(b + 12, 0x800);
    u8 *ip = b + 14;
    ip[0] = 0x45;
    put16(ip + 2, 28 + length);
    put16(ip + 4, f.id);
    put16(ip + 6, 0x4000);
    ip[8] = u8(n.model.ttl);
    ip[9] = 17;
    put32(ip + 12, host_ip(host));
    put32(ip + 16, host_ip(1 - host));
    put16(ip + 10, folded(sum(ip, 20)));
    u8 *udp = ip + 20;
    put16(udp, 41001 + host);
    put16(udp + 2, 41002 - host);
    put16(udp + 4, 8 + length);
    copy(udp + 8, payload, length);
    u16 checksum = udp_checksum(ip, udp, 8 + length);
    put16(udp + 6, checksum ? checksum : 0xffff);
    return f;
}
void model_send(int host, u32 parent) {
    Model &m = n.model;
    int out = host_link(host);
    if (!m.cache[host]) {
        Frame f = arp(host, false, 1, nullptr, gw_ip(host), parent);
        event(ARP_REQUEST, out, f);
        enqueue(out, f);
        return;
    }
    if (host == 0 && m.background) {
        net_background(0, m.background, 128);
        m.background = 0;
    }
    Frame f = udp_frame(host, host == 0 ? m.message : m.reply,
                        host == 0 ? m.length : m.reply_length, parent);
    event(host == 0 ? HOST_UDP : HOST_ECHO, out, f);
    enqueue(out, f);
}
// The reference host is enabled only for standalone experiments. Guest mode delivers raw frames.
void model_arrive(int host, Frame &f) {
    const int in = router_link(host);
    Model &m = n.model;
    const u8 *b = f.b;
    const u16 type = read16(b + 12);
    if (!is_mac(b, host, false) && !(type == 0x806 && broadcast(b))) {
        loss(in, f, BAD_MAC);
        return;
    }
    if (type == 0x806) {
        if (!valid_arp(f) || read32(b + 28) != gw_ip(host)) {
            loss(in, f, BAD_ARP);
            return;
        }
        if (read32(b + 38) != host_ip(host))
            return;
        m.cache[host] = true;
        copy(m.gateway[host], b + 22, 6);
        event(ARP_LEARN, in, f);
        if (read16(b + 20) == 1) {
            Frame ans = arp(host, false, 2, b + 22, gw_ip(host), f.id);
            event(ARP_REPLY, host_link(host), ans);
            enqueue(host_link(host), ans);
        } else if ((host == 0 && m.awaiting) || (host == 1 && m.reply_length >= 0))
            model_send(host, f.id);
        return;
    }
    if (type != 0x800) {
        loss(in, f, UNSUPPORTED);
        return;
    }
    Why why = OK;
    const int h = ip_header(f, why);
    if (!h) {
        loss(in, f, why);
        return;
    }
    const u8 *ip = b + 14;
    const int total = read16(ip + 2);
    if (read32(ip + 16) != host_ip(host) || read32(ip + 12) != host_ip(1 - host) || ip[9] != 17 ||
        (read16(ip + 6) & 0x3fff) || total < h + 8) {
        loss(in, f, BAD_UDP);
        return;
    }
    const u8 *udp = ip + h;
    const int len = read16(udp + 4);
    if (len < 8 || len != total - h || read16(udp) != 41002 - host ||
        read16(udp + 2) != 41001 + host) {
        loss(in, f, BAD_UDP);
        return;
    }
    if (read16(udp + 6) != 0 && udp_checksum(ip, udp, len) != 0) {
        loss(in, f, BAD_UDP_SUM);
        return;
    }
    m.reply_length = len - 8;
    copy(m.reply, udp + 8, m.reply_length);
    if (host == 1) {
        m.received_length = len - 8;
        copy(m.received, udp + 8, m.received_length);
        event(HOST_RECEIVE, in, f);
        model_send(1, f.id);
    } else {
        m.replied = true;
        m.awaiting = false;
        event(HOST_REPLY, in, f);
    }
}
void receive(int link, Frame &f) {
    int side = link / 2;
    if (link % 2 == 0) {
        router_arrive(side, f);
        return;
    }
    if (n.model.enabled) {
        model_arrive(side, f);
        return;
    }
    Rx &q = n.inbox[side];
    if (q.count == RX_DEPTH) {
        loss(link, f, RX_FULL);
        return;
    }
    q.frames[(q.first + q.count) % RX_DEPTH] = f;
    ++q.count;
}
// Equal-time events are stable in submission order, including zero-delay arrivals.
struct Choice {
    u32 time, seq;
    int code;
};
Choice next() {
    Choice c{NONE, NONE, -1};
    auto pick = [&](u32 time, u32 seq, int code) {
        if (time < c.time || (time == c.time && seq < c.seq))
            c = {time, seq, code};
    };
    for (int i = 0; i < MAX_JOBS; i++)
        if (n.jobs[i].stage)
            pick(n.jobs[i].due, n.jobs[i].sequence, i);
    for (int side = 0; side < 2; side++)
        for (int i = 0; i < NEIGHBORS; i++) {
            const Neighbor &d = n.neighbors[side][i];
            if (d.request)
                pick(d.timeout, d.sequence, MAX_JOBS + side * NEIGHBORS + i);
        }
    return c;
}
} // namespace
extern "C" void net_init(u32 kbps, u32 delay, u32 capacity, u32 drop_nth) {
    // Zero in place; the aggregate is much larger than the WASM stack.
    u8 *bytes = reinterpret_cast<u8 *>(&n);
    for (unsigned i = 0; i < sizeof(n); i++)
        bytes[i] = 0;
    n.kbps = kbps ? kbps : 1;
    n.delay = delay;
    n.capacity = capacity;
    n.drop_nth = drop_nth;
}
extern "C" u8 *net_buffer() {
    return buffer;
}
extern "C" int net_send(int host, int length) {
    if (host < 0 || host > 1 || length < 0 || length > MTU_FRAME)
        return 0;
    Frame f{};
    f.n = length;
    label(f);
    copy(f.b, buffer, length);
    return enqueue(host_link(host), f);
}
extern "C" int net_rx(int host) {
    if (host < 0 || host > 1 || !n.inbox[host].count)
        return -1;
    Rx &q = n.inbox[host];
    Frame &f = q.frames[q.first];
    copy(buffer, f.b, f.n);
    q.first = (q.first + 1) % RX_DEPTH;
    --q.count;
    n.last_rx_id = f.id;
    return f.n;
}
extern "C" u32 net_now() {
    return n.now;
}
extern "C" u32 net_next() {
    return next().time;
}
extern "C" int net_advance(u32 target) {
    if (target < n.now || target > LIMIT)
        return 0;
    for (;;) {
        Choice c = next();
        if (c.time > target)
            break;
        n.now = c.time;
        if (c.code >= MAX_JOBS) {
            int k = c.code - MAX_JOBS, side = k / NEIGHBORS;
            Neighbor &d = n.neighbors[side][k % NEIGHBORS];
            for (int i = 0; i < d.count; i++)
                loss(router_link(side), d.frames[i], ARP_TIMEOUT);
            d.count = 0;
            d.request = false;
            continue;
        }
        Job &j = n.jobs[c.code];
        // Start serialization, release the transmitter, then deliver after propagation.
        if (j.stage == 1) {
            event(START, j.link, j.frame);
            j.stage = 2;
            j.due = j.finish;
        } else if (j.stage == 2) {
            event(WIRE, j.link, j.frame);
            emit_wire(n.now, j.link, j.frame.b, j.frame.n);
            --n.links[j.link].occupied;
            j.stage = 3;
            j.due = j.arrival;
        } else {
            Frame arrived = j.frame;
            int link = j.link;
            j.stage = 0;
            event(ARRIVE, link, arrived);
            receive(link, arrived);
        }
    }
    n.now = target;
    return 1;
}
extern "C" u32 net_rx_id() {
    return n.last_rx_id;
}
extern "C" int net_background(int host, int count, int length) {
    if (host < 0 || host > 1 || count < 0 || count > 256 || length < 60 || length > MTU_FRAME)
        return -1;
    int accepted = 0;
    for (int i = 0; i < count; i++) {
        Frame f{};
        f.n = length;
        label(f);
        set_mac(f.b, host, true);
        set_mac(f.b + 6, host, false);
        put16(f.b + 12, 0x88b5);
        put32(f.b + 14, u32(i));
        event(BACKGROUND, host_link(host), f);
        if (enqueue(host_link(host), f))
            ++accepted;
    }
    return accepted;
}
extern "C" int net_demo_start(int length, int ttl, int background) {
    if (length < 0 || length > 1472 || ttl < 1 || ttl > 255 || n.model.enabled ||
        background < 0 || background > 256)
        return 0;
    Model &m = n.model;
    m.enabled = true;
    m.awaiting = true;
    m.background = background;
    m.ttl = ttl;
    m.length = length;
    m.reply_length = -1;
    m.received_length = -1;
    copy(m.message, buffer, length);
    model_send(0, 0);
    return 1;
}
extern "C" int net_demo_received() {
    if (!n.model.enabled || n.model.received_length < 0)
        return -1;
    copy(buffer, n.model.received, n.model.received_length);
    return n.model.received_length;
}
extern "C" int net_demo_result() {
    if (!n.model.replied)
        return -1;
    copy(buffer, n.model.reply, n.model.reply_length);
    return n.model.reply_length;
}
#if defined(__wasm__)
// freestanding support for compiler-generated aggregate copies
extern "C" void *memcpy(void *dst, const void *src, __SIZE_TYPE__ size) {
    volatile u8 *out = static_cast<u8 *>(dst);
    const u8 *in = static_cast<const u8 *>(src);
    for (__SIZE_TYPE__ i = 0; i < size; i++)
        out[i] = in[i];
    return dst;
}
extern "C" void *memset(void *dst, int value, __SIZE_TYPE__ size) {
    volatile u8 *out = static_cast<u8 *>(dst);
    for (__SIZE_TYPE__ i = 0; i < size; i++)
        out[i] = u8(value);
    return dst;
}
#endif
