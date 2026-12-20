# Plan: "Build a circuit" sandbox

A follow-up to the parts library: drag registry parts onto a breadboard, wire them up, and see whether the circuit would work.

## Scope (v1)

- **One 3D breadboard** (the registry `breadboard` model) on a snap grid at 2.54 mm pitch. Its connectivity (rows of five, the centre channel, the power rails) is modelled as a netlist, not geometry.
- **A tray** with every registry part. Drag to place. Parts snap pin by pin to holes, using the procedural pin tags (`userData.pin`) and, for GLB parts, calibrated `Header.from/to`.
- **Jumper wires**: click a hole, then another. Each wire is a tube along a Catmull-Rom curve that lifts off the board, coloured by net.
- **A board block** (Uno, Nano or ESP32) at the edge, exposing its registry pinout as connectable holes.

## Checks (a rule engine, not SPICE)

Each rule reads the netlist plus registry data:

- **LED without a series resistor** between a GPIO net and GND. Error, with the current formula shown.
- **Polarity**: LED anode or cathode reversed, or an electrolytic capacitor reversed. Warning.
- **5 V into a 3.3 V board** (ESP32, Pi): a net that joins a 5 V source to a 3.3 V-only pin. Error.
- **Motor or relay coil on a bare GPIO**: an inductive load with no transistor or driver. Error, with a link to `bc547`.
- **Floating input**: a button on a pin with no pull-up/down, with `INPUT_PULLUP` suggested.
- **Short**: VCC net equals GND net. Error.

Results appear in a "scope" panel styled like the chapter 05 HUD, and the offending holes glow copper.

## Output

- **Generated sketch**: from the placed parts and their registry `code` samples, assemble a starter `setup()`/`loop()` using the actual pin numbers. Copy and download as a `.ino` file.
- **Shareable state** in the URL (compressed netlist), the same way compare uses `?a=&b=`.

## Data changes needed

- `Pin.kind`: `power | ground | digital | analog | pwm | passive`, plus `Pin.voltage` (`3.3 | 5 | null`), to drive the rules.
- Calibrated `Header.from/to` for every GLB board (Uno, Nano, ESP32, Pi Zero). Today these are guessed or omitted. A dev overlay (`?pins`) to place them visually.

## Milestones

1. Netlist model, breadboard connectivity, unit tests for each rule.
2. 3D placement and snapping. Wires.
3. Rule panel and highlights.
4. Sketch generation and share links.
5. Mobile: tap-to-place and tap-to-wire, with a 2D top-down fallback.
