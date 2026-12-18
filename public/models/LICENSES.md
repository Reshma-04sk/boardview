# Model licenses

Every GLB in this folder is listed here with its source and license.

| File | Component | Source | License | Status |
| --- | --- | --- | --- | --- |
| `esp32-devkit.glb` | ESP32 Dev Board | Built in Blender for this project (`scripts/blender/build_placeholders.py`) | Original work, no third-party source | Placeholder |
| `arduino-uno.glb` | Arduino Uno Rev3 | Built in Blender for this project | Original work, no third-party source | Placeholder |
| `mpu6050.glb` | MPU-6050 6-Axis IMU | Built in Blender for this project | Original work, no third-party source | Placeholder |
| `ds18b20.glb` | DS18B20 Digital Thermometer | Built in Blender for this project | Original work, no third-party source | Placeholder |
| `led-photodiode.glb` | LED with Photodiode | Built in Blender for this project | Original work, no third-party source | Placeholder |
| `rc-set.glb` | Resistor and Capacitor Set | Built in Blender for this project | Original work, no third-party source | Placeholder |

## Process for adding a model

1. Find a model whose license allows reuse, such as CC0 or CC-BY. Record its author, source URL, and license here before you add the file.
2. For CC-BY, include the attribution line in the site footer or the component panel.
3. Compress the file with `npm run models:compress`. The total budget is 5 MB.
4. If no licensed model fits, build a placeholder in Blender with `scripts/blender/build_placeholders.py`, set `"placeholder": true` in the component JSON, and mark it "Placeholder" in this table.
