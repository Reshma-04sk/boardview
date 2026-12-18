# Changelog and project notes

## Unreleased

### Placeholder models (all six)

Every component currently uses a placeholder model built in Blender (`scripts/blender/build_placeholders.py`). No licensed third-party model has been added yet. The placeholders are simple boxes and cylinders, not accurate reproductions of the parts.

- `esp32-devkit`
- `arduino-uno`
- `mpu6050`
- `ds18b20`
- `led-photodiode`
- `rc-set`

A downloaded Raspberry Pi Camera v2.1 model (`raspberry_pi_cam_v2.1.glb`, CC-BY-4.0, by F2A on Sketchfab) was reviewed but not used. It is not one of the six starting components, and it is 17 MB, so it needs compressing before use. If you want it added as a component, say so and I will add its attribution to `public/models/LICENSES.md`.

### Pin values still null

Values are included only when they were confirmed against a datasheet. Everything else is `null` and must be checked before publishing.

- `esp32-devkit`: `VDD33` has a verified range (3.0 to 3.6 V) but no pin number. Only one pin is listed. TODO: add the other pins (GPIO, EN, etc.) from the ESP32-WROOM-32 datasheet, with their pin numbers and voltage ranges.
- `arduino-uno`: `5V` and `VIN` have verified ranges but no pin numbers. TODO: add the digital and analog pins, with ranges taken from the ATmega328P datasheet and the Arduino Uno Rev3 schematic.
- `mpu6050`: `VDD` range is verified (2.375 to 3.46 V) but its pin number is not. `VLOGIC` (pin 8) has a verified minimum (1.71 V) but no verified maximum. The maximum is "VDD", so it is left null. TODO: add the remaining pins (SCL, SDA, AD0, INT, FSYNC, and so on) from the MPU-6000/6050 datasheet.
- `ds18b20`: all pins are listed with verified pin numbers and the VDD range. The GND and DQ voltage ranges are `null`, since the datasheet gives no fixed range for them. TODO: confirm whether DQ needs a range entry.
- `led-photodiode`: no pins listed. TODO: choose the exact LED and photodiode part numbers, then add their datasheet values.
- `rc-set`: no pins listed. Resistor and capacitor ratings depend on the specific part. TODO: pick the part numbers and add their rated values.

### Choices made where the brief was silent

- Pin `number` can be `null` for pins that have no fixed number on the board or package (for example, the 5V and VIN pins on the Arduino). Numbered pins use their datasheet number.
- Each pin has an `anchor` position for its 3D marker and leader line. The brief did not include this field, so it was added.
- TypeScript is pinned to 5.9 because `typescript-eslint` does not yet support TypeScript 7.
- Linting uses ESLint instead of the oxlint that the Vite template came with, to match the brief.
- The explode animation uses a simple per-frame approach toward the target (no GSAP).
- The 3D viewer is loaded in a separate chunk, so the first paint does not wait for three.js.
- Shadows are off across the scene, which also satisfies the mobile requirement.
- Projects use an empty `src/data/projects.json` until real entries are added. Cards appear only when they have a link or a result and no `[ADD]` text.
- Personal details (name, title, email, intro) are in `src/data/site.ts` and still contain placeholders.
