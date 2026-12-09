---
title:     Nordic Tasks and Events
summary:   An introduction to TASKS, EVENTS, SHORTS and the PPI on Nordic nRF52 SoCs.
subjects:  [Nordic nRF52, Embedded Firmware, Bluetooth Low Energy, PPI]
posted:    2026-12-09
image:     /assets/images/nordic-tasks-and-events/ppi_interconnect.svg
published: true
---

This is an introduction to Nordic Semiconductor's nRF52 series of Bluetooth Low Energy
SoC (System on Chip) devices' usage of Tasks and Events.
The Nordic SoC Product Specification links are below.

- [nRF52832 Product Specification](https://docs.nordicsemi.com/r/bundle/ps_nrf52832/page/nrf52832_ps.html)
- [nRF52840 Product Specification](https://docs.nordicsemi.com/r/bundle/ps_nrf52840/page/keyfeatures_html5.html)

## TASKS

In embedded systems, the term 'task' almost always refers to an execution context.
Example: "Is this running in a task or an interrupt?"
Within the context of the Nordic nRF52 documentation the term TASKS has a completely different meaning.

TASKS are peripheral registers that, when written with value `1` or triggered by hardware
(see [SHORTS and PPI](#shorts-and-ppi) below), will cause a peripheral to take some action.
TASKS registers are write-only single-bit registers; reading a TASKS register will always return zero.
Writing a `0` to a TASKS register is not documented and therefore should be considered undefined behavior.

When writing a `1` to a Nordic peripheral TASK register some action will be taken.
For example: writing a `1` to the UARTE peripheral `TASKS_STARTRX` register will initiate
the UARTE peripheral to begin receiving data into its receive buffer.

In addition to writing a TASK register to trigger a peripheral to take a specific action,
a TASK can be triggered using an EVENT.

## EVENTS

An EVENT is a peripheral register used to indicate to the firmware or hardware that something has happened.
Nordic embraces the EVENT concept and then extends it for some spectacular performance.

An EVENT in its most familiar form is the source of a peripheral interrupt,
as on any other Cortex-M device. This might be the rising edge of a GPIO pin,
or a transmit or receive completion event, or any other peripheral interrupt requiring service.
Whether an EVENT generates an interrupt is controlled through the `INTENSET` and `INTENCLR` registers.
These are typical ARM peripheral interrupt enable/disable registers:

- Writing bits to the value `1` in the `INTENSET` register will enable the EVENT to generate interrupts.
- Writing bits to the value `1` in the `INTENCLR` register will disable the EVENT from generating interrupts.

These registers only control the interrupt. The EVENT itself still happens, and its EVENTS register is still set,
whether or not the interrupt is enabled. That is what allows SHORTS and the PPI, described below,
to respond to EVENTS without any interrupt or CPU involvement.

These registers can be read to determine the EVENT to interrupt enable state.
There is often an `INTEN` register which can be used to enable and disable the EVENT to interrupt mapping,
however it is not the preferred register to use.
The `INTENSET` and `INTENCLR` registers allow enable/disable without the software performing
a read/modify/write operation on the register.

Once the ISR has been entered the interrupt status is determined by reading each of the
EVENTS registers associated with the peripheral.
EVENTS registers are single purpose Booleans: their value is always `1` or `0`.
If set to `1` then the EVENT has been triggered and the EVENTS register must be set to `0`.
If the EVENTS register is `1`, and the EVENT is enabled to trigger an interrupt,
then the ISR will be called repeatedly until either the EVENTS register is cleared to `0`
or the interrupt for that EVENT is disabled.

When clearing any EVENT register the guidance found in the Nordic documentation must be followed.
It is worth reading the Interrupt clearing section of the Peripheral interface chapter on your own,
but I will quote the gist here:

> To avoid an interrupt reoccurring before a new event has come, the program should perform
> a read from one of the peripheral registers, for example, the event register that has been cleared,
> or the INTENCLR register that has been used to disable the interrupt.
>
> -- [nRF52832 Product Specification](https://docs.nordicsemi.com/bundle/ps_nrf52832/page/peripheral_interface.html), Peripheral interface, Interrupt clearing

## SHORTS and PPI

Nordic has added another dimension to the concept of EVENTS.
EVENTS can trigger peripheral TASKS directly without software intervention.
This can be accomplished using 2 different methods:

- SHORTS
- PPI, the Programmable Peripheral Interconnect

SHORTS are dedicated 'shortcuts' within a peripheral dedicated to connecting an EVENT to a TASK.
Some peripherals which exploit the EasyDMA double-buffering feature have dedicated shortcuts,
such as the UARTE `ENDRX_STARTRX` or the SPIM `END_START`, which restart the transfer
immediately after the previous buffer has filled or emptied.
The UARTE, TWIM, TWIS, SPIS and SPIM peripherals all have a `SHORTS` register which allows some EVENT to trigger a TASK.
Consider the power of this capability: using double-buffered DMA, a subsequent transaction is started
each time a transaction completes, without the latency of ISR handling.
The difficult part of hard real-time performance is now handled in hardware.
Firmware still has to supply the next buffer: once the `STARTED` event shows the current transfer is under way,
the buffer pointer can be updated, and it must be updated before the current transfer ends.
That is a much more relaxed deadline than restarting the transfer from an ISR.

The PPI allows for cross-peripheral EVENT to TASK hardware-based triggering without software intervention.
This is just as powerful as the peripheral shortcut approach but maps across all peripherals.

[![Nordic nRF52 PPI block diagram][nrf52-ppi]](/assets/images/nordic-tasks-and-events/ppi_interconnect.svg)

**Note: This image is from the
[nRF52832 Product Specification](https://docs.nordicsemi.com/r/bundle/ps_nrf52832/page/nrf52832_ps.html)**

Each PPI channel connects one EVENT, through its event end point (EEP), to up to two TASKS,
through its task end point (TEP) and fork task end point (FORK TEP).
Any EVENT from any peripheral can be routed to any TASK within the Nordic SoC,
and one EVENT can drive several channels, so it can trigger more than two TASKS.
The nRF52832 has 20 programmable channels, plus 12 channels pre-programmed in hardware.
The versatility and power of this topology is a work of art.
I think Nordic has set the bar in the Cortex M/R embedded world with this.

Consider this example:

- A timer-based comparator is used to start the acquisition of an ADC set of samples.
- The ADC performs the conversion and places the result in a destination buffer.
- Once the ADC has completed the conversion, a SPI master takes the result and transfers
  the data off to another device to get the ADC sample group.

Using TASKS, EVENTS and the PPI, this operation can be performed without waking up the Nordic Cortex-M4 processor.

The chaining of TASKS to EVENTS does not have to stop there.
Individual PPI channels are enabled and disabled by firmware through the `CHENSET` and `CHENCLR` registers.
PPI channel groups, however, are enabled and disabled through, wait for it ... TASKS:
`TASKS_CHG[n].EN` and `TASKS_CHG[n].DIS`. Those TASKS can themselves be triggered by EVENTS through the PPI.
In other words, based on EVENTS and without software intervention, the PPI routing can be changed.
A group can hold a single channel, so this works for individual channels too.

Think about what Nordic has done here. Think about why they do it.
In Bluetooth they are sending and receiving packets which require encryption and decryption.
They have TASKS and EVENTS dedicated to this purpose.
I imagine that they can perform so much of their radio and link layer IO without CPU intervention.
This is not just speculation: the 12 pre-programmed PPI channels connect TIMER0 and RTC0
to the RADIO, and the RADIO `READY` and `ADDRESS` events to the CCM encryption tasks
`TASKS_KSGEN` and `TASKS_CRYPT`.
And these structures are flexible. As their design evolves and the Bluetooth specification grows with features,
they can accommodate these without hardware changes – or at least better than most designs.

[nrf52-ppi]: /assets/images/nordic-tasks-and-events/ppi_interconnect.svg "Nordic nRF52 PPI"
