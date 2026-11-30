---
title:     Building A Magnetic Loop Antenna
summary:   My homebrew Magnetic Loop Antenna, a work in progress.
subjects:  [Antennas, Magnetic Loop, Vacuum Variable Capacitor, Stepper Motor]
posted:    2026-11-30
image:     /assets/images/mag_loop_antenna/mag_loop_antenna.jpeg
published: true
---

## Magnetic Loop Antennas

The [VK3CPU Magnetic Loop Calculator](https://miguelvaca.github.io/vk3cpu/magloop.html)
is my favorite web page for calculating magnetic loop operating parameters.
It is very interactive and versatile.

## My Antenna Implementation, Getting Started

### Material List

- 10 feet of semi-rigid copper tubing.
-  3 feet of semi-rigid copper tubing.
- A vacuum variable capacitor, 5 pF to 100 pF.
- Some PVC pipe.
- A bunch of wire ties.

### Building it

The internet says that the inner coil should be approximately 1/3 the diameter of the
large loop. The ratio of the areas of the loops should provide a step up in impedance
to match the 50 ohm feed point of the small loop.

Note in the [Antenna findings](#antenna-findings) section that the small coupling loop
is likely be too large; a diameter ratio nearer 1/4 is suggested.

The result is the magnificent mechanical artistry shown below:

![Magnetic Loop Antenna][magloop-antenna-built]

Measuring the driving point impedance, S11, of the loop is:

![Magnetic Loop Antenna, Measured S11][magloop-antenna-s11]

As the variable capacitor is adjusted, the resonant frequency changes, as expected.
Note that the bandwidth at resonance is very narrow. Each VNA frequency division is 50 kHz.

In my opinion, without an automatic antenna tuner, this antenna is awkward to use.
Internet commentary goes something like this:

"While listening to your receiver noise level, adjust the capacitor until you hear a peak
in receiver noise level. Use your S-meter to assist."

## My Antenna Implementation, Next Steps

1. Use a stepper motor under MCU control to set the variable capacitor value.

   ![Vacuum Variable Capacitor with Stepper Motor Control][stepper-motor-control]

2. Sweep the antenna across the range of the stepper motor controlled variable capacitor.

   This will create a look up table. Since the antenna is narrow band, and MCU memory is cheap,
   I think that a resonant frequency per stepper motor position is realistic.

   I have yet to investigate this, but cannibalizing a [nanoVNA](https://nanovna.com/)
   for this project seems like a possibility.

3. Using [Hamlib](https://hamlib.github.io/) to monitor the rig frequency.

   Using Hamlib to keep track of the rig VFO setting, the antenna controller
   can be commanded to set the variable capacitor value.

   The capacitor value is determined using the lookup table acquired during step 2.

4. Fine Tuning

   Given that the antenna characteristics might change during operation,
   fine tuning could be performed once the frequency location has settled.

## Claude Feasibility assessment

This section was written by Claude, an AI assistant, after reviewing the plan above.

The plan is feasible. The tuning resolution, lookup table, and Hamlib link look easy.
The hard parts are RF voltage at the motor, position repeatability, and a sensor for fine tuning.

The numbers assume a 10 foot loop of 5/8 to 7/8 inch copper tubing, or are read by eye from
the S11 photo, which may not have been calibrated (the analyzer shows `C?`).
They are estimates, not measurements.

### Step 1, stepper control: feasible, but change the coupling

- **Voltage:** The photo shows a metal shaft coupler.
  At 100 W, expect roughly 3 to 4 kV peak across the capacitor at the present apparent Q,
  and up to 8 to 9 kV with copper losses only.
  Both capacitor ends are hot, so an insulating shaft long enough to isolate the motor is needed.
- **Resolution:** On 20 m the sensitivity is about 130 kHz/pF.
  If the capacitor takes 15 turns (to be checked), a full step is about 4 kHz on 20 m and 35 kHz on 10 m.
  Microstepping is needed on the upper bands. Backlash will probably set the limit.
- **Homing:** A stepper does not know its position at power-up.
  Add a home switch and soft limits, since overrunning the end can damage the capacitor.
- **Noise:** The motor driver and switching supply will probably raise the receive noise.
  Disable the driver after each move if the capacitor holds its position.

### Step 2, lookup table: feasible, and probably simpler

- **Size:** 3,000 full steps at 4 bytes each is 12 KB.
  However, 1/f² is linear in capacitance. If the capacitance is nearly linear in shaft turns
  (to be checked), 20 to 50 points with interpolation may do.
- **Repeatability:** Always approach from the same direction, to take out backlash.
- **nanoVNA:** There is no need to cannibalize one to build the table.
  A PC can read it over USB while commanding the stepper.
  A permanently connected one needs a relay and a transmit interlock, or RF could destroy it.
- **Coverage:** Expect about 10 to 30 MHz.
  The 30 m band sits right at the 100 pF end, and stray capacitance sets the top.

### Step 3, Hamlib: feasible

- **Connection:** Run `rigctld` on a PC and have the MCU poll the frequency over TCP.
  The board in the photo looks like an ESP32, which can do that over Wi-Fi.
- **Speed:** The 20 m band is only about 3 pF, under half a turn at 15 turns, so tracking should keep up.
- **Split:** Tune to the transmit frequency before transmitting.
  A 5 kHz split matters at these bandwidths.
- **Interlock:** Use a hardware PTT line to block motor movement while transmitting at operating power,
  since polling is too slow. Allow movement during transmit only in a low-power tune mode (see step 4).

### Step 4, fine tuning: feasible, but it needs a sensor

- **Receive:** Hamlib can read signal strength on many rigs, so the controller could automate
  peaking the receiver noise without transmitting.
- **Transmit:** The [K6JCA coupler](/projects/k6jca-directional-coupler/) could supply forward and
  reflected power, using a low-power carrier. The motor moves during this carrier,
  so it must run in the low-power tune mode described in step 3.

### Suggested order

Build step 1, then step 2 with a PC, then step 3, then step 4.

### Antenna findings {#antenna-findings}

- **Match:** The marker reads 34.6 − j20.5 Ω and −10.6 dB at 14.023 MHz, about 1.8:1 SWR.
- **Coupling loop too large:** The Smith chart circle suggests overcoupling by about 1.8 times.
  Its offset matches the small loop's own inductance, roughly 55 Ω of reactance.
  That favors a diameter ratio nearer 0.25 than the present 0.30, and smaller still if losses drop.
- **Loss:** The dip is roughly 130 kHz wide at −3 dB return loss,
  which implies a Q near 280 and about 10% efficiency.
  Copper losses alone predict a Q near 1,600 and about 60% efficiency, which is a ceiling.
  Check the capacitor clamps, then remeasure outdoors, away from the car and garage door.
- **Bandwidth:** Reducing that loss would narrow the 2:1 SWR bandwidth, now about 24 kHz.
  The limit is about 6 kHz, with copper losses only and a perfect match.
  A real antenna will land somewhere in between, which makes the case for an automatic tuner stronger.

### Safety

- The capacitor carries kilovolts while transmitting. Do not touch the loop, the capacitor,
  or anything conductive attached to them.
- Keep people away from the loop while transmitting.

[magloop-antenna-built]:  /assets/images/mag_loop_antenna/mag_loop_antenna.jpeg       "Magnetic Loop Antenna"
[magloop-antenna-s11]:    /assets/images/mag_loop_antenna/mag_loop_s11.jpeg           "Magnetic Loop Antenna, Measured S11"
[stepper-motor-control]:  /assets/images/mag_loop_antenna/stepper_motor_control.jpeg  "Vacuum Variable Capacitor with Stepper Motor Control"
