#ifndef COURSE_MACHINE_M2_BOARD_H
#define COURSE_MACHINE_M2_BOARD_H
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif
void board_reset(uint32_t role);
uint8_t *board_ram(void), *board_rom(void), *board_transfer(void);
void board_rom_length(uint32_t bytes);
uint32_t board_set_input(uint32_t bytes), board_step(uint32_t slots), board_receive(uint32_t bytes);
uint32_t board_take_tx(void), board_take_report(void);
const void *board_take_log(void); /* Six uint32_t: kind,value,pc,mode,tickLow,tickHigh. */
uint32_t board_pc(void), board_mode(void), board_register(uint32_t index), board_csr(uint32_t address);
uint32_t board_ticks_low(void), board_ticks_high(void), board_lost_logs(void), board_device_drops(void);
#ifdef __cplusplus
}
#endif
#endif
