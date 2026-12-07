// M4 two-LAN teaching network. All time values are integer microseconds.
#pragma once
using u8 = unsigned char;
using u16 = unsigned short;
using u32 = unsigned int;
extern "C" {
void emit_event(u32 time, u32 kind, u32 link, u32 length, u32 reason, u32 id, u32 parent);
void emit_wire(u32 time, u32 link, const u8 *frame, u32 length);
void net_init(u32 kbps, u32 delay, u32 capacity, u32 drop_nth);
u8 *net_buffer();
int net_send(int host, int length);
int net_rx(int host);
int net_advance(u32 target);
u32 net_now();
u32 net_next();
int net_demo_start(int length, int ttl, int background);
int net_background(int host, int count, int length);
u32 net_rx_id();
int net_demo_received(); // B actually received and verified the UDP payload
int net_demo_result();   // -1 until reply, else byte count in net_buffer()
}
