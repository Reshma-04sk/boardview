<div align="center">

<a href="https://boardview-gray.vercel.app"><img src="docs/images/hero.jpg" alt="SILICON hero: a 3D Raspberry Pi Zero floating above the wordmark" width="100%"></a>

# SILICON /

**Every system starts as a pin.**<br>
A scroll-driven 3D story that assembles a working IoT system from real electronics, one chapter at a time.

### [▶ Open the live site](https://boardview-gray.vercel.app) · [Browse 32 parts in 3D](https://boardview-gray.vercel.app/explore) · [Compare two boards](https://boardview-gray.vercel.app/explore/compare)

![Next.js 16](https://img.shields.io/badge/Next.js-16-07090A?style=flat-square&logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-07090A?style=flat-square&logo=react)
![Three.js](https://img.shields.io/badge/Three.js-R3F-07090A?style=flat-square&logo=threedotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-07090A?style=flat-square&logo=typescript)
![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-07090A?style=flat-square&logo=greensock)

</div>

## 1. General description

Datasheets are precise but flat. SILICON puts the same information on a workbench you can scroll through: take a Pi Zero apart, watch an HC-SR04 measure a wall, follow the current down each jumper wire, then switch the whole build on.

It is also a reference. Every part has its own page with a 3D model, pinout, specs, a typical circuit and code to copy.

## 2. Features

<table>
<tr>
<td width="50%"><img src="docs/images/teardown.jpg" alt="Exploded Raspberry Pi Zero with numbered callouts"><br><b>Teardown.</b> An x-ray plane sweeps a Pi Zero, then its parts lift off with callouts.</td>
<td width="50%"><img src="docs/images/senses.jpg" alt="Sensors on a breadboard with live readouts"><br><b>Senses.</b> Scrolling moves a wall; sonar rings bounce off it and the readout computes the distance.</td>
</tr>
<tr>
<td><img src="docs/images/wiring.jpg" alt="Jumper wires between a breadboard and an Arduino Uno"><br><b>Wiring.</b> Jumpers draw themselves in netlist order. When the circuit closes, current flows.</td>
<td><img src="docs/images/talk.jpg" alt="Five radios sending packets to a gateway beside a spectrum chart"><br><b>Talk.</b> Five radios, one ESP32 gateway and a log-frequency map of where each one lives.</td>
</tr>
<tr>
<td><img src="docs/images/power-on.jpg" alt="The finished build with its LEDs lit"><br><b>Power On.</b> The finished build lights up, LED by LED.</td>
<td><img src="docs/images/inspect.jpg" alt="Inspect page for the Arduino Uno with specs and pinout"><br><b>Inspect.</b> Orbit, explode, hover a pin, copy the code.</td>
</tr>
</table>

<p align="center">
<img src="docs/images/phone-hero.jpg" alt="Hero on a phone" width="30%">
<img src="docs/images/phone-teardown.jpg" alt="Teardown chapter on a phone" width="30%">
<img src="docs/images/phone-wiring.jpg" alt="Wiring chapter on a phone" width="30%">
</p>

## 3. Pin configuration

| Pin | Chapter      | What happens                                             |
| :-: | ------------ | -------------------------------------------------------- |
| 01  | Silicon      | A Pi Zero rises out of the dark                          |
| 02  | The Brains   | Four boards on a turntable: computer or microcontroller? |
| 03  | Teardown     | X-ray scan, then an exploded view                        |
| 04  | Senses       | Temperature, light, motion and distance                  |
| 05  | Motion       | Scroll drives a servo and its live PWM trace             |
| 06  | Wiring       | Sensor to breadboard to Uno to Pi                        |
| 07  | Talk         | RFID, LoRa, GPS, Bluetooth and 2.4 GHz                   |
| 08  | Fundamentals | R, C, BJT, 555, op-amp and 7805, each with its law       |
| 09  | Projects     | Four build sheets made from the parts above              |
| 10  | Power On     | Everything, live                                         |

## 4. Block diagram

```mermaid
flowchart LR
  S[Scroll position] --> B[Beat<br>0 to 9]
  B --> C[Camera path]
  B --> T[3D stations]
  B --> D[DOM readouts]
  R[(Parts registry<br>32 parts)] --> T
  R --> D
  R --> E[Library, inspect<br>and compare pages]
```

One number, the **beat**, drives everything, so the 3D scene and the readouts cannot disagree. Chapters are server-rendered HTML first: the page reads and indexes without WebGL.

## 5. Characteristics

| Parameter                          | Value                               | Conditions                                   |
| ---------------------------------- | ----------------------------------- | -------------------------------------------- |
| Lighthouse performance             | 93 desktop / 63 mobile              | Median of 5 local runs, 22 Dec 2026          |
| Accessibility, best practices, SEO | 100 / 100 / 100                     | Same runs                                    |
| 3D models                          | 12 GLBs, 48 MB compressed to 4.6 MB | meshopt and WebP                             |
| Models built in code               | 20 parts                            | Procedural Three.js, real millimetre sizes   |
| Automated tests                    | 23 unit, 20 browser                 | Browser tests run at desktop and phone sizes |

**Engineering notes**

- Chapters mount only as you approach them, and their shaders compile in the background first, so scrolling does not hitch.
- Hardware figures carry sources. Any that could not be checked against an official datasheet are marked † on the site.
- Reduced-motion, keyboard and no-WebGL visitors get a complete page too.

## 6. Typical application

```bash
git clone https://github.com/Reshma-04sk/boardview.git
cd boardview
npm install
npm run dev      # http://localhost:3000
```

`npm test` runs the unit tests and `npm run e2e` the browser tests (needs Chrome installed). Set `E2E_BASE_URL` to run them against a deployed site.

## 7. Related documents

- [Architecture and developer guide](docs/ARCHITECTURE.md): how it fits together, adding a part, deploying
- [Design brief](docs/BRIEF.md)
- [Changelog](CHANGELOG.md)
- [Next up: a build-a-circuit sandbox](docs/SANDBOX-PLAN.md)

## 8. Credits

Designed and built by [**@Reshma-04sk**](https://github.com/Reshma-04sk), Electronics & Communication Engineering.

The 12 downloaded models are CC BY 4.0 work by their Sketchfab authors, credited in [LICENSES.md](public/models/LICENSES.md) and on the site.
