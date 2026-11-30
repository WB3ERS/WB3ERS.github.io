---
title:     Building the K6JCA Directional Coupler
summary:   My build of the HF Tandem directional coupler described by K6JCA.
subjects:  [Directional Couplers, Test Equipment, K6JCA]
posted:    2026-07-24
image:     /assets/images/k6jca-directional-coupler/directional_coupler_built.jpg
published: false
---

I built the [K6JCA "Tandem" Directional Coupler](https://k6jca.blogspot.com/2015/01/building-hf-directional-coupler.html).

## The K6JCA design

![Schematic of the tandem directional coupler][directional-coupler-schematic]

**Note: This image has been copied from the K6JCA web site and modified.**

The `REF` port on the original image is changed to `REV`. No doubt, `REF` is meant to indicate
reflected signal. To me, that is easy to confuse with 'reference' signal. I renamed it to
indicate the reverse signal.

I added dots for the transformer winding polarities. If you dig into the K6JCA Tandem coupler discussion,
you will find that his markings are the opposite of mine. What is important is that consistency be
maintained once polarity is decided.

- [Building an HF Directional Coupler](https://k6jca.blogspot.com/2015/01/building-hf-directional-coupler.html),
- [Notes on Directional Couplers for HF](https://k6jca.blogspot.com/2015/01/notes-on-directional-couplers-for-hf.html).

In the Tandem Match, the through transformer samples the line current
and a second transformer samples the line voltage.

- Each transformer has a 16-turn secondary on a type 43 ferrite core.
  - The single-turn primary is a straight piece of coax through the core.
  - Sixteen turns gives a coupling factor of 20·log₁₀(16) ≈ 24 dB.
- The K6JCA shield of each coax piece is grounded at one end.
  - In my implementation the ground shield is removed.
- A grounded divider separates the two transformers inside the case.
  - In my implementation there is no shield partition.
- The K6JCA directivity goal is 40 dB or better from 1 to 30 MHz.
  - Poor directivity results in forward power leaking into the reverse coupled port.
  - For well matched loads, poor directivity results in SWR measurement errors.

## My build

My implementation of the K6JCA Tandem Coupler is shown in the picture below.

![My directional coupler build, inside its case][directional-coupler-built]

The difficult parts of building this coupler are:
- Maintaining the winding polarity.
- Winding single strand number 14 copper wire.
- Stripping enamel coated copper wire.

### Maintaining Winding Polarity

[![Toroid winding showing the currents I and Is, the primary field Bp, and a 16-turn secondary][toroid-winding]](/assets/images/k6jca-directional-coupler/toroid_winding.svg)
[![The same winding cut and straightened along the X axis][linear-winding]](/assets/images/k6jca-directional-coupler/linear_winding.svg)
{: .side-by-side}

When I did my original build, I was right-hand-ruling myself to death.
Thumb, fingers, toroid, windings, in, out, clockwise, counter-clockwise, B field, I current direction.

While writing this post, I am leaning on Claude for these winding illustrations. I wish I had Claude back then.
I am just going to leave our conversation, slightly edited, right here. I think it illustrates the problem best
in (almost) raw form. And, I'm being a little bit lazy.

**Question:** Based on the linear unrolled image, and to be right hand rule consistent,
should the current induced by Bₚ, Iₛ, flow into start and out of end?

**Answer:** No, the arrows are right as drawn: **Iₛ goes into "end" and out of "start."**
Your right-hand rule reading is also correct, but it answers a different question.

**What the right-hand rule gives:** it tells you which current *produces* a given Bₚ.
In the straight drawing, current from start to end goes up the right side,
left over the top and down the left side.
Curl your right fingers that way and your thumb points toward +X, along **Bₚ**.
So current into "start" would *add to* the Bₚ shown.

**What the induced current does:** the Bₚ in the drawing comes from the primary current I.
By Lenz's law, Iₛ opposes the change I makes in the core, so its own field, Bₛ, points toward −X.
Apply the right-hand rule to *Bₛ*, with your thumb toward −X, and the current runs from end to start,
which is what is drawn.

| Current direction      | Its field in the core | What it would be          |
| ---------------------- | --------------------- | ------------------------- |
| Into start, out of end | +X, adds to Bₚ        | A current that creates Bₚ |
| Into end, out of start | −X, opposes Bₚ        | The induced current Iₛ    |

**A check without Lenz's law:** in an ideal transformer, the ampere-turns must nearly cancel:

1 × I − 16 × Iₛ ≈ 0.

So Iₛ must oppose I in the core, which also gives Iₛ = I/16.

If Iₛ aided I, the two would add and drive the core flux up instead of canceling it.

**One thing readers may trip on:** **Bₚ** here means the field made by I alone.
The net field in a working core is much smaller, because Iₛ cancels most of it.
The second, opposite arrow labeled **Bₛ** makes the right-hand rule visibly consistent for both currents.

### Stripping Enamel Coated Wire

Of all the methods I tried, a utility knife worked the best. It is a difficult and tedious task.
Stripping the enamel also leaves the wire more brittle.

## Performance Results

The performance of the Tandem Directional Coupler exceeded my expectations.

Given the following:

- The trouble I had winding the cores.
- My confusion over winding polarity.
- My lack of following the K6JCA shielding recommendations.

I was shocked at how well this directional coupler worked.

### Forward Insertion Loss

#### Setup

- The coupler `IN`  port is connected to VNA `Port 1`.
- The coupler `OUT` port is connected to VNA `Port 2`.
- The coupler `REV` port is connected to a 50 ohm load.
- The coupler `FWD` port is connected to a 50 ohm load.

#### Results

A plot is not shown for forward insertion loss. All values are 0.1 dB or less on
the calibrated VNA.

### Reverse Isolation

#### Setup

- The coupler `IN`  port is connected to VNA `Port 1`.
- The coupler `OUT` port is connected to a 50 ohm load.
- The coupler `REV` port is connected to VNA `Port 2`.
- The coupler `FWD` port is connected to a 50 ohm load.

#### Results

![Network analyzer plot of reverse coupled S21, FWD and OUT terminated in 50 ohms][directional-coupler-rev-s21-term-50ohm]

| Frequency | Measured Reverse Isolation | Actual Reverse Isolation |
| --------: | -------------------------: | -----------------------: |
|  1.90 MHz |                    61.3 dB |                  37.3 dB |
|  3.60 MHz |                    81.4 dB |                  57.4 dB |
|  7.10 MHz |                    65.3 dB |                  41.3 dB |
|  14.1 MHz |                    55.7 dB |                  31.7 dB |
|  21.1 MHz |                    52.0 dB |                  28.0 dB |
|  28.1 MHz |                    49.1 dB |                  25.1 dB |
|  33.2 MHz |                    47.4 dB |                  23.4 dB |

Actual Reverse Isolation is the measured value minus the 24 dB coupling factor.

The 40 dB goal is met at 3.6 and 7.1 MHz; isolation falls to 25.1 dB at 28.1 MHz.
I did not use the recommended shielding.

### Reverse Measurements

#### Setup

- The coupler `IN`  port is connected to VNA `Port 1`.
- The coupler `OUT` port is connected to a fixed attenuator, open circuit.
- The coupler `REV` port is connected to VNA `Port 2`.
- The coupler `FWD` port is connected to a 50 ohm load.

The idea here is that the VNA forward signal is attenuated then reflected back by
the open circuit, then attenuated again, routed back through the `REV` port of the
coupler and measured by VNA `Port 2` as the `S21` signal.

#### Results

![REV Coupled S21, OUT: 3 dB open pad][directional-coupler-rev-s21-term-3db]
![REV Coupled S21, OUT: 6 dB open pad][directional-coupler-rev-s21-term-6db]
{: .side-by-side}

<table class="numeric">
<thead>
<tr><th rowspan="2">Frequency</th><th colspan="3" scope="colgroup">3 dB Pad</th><th colspan="3" scope="colgroup">6 dB Pad</th></tr>
<tr><th>Measured</th><th>Ret. Loss</th><th>Error</th><th>Measured</th><th>Ret. Loss</th><th>Error</th></tr>
</thead>
<tbody>
<tr><td>1.90 MHz</td><td> 30.9 dB</td><td> 6.87 dB</td><td> 0.87 dB</td><td> 37.1 dB</td><td> 13.1 dB</td><td> 1.09 dB</td></tr>
<tr><td>3.60 MHz</td><td> 30.9 dB</td><td> 6.91 dB</td><td> 0.91 dB</td><td> 37.2 dB</td><td> 13.2 dB</td><td> 1.20 dB</td></tr>
<tr><td>7.10 MHz</td><td> 30.9 dB</td><td> 6.92 dB</td><td> 0.92 dB</td><td> 37.1 dB</td><td> 13.1 dB</td><td> 1.10 dB</td></tr>
<tr><td>14.1 MHz</td><td> 30.7 dB</td><td> 6.70 dB</td><td> 0.70 dB</td><td> 36.7 dB</td><td> 12.7 dB</td><td> 0.74 dB</td></tr>
<tr><td>21.1 MHz</td><td> 30.3 dB</td><td> 6.34 dB</td><td> 0.34 dB</td><td> 36.2 dB</td><td> 12.2 dB</td><td> 0.18 dB</td></tr>
<tr><td>28.1 MHz</td><td> 29.9 dB</td><td> 5.95 dB</td><td>-0.05 dB</td><td> 35.5 dB</td><td> 11.5 dB</td><td>-0.50 dB</td></tr>
<tr><td>33.2 MHz</td><td> 29.6 dB</td><td> 5.57 dB</td><td>-0.43 dB</td><td> 35.0 dB</td><td> 11.0 dB</td><td>-1.01 dB</td></tr>
</tbody>
</table>

Return loss is the measured value minus the 24 dB coupling factor. An ideal open pad returns
twice its attenuation, 6 dB or 12 dB, and Error is the difference.

### 40m Vertical Antenna Return Loss Measurement

#### Setup

- The coupler `IN`  port is connected to VNA `Port 1`.
- The coupler `OUT` port is connected to my 40m vertical antenna.
- The coupler `REV` port is connected to VNA `Port 2`.
- The coupler `FWD` port is connected to a 50 ohm load.

#### Results

![REV Coupled S21, OUT: 40m vertical antenna][directional-coupler-40m-vertical]

| Frequency | Measured Return Loss | Actual Return Loss |
| --------: | -------------------: | -----------------: |
|  1.90 MHz |              24.6 dB |            0.61 dB |
|  3.60 MHz |              24.9 dB |            0.94 dB |
|  7.10 MHz |              41.6 dB |            17.6 dB |
|  14.1 MHz |              26.0 dB |            2.02 dB |
|  21.1 MHz |              34.1 dB |            10.1 dB |
|  28.1 MHz |              26.1 dB |            2.13 dB |
|  33.2 MHz |              34.9 dB |            10.9 dB |

Actual Return Loss is the measured value minus 24 dB, with no correction for the errors above.

This illustrates real-world results when connected to an actual antenna.
As you can see, the 40m quarter-wave vertical, with seven quarter-wave radials,
has good return loss nulls at 7.1 MHz and 21.1 MHz.

## Future Work

So what can this device be used for?

1. The obvious use case: The directional coupler forms the basis for SWR meters.
   SWR can be directly calculated from return loss.

   In addition, real and imaginary impedance can be calculated by comparing the
   amplitude and phase of the `FWD` and `REV` path signals, improving upon the SWR meter
   concept.

2. Automated Antenna Tuner.

   When I was looking for information on the operation and construction of the directional coupler,
   in my opinion, the [K6JCA](https://k6jca.blogspot.com/) site has the most insightful information.
   It also turns out, K6JCA has already built the [Automated Antenna Tuner](https://k6jca.blogspot.com/search/label/Antenna%20Tuner%3A%20Automatic%20%28Auto-tuner%29).

   **HOW COOL IS THAT?**

3. Magnetic Loop Antenna Tuner

   This was my target application. However, this coupler is large and bulky.
   I think better performance can be achieved using smaller cores with tighter windings,
   laid out on a circuit board.

   The MagLoop antenna should not be tuned with full power applied.
   Until tuned, the MagLoop presents a terrible load.

   Therefore, the MagLoop tuner should be tuned using a frequency source other than
   the rig's transmitter, using several milliwatts of power, and the frequency can be obtained
   using a [HamLib](https://hamlib.github.io/) client.

   This will be its own topic, hopefully this winter.

This is a first attempt, and I will keep the device around, even if it never gets used.

Note that [K6JCA's analysis](https://k6jca.blogspot.com/2018/02/tandem-match-transformers-and.html)
shows that the voltage-sense transformer core can overheat, depending on its size, the power,
and the SWR. I have not calculated or tested the power limit of my build.


[directional-coupler-schematic]:          /assets/images/k6jca-directional-coupler/directional_coupler_schematic.png          "Tandem Directional Coupler Schematic"
[directional-coupler-built]:              /assets/images/k6jca-directional-coupler/directional_coupler_built.jpg              "My K6JCA built Directional Coupler"
[directional-coupler-fwd-s21]:            /assets/images/k6jca-directional-coupler/directional_coupler_fwd_s21.jpg            "FWD Coupled S21, REV and OUT: 50 ohms"
[directional-coupler-rev-s21-term-50ohm]: /assets/images/k6jca-directional-coupler/directional_coupler_rev_s21_term_50ohm.jpg "REV Coupled S21, FWD and OUT: 50 ohms"
[directional-coupler-rev-s21-term-3db]:   /assets/images/k6jca-directional-coupler/directional_coupler_rev_s21_term_3db.jpg   "REV Coupled S21, OUT: 3 dB open pad"
[directional-coupler-rev-s21-term-6db]:   /assets/images/k6jca-directional-coupler/directional_coupler_rev_s21_term_6db.jpg   "REV Coupled S21, OUT: 6 dB open pad"
[directional-coupler-40m-vertical]:       /assets/images/k6jca-directional-coupler/directional_coupler_40m_vertical.jpg       "REV Coupled S21, OUT: 40m vertical antenna"
[toroid-winding]:                         /assets/images/k6jca-directional-coupler/toroid_winding.svg                         "Toroid winding polarity"
[linear-winding]:                         /assets/images/k6jca-directional-coupler/linear_winding.svg                         "Straightened toroid winding"
