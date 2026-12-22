/**
 * Procedural parts: clean, stylised Three.js models for components that have no
 * GLB. Everything is built in millimetres at real size, then scaled by 0.1 so
 * one world unit is 10 mm, the same scale as the GLBs.
 *
 * Front pose: top/face toward +Z (the viewer), leads and headers toward −Y.
 * Each sub-group can carry `userData.explode = [x, y, z]` (mm): where it moves
 * in the exploded view.
 */
import {
  Box3,
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import type { BufferGeometry, Material } from 'three'
import type { ProceduralId } from '@/content/registry'

type V3 = [number, number, number]

// ---------- Shared materials (created once, reused by every part) ----------
const mat = {
  mask: new MeshStandardMaterial({ color: '#1f5a40', roughness: 0.55, metalness: 0.05 }),
  maskBlue: new MeshStandardMaterial({ color: '#1d3f86', roughness: 0.5, metalness: 0.05 }),
  black: new MeshStandardMaterial({ color: '#16181b', roughness: 0.45, metalness: 0.1 }),
  plastic: new MeshStandardMaterial({ color: '#2a2d31', roughness: 0.6 }),
  white: new MeshStandardMaterial({ color: '#e7e4da', roughness: 0.4 }),
  lead: new MeshStandardMaterial({ color: '#c9cdd2', roughness: 0.25, metalness: 1 }),
  gold: new MeshStandardMaterial({ color: '#d9a64e', roughness: 0.26, metalness: 1 }),
  copper: new MeshStandardMaterial({ color: '#e0874b', roughness: 0.3, metalness: 1 }),
  steel: new MeshStandardMaterial({ color: '#9aa1a8', roughness: 0.35, metalness: 1 }),
  relayBlue: new MeshStandardMaterial({ color: '#2457b8', roughness: 0.5 }),
  terminal: new MeshStandardMaterial({ color: '#2e7fb8', roughness: 0.5 }),
  // Satin finishes for flat metal (shield cans, printed traces): a mirror would
  // only reflect the dark studio and read as black.
  tin: new MeshStandardMaterial({ color: '#b9bec4', roughness: 0.42, metalness: 0.55 }),
  trace: new MeshStandardMaterial({ color: '#d9a64e', roughness: 0.4, metalness: 0.35 }),
}

const bandColour: Record<string, string> = {
  black: '#111111',
  brown: '#6b3a1e',
  red: '#c0262d',
  orange: '#e07020',
  gold: '#c9a227',
}

// ---------- Primitive helpers ----------
function add(
  parent: Group,
  geo: BufferGeometry,
  material: Material,
  pos: V3 = [0, 0, 0],
  rot: V3 = [0, 0, 0],
  name = '',
) {
  const m = new Mesh(geo, material)
  m.position.set(...pos)
  m.rotation.set(...rot)
  m.name = name
  parent.add(m)
  return m
}

function part(name: string, explode?: V3) {
  const g = new Group()
  g.name = name
  if (explode) g.userData.explode = explode
  return g
}

const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d)
const cyl = (r: number, h: number, seg = 32, rTop = r) => new CylinderGeometry(rTop, r, h, seg)

/** Straight leads hanging down from y=0, spaced along x. */
function leads(parent: Group, xs: number[], length: number, radius = 0.3, z = 0, firstPin = 0) {
  xs.forEach((x, i) => {
    const m = add(parent, cyl(radius, length, 10), mat.lead, [x, -length / 2, z])
    m.userData.pin = firstPin + i
  })
}

/** Tag a mesh as pin `index` (registry pinout order, flattened) so markers sit on the metal. */
function pin<T extends Mesh>(mesh: T, index: number): T {
  mesh.userData.pin = index
  return mesh
}

/** A row of square header pins pointing down, with their black plastic spacer. */
function header(parent: Group, count: number, y: number, z: number, pitch = 2.54) {
  const width = count * pitch
  add(parent, box(width, 2.5, 2.5), mat.black, [0, y - 1.25, z])
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * pitch
    pin(add(parent, box(0.64, 8.5, 0.64), mat.gold, [x, y - 4, z]), i)
  }
}

/** Small canvas label (silkscreen or package marking). */
function label(
  text: string,
  w: number,
  h: number,
  colour = '#e7e4da',
  bg = 'transparent',
  px = 64,
) {
  const c = document.createElement('canvas')
  c.width = Math.round(w * px)
  c.height = Math.round(h * px)
  const ctx = c.getContext('2d')!
  if (bg !== 'transparent') {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, c.width, c.height)
  }
  ctx.fillStyle = colour
  ctx.font = `600 ${c.height * 0.55}px "JetBrains Mono", monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, c.width / 2, c.height / 2)
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return new MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 })
}

// ---------- Builders (mm) ----------
const builders: Record<ProceduralId, () => Group> = {
  resistor() {
    const g = new Group()
    const body = part('body')
    add(
      body,
      new CylinderGeometry(1.2, 1.2, 6.3, 28),
      new MeshStandardMaterial({ color: '#d9c49a', roughness: 0.55 }),
      [0, 0, 0],
      [0, 0, Math.PI / 2],
    )
    // Red, red, brown, gold: 220 Ω ±5 %.
    ;['red', 'red', 'brown', 'gold'].forEach((c, i) => {
      add(
        body,
        new CylinderGeometry(1.24, 1.24, 0.55, 28),
        new MeshStandardMaterial({ color: bandColour[c], roughness: 0.5 }),
        [-2 + i * 1.15 + (i === 3 ? 0.6 : 0), 0, 0],
        [0, 0, Math.PI / 2],
      )
    })
    const l1 = part('lead-1', [-6, 0, 0])
    const l2 = part('lead-2', [6, 0, 0])
    pin(add(l1, cyl(0.3, 12, 10), mat.lead, [-9.15, 0, 0], [0, 0, Math.PI / 2]), 0)
    pin(add(l2, cyl(0.3, 12, 10), mat.lead, [9.15, 0, 0], [0, 0, Math.PI / 2]), 1)
    g.add(body, l1, l2)
    return g
  },

  'ceramic-cap'() {
    const g = new Group()
    const body = part('body', [0, 4, 0])
    add(
      body,
      cyl(2.6, 1.8, 32),
      new MeshStandardMaterial({ color: '#c78a2c', roughness: 0.55 }),
      [0, 3.2, 0],
      [Math.PI / 2, 0, 0],
    )
    add(body, new BoxGeometry(3.2, 1.4, 0.01), label('104', 3.2, 1.4, '#3a2410'), [0, 3.2, 0.92])
    const l = part('leads')
    leads(l, [-1.27, 1.27], 12, 0.25)
    g.add(body, l)
    return g
  },

  'electrolytic-cap'() {
    const g = new Group()
    const can = part('can', [0, 8, 0])
    add(
      can,
      cyl(3.15, 11, 40),
      new MeshStandardMaterial({ color: '#141a24', roughness: 0.35, metalness: 0.2 }),
      [0, 5.5, 0],
    )
    add(
      can,
      box(1.6, 10.6, 0.4),
      new MeshStandardMaterial({ color: '#c8ccd1', roughness: 0.4 }),
      [0, 5.5, 3.05],
    )
    add(can, cyl(2.95, 0.2, 40), mat.steel, [0, 11.05, 0])
    const l = part('leads')
    leads(l, [-1.25], 16, 0.25, 0, 0) // + longer
    leads(l, [1.25], 13, 0.25, 0, 1)
    g.add(can, l)
    return g
  },

  led() {
    const g = new Group()
    const lens = part('lens', [0, 7, 0])
    const red = new MeshPhysicalMaterial({
      color: '#ff3b2e',
      emissive: new Color('#ff2a1a'),
      emissiveIntensity: 0.9,
      roughness: 0.08,
      transmission: 0.35,
      thickness: 2,
      transparent: true,
      opacity: 0.92,
    })
    add(lens, cyl(2.5, 6, 40), red, [0, 4, 0])
    add(lens, new SphereGeometry(2.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), red, [0, 7, 0])
    add(lens, cyl(2.9, 1, 40), red, [0, 1.5, 0])
    lens.userData.glow = true
    const l = part('leads')
    leads(l, [-1.27], 18, 0.25, 0, 0) // anode, longer
    leads(l, [1.27], 16, 0.25, 0, 1)
    g.add(lens, l)
    return g
  },

  'bjt-to92'() {
    const g = new Group()
    const body = part('body', [0, 6, 0])
    add(body, new CylinderGeometry(2.4, 2.4, 4.6, 40, 1, false, -Math.PI / 2, Math.PI), mat.black, [
      0,
      2.3 + 1,
      0,
    ])
    add(body, box(4.8, 4.6, 0.05), label('BC547', 4.8, 1.2, '#9aa1a8'), [0, 3.3, 0.03])
    add(body, box(4.8, 4.6, 0.04), mat.black, [0, 3.3, 0.0])
    const l = part('legs')
    leads(l, [-1.27, 0, 1.27], 14, 0.22)
    g.add(body, l)
    return g
  },

  dip8() {
    const g = new Group()
    const body = part('body', [0, 0, 6])
    add(body, box(9.8, 6.35, 3.3), mat.black, [0, 0, 0])
    add(body, cyl(0.6, 0.2, 20), mat.plastic, [-3.9, 2.2, 1.66], [Math.PI / 2, 0, 0]) // pin-1 dot
    add(
      body,
      new CylinderGeometry(0.9, 0.9, 0.3, 20, 1, false, 0, Math.PI),
      mat.plastic,
      [-4.9, 0, 1.6],
      [0, 0, Math.PI / 2],
    )
    add(body, box(8, 2.4, 0.01), label('NE555P', 8, 2.4, '#b8bcc0'), [0.4, -0.4, 1.66])
    const pins = part('pins')
    // Pin 1 sits next to the dot (top-left, y > 0); 1–4 run left to right along the top
    // edge, 5–8 return right to left along the bottom. Registry order: 1,2,3,4 then 8,7,6,5.
    for (let i = 0; i < 4; i++) {
      const x = -3.81 + i * 2.54
      for (const side of [1, -1]) {
        add(pins, box(0.5, 1.2, 0.25), mat.lead, [x, side * 3.7, -0.4])
        const leg = add(pins, box(0.5, 0.25, 3.5), mat.lead, [x, side * 4.2, -2.1])
        // top row: pins 1–4 → indices 0–3; bottom row from the left is pin 8,7,6,5 → indices 4–7
        pin(leg, side === 1 ? i : 4 + i)
      }
    }
    g.add(body, pins)
    return g
  },

  potentiometer() {
    const g = new Group()
    const body = part('body')
    add(body, cyl(8, 5.5, 48), mat.black, [0, 0, 0], [Math.PI / 2, 0, 0])
    add(body, cyl(3.5, 2, 32), mat.steel, [0, 0, 3.75], [Math.PI / 2, 0, 0])
    const shaft = part('shaft', [0, 0, 10])
    const knurl = add(shaft, cyl(3, 12, 24), mat.steel, [0, 0, 10.75], [Math.PI / 2, 0, 0])
    knurl.name = 'shaft'
    const l = part('legs', [0, -5, 0])
    for (const [i, x] of [-5, 0, 5].entries())
      pin(add(l, box(1.2, 6, 0.4), mat.lead, [x, -10, -1]), i)
    g.add(body, shaft, l)
    return g
  },

  'tactile-button'() {
    const g = new Group()
    const base = part('base')
    add(base, box(6, 6, 3.4), mat.black, [0, 0, 0])
    add(base, box(6, 6, 0.3), mat.steel, [0, 0, 1.85])
    const cap = part('plunger', [0, 0, 6])
    add(cap, cyl(1.75, 1.6, 32), mat.plastic, [0, 0, 2.8], [Math.PI / 2, 0, 0])
    const l = part('legs', [0, 0, -4])
    for (const x of [-3.25, 3.25])
      for (const y of [-2.25, 2.25]) add(l, box(0.7, 0.3, 4), mat.lead, [x, y, -3.5])
    g.add(base, cap, l)
    return g
  },

  'battery-9v'() {
    const g = new Group()
    const body = part('body')
    add(
      body,
      box(26.5, 40, 17.5),
      new MeshStandardMaterial({ color: '#141619', roughness: 0.35, metalness: 0.3 }),
      [0, -4, 0],
    )
    add(body, box(26.6, 8, 17.6), mat.copper, [0, 20, 0])
    add(body, box(20, 6, 0.01), label('9V', 2, 0.6, '#e7e4da'), [0, -2, 8.8])
    const top = part('terminals', [0, 8, 0])
    pin(add(top, cyl(2.9, 4, 24), mat.steel, [-6.35, 26, 0]), 0) // + small round
    pin(add(top, cyl(4.2, 4, 6), mat.steel, [6.35, 26, 0]), 1) // − large hex
    g.add(body, top)
    g.rotation.y = 0
    return g
  },

  'regulator-to220'() {
    const g = new Group()
    const tab = part('tab', [0, 6, -4])
    add(tab, box(10, 6.5, 1.3), mat.steel, [0, 7.4, -1.6])
    add(tab, new TorusGeometry(1.85, 0.5, 10, 32), mat.steel, [0, 8.2, -0.9])
    const body = part('body', [0, 0, 4])
    add(body, box(10, 9, 4.5), mat.black, [0, 0, 0])
    add(body, box(8, 3, 0.01), label('L7805', 8, 2.2, '#b8bcc0'), [0, 1, 2.26])
    const l = part('legs', [0, -5, 0])
    for (const [i, x] of [-2.54, 0, 2.54].entries())
      pin(add(l, box(0.8, 13, 0.5), mat.lead, [x, -11, 0]), i)
    g.add(tab, body, l)
    return g
  },

  'hc-sr04'() {
    const g = new Group()
    const pcb = part('pcb')
    add(pcb, box(45, 20, 1.6), mat.maskBlue, [0, 0, 0])
    add(pcb, box(10, 3, 0.01), label('HC-SR04', 10, 3), [0, 6.5, 0.81])
    add(pcb, box(4, 2, 1.2), mat.steel, [0, -3, 1.4]) // crystal
    const tx = part('transmitter', [-6, 0, 10])
    const rx = part('receiver', [6, 0, 10])
    for (const [grp, x] of [
      [tx, -13],
      [rx, 13],
    ] as const) {
      add(grp, cyl(8, 12, 48), mat.steel, [x, 0, 6.8], [Math.PI / 2, 0, 0])
      add(grp, cyl(7.3, 0.3, 48), mat.black, [x, 0, 12.85], [Math.PI / 2, 0, 0])
      add(grp, new TorusGeometry(7.6, 0.35, 8, 48), mat.steel, [x, 0, 12.8])
    }
    const pins = part('header', [0, -6, 0])
    header(pins, 4, -10, -1.2)
    g.add(pcb, tx, rx, pins)
    return g
  },

  pir() {
    const g = new Group()
    const pcb = part('pcb')
    add(pcb, box(32, 24, 1.6), mat.mask, [0, 0, 0])
    const dome = part('fresnel-dome', [0, 0, 14])
    const lensMat = new MeshPhysicalMaterial({
      color: '#f1efe8',
      roughness: 0.55,
      transmission: 0.2,
      thickness: 3,
      flatShading: true,
    })
    add(dome, new IcosahedronGeometry(11.5, 2), lensMat, [0, 0, 0.8]).scale.set(1, 1, 0.92)
    add(
      dome,
      box(24, 24, 1.5),
      new MeshStandardMaterial({ color: '#f1efe8', roughness: 0.6 }),
      [0, 0, 1.6],
    )
    const sensor = part('pyro-element', [0, 0, 6])
    add(sensor, cyl(4.6, 3.5, 32), mat.steel, [0, 0, 2.6], [Math.PI / 2, 0, 0])
    const pins = part('header', [0, -6, 0])
    header(pins, 3, -12, -1.2)
    // The dome hides the sensor until exploded: draw it inside.
    g.add(pcb, sensor, dome, pins)
    return g
  },

  ldr() {
    const g = new Group()
    const head = part('cell', [0, 6, 0])
    add(
      head,
      cyl(2.6, 2, 40),
      new MeshStandardMaterial({ color: '#d9cdb0', roughness: 0.5 }),
      [0, 2.5, 0],
      [Math.PI / 2, 0, 0],
    )
    // CdS track: a copper zig-zag drawn on the face.
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    ctx.strokeStyle = '#b0461f'
    ctx.lineWidth = 7
    ctx.beginPath()
    for (let i = 0; i < 7; i++) {
      const y = 18 + i * 15
      ctx.moveTo(i % 2 ? 24 : 104, y)
      ctx.lineTo(i % 2 ? 104 : 24, y)
    }
    ctx.stroke()
    const tex = new CanvasTexture(c)
    tex.colorSpace = SRGBColorSpace
    add(
      head,
      cyl(2.4, 0.05, 40),
      new MeshStandardMaterial({ map: tex, transparent: true }),
      [0, 2.5, 1.03],
      [Math.PI / 2, 0, 0],
    )
    const l = part('leads')
    leads(l, [-1.7, 1.7], 18, 0.25)
    g.add(head, l)
    return g
  },

  'relay-module'() {
    const g = new Group()
    const pcb = part('pcb')
    add(pcb, box(50, 26, 1.6), mat.maskBlue, [0, 0, 0])
    const relay = part('relay', [0, 0, 16])
    add(relay, box(19, 15.5, 15), mat.relayBlue, [2, 0, 8.3])
    add(relay, box(16, 5, 0.01), label('SRD-05VDC', 16, 3.2), [2, 3, 15.81])
    const term = part('terminal-block', [10, 0, 6])
    add(term, box(10, 15, 10), mat.terminal, [19.5, 0, 5.8])
    // Screw terminals NO, COM, NC (top to bottom) → registry pins 3, 4, 5.
    for (const [i, y] of [5, 0, -5].entries())
      pin(add(term, cyl(1.6, 0.6, 16), mat.steel, [19.5, y, 11.1], [Math.PI / 2, 0, 0]), 3 + i)
    const pins = part('header', [-8, 0, 0])
    add(pins, box(2.5, 7.6, 2.5), mat.black, [-23, 0, -1.25])
    for (const [i, y] of [2.54, 0, -2.54].entries())
      pin(add(pins, box(8.5, 0.64, 0.64), mat.gold, [-27, y, -1.25]), i)
    const led = part('led')
    add(
      led,
      box(1.6, 0.8, 0.6),
      new MeshStandardMaterial({ color: '#ff3b2e', emissive: '#ff2a1a', emissiveIntensity: 1.2 }),
      [-14, 8, 1.1],
    )
    led.userData.glow = true
    g.add(pcb, relay, term, pins, led)
    return g
  },

  'dc-motor'() {
    const g = new Group()
    const can = part('can')
    add(can, cyl(10, 25, 48), mat.steel, [0, 0, 0], [0, 0, Math.PI / 2])
    add(can, cyl(9.6, 3, 48), mat.white, [-13.9, 0, 0], [0, 0, Math.PI / 2])
    const shaft = part('shaft', [12, 0, 0])
    const s = add(shaft, cyl(1, 9, 16), mat.lead, [17, 0, 0], [0, 0, Math.PI / 2])
    s.name = 'shaft'
    add(shaft, box(0.4, 6, 1.2), mat.copper, [19, 0, 0]).name = 'shaft-flag' // shows rotation
    const tabs = part('terminals', [-8, 0, 0])
    for (const [i, y] of [4, -4].entries())
      pin(add(tabs, box(3, 1.2, 0.3), mat.copper, [-16.3, y, 0]), i)
    g.add(can, shaft, tabs)
    return g
  },

  'hc-05'() {
    const g = new Group()
    const carrier = part('carrier')
    add(carrier, box(37, 16, 1.6), mat.maskBlue, [0, 0, 0])
    const bt = part('bt-module', [0, 0, 8])
    add(bt, box(27, 13, 1.2), mat.mask, [3, 0, 1.4])
    add(bt, box(6, 6, 1.2), mat.black, [0, 0, 2.6])
    add(bt, box(7, 0.6, 0.05), mat.gold, [12, 3, 2.05]) // PCB antenna trace
    add(bt, box(0.6, 6, 0.05), mat.gold, [15.2, 0.3, 2.05])
    add(bt, box(12, 2.4, 0.01), label('HC-05', 12, 2.4), [-4, -4, 2.05])
    const pins = part('header', [-8, 0, 0])
    add(pins, box(2.5, 15.2, 2.5), mat.black, [-19.5, 0, -1.25])
    for (let i = 0; i < 6; i++)
      add(pins, box(8.5, 0.64, 0.64), mat.gold, [-23.5, (i - 2.5) * 2.54, -1.25])
    g.add(carrier, bt, pins)
    return g
  },

  nrf24l01() {
    const g = new Group()
    const pcb = part('pcb')
    add(pcb, box(29, 15.2, 1.2), mat.mask, [0, 0, 0])
    const rf = part('rf', [0, 0, 7])
    add(rf, box(4, 4, 0.9), mat.black, [1, 0, 1.05]) // nRF24L01+ QFN
    add(rf, box(3.2, 1.2, 0.01), label('nRF24', 3.2, 1.2, '#9aa1a8'), [1, 0, 1.51])
    add(rf, box(3.2, 1.8, 1.1), mat.tin, [5.5, -3.5, 1.15]) // 16 MHz crystal
    // Meander PCB antenna at the far end.
    const ant = part('antenna', [6, 0, 4])
    for (let i = 0; i < 5; i++) {
      add(ant, box(0.6, 11, 0.05), mat.trace, [8.5 + i * 1.6, 0, 0.63])
      add(ant, box(1.6, 0.6, 0.05), mat.trace, [9.3 + i * 1.6, i % 2 ? -5.2 : 5.2, 0.63])
    }
    // 2 × 4 header through the board, pins out of the back. Registry order pairs the rows.
    const pins = part('header', [0, 0, -8])
    add(pins, box(5.1, 10.2, 2.5), mat.black, [-11.5, 0, -1.85])
    for (let k = 0; k < 8; k++) {
      const col = Math.floor(k / 2)
      const row = k % 2
      const p = add(pins, box(0.64, 0.64, 8.5), mat.gold, [
        -12.77 + row * 2.54,
        3.81 - col * 2.54,
        -3.6,
      ])
      pin(p, k)
    }
    g.add(pcb, rf, ant, pins)
    return g
  },

  'lora-sx1278'() {
    const g = new Group()
    const pcb = part('pcb')
    add(pcb, box(17, 16, 1), mat.mask, [0, 0, 0])
    const can = part('shield', [0, 0, 8])
    add(can, box(14, 13, 2.2), mat.tin, [0, 0.5, 1.6])
    add(can, box(10, 2.4, 0.01), label('SX1278', 10, 2.4, '#2a2d31'), [0, 1.5, 2.71])
    // Castellated pads: 4 a side, tagged in registry order down the left then the right.
    const pads = part('pads')
    for (let k = 0; k < 8; k++) {
      const side = k < 4 ? -1 : 1
      const y = 3.6 - (k % 4) * 2.4
      pin(add(pads, box(1.4, 1.2, 1.1), mat.gold, [side * 8.2, y, 0]), k)
    }
    // Spring antenna soldered to the top edge: a helix along +Y.
    const ant = part('antenna', [0, 10, 0])
    const turns = 9
    const pts: Vector3[] = []
    for (let i = 0; i <= turns * 16; i++) {
      const a = (i / 16) * Math.PI * 2
      pts.push(new Vector3(Math.cos(a) * 1.6, 8 + (i / 16) * 1.5, Math.sin(a) * 1.6 + 1.6))
    }
    add(ant, new TubeGeometry(new CatmullRomCurve3(pts), turns * 32, 0.25, 6), mat.copper)
    g.add(pcb, can, pads, ant)
    return g
  },

  rc522() {
    const g = new Group()
    const pcb = part('pcb')
    add(pcb, box(60, 39, 1.6), mat.maskBlue, [0, 0, 0])
    // Antenna: three nested rectangular loops of copper on the top half.
    const coil = part('antenna-coil', [0, 0, 6])
    for (let k = 0; k < 3; k++) {
      const w = 50 - k * 3
      const h = 22 - k * 3
      const y = 6
      add(coil, box(w, 0.7, 0.05), mat.trace, [0, y + h / 2, 0.83])
      add(coil, box(w, 0.7, 0.05), mat.trace, [0, y - h / 2, 0.83])
      add(coil, box(0.7, h, 0.05), mat.trace, [-w / 2, y, 0.83])
      add(coil, box(0.7, h, 0.05), mat.trace, [w / 2, y, 0.83])
    }
    const ic = part('reader', [0, 0, 10])
    add(ic, box(5, 5, 0.9), mat.black, [-14, -11, 1.25]) // MFRC522
    add(ic, box(4.4, 1.4, 0.01), label('RC522', 4.4, 1.4, '#9aa1a8'), [-14, -11, 1.71])
    add(ic, box(5, 2, 1.4), mat.tin, [-4, -11, 1.5]) // 27.12 MHz crystal
    const pins = part('header', [0, -8, 0])
    header(pins, 8, -18, -1.2)
    g.add(pcb, coil, ic, pins)
    return g
  },

  'neo-6m'() {
    const g = new Group()
    const pcb = part('pcb')
    add(pcb, box(36, 25, 1.6), mat.maskBlue, [0, 0, 0])
    const rx = part('receiver', [0, 0, 7])
    add(rx, box(16, 12.2, 2.4), mat.tin, [-6, 1, 2])
    add(rx, box(12, 2.2, 0.01), label('NEO-6M', 12, 2.2, '#2a2d31'), [-6, 2, 3.21])
    add(rx, cyl(3, 2.5, 24), mat.steel, [9, 2, 2.05], [Math.PI / 2, 0, 0]) // backup cell
    // Ceramic patch antenna, lifted off in the exploded view.
    const patch = part('patch-antenna', [0, 0, 16])
    add(
      patch,
      box(25, 25, 4),
      new MeshStandardMaterial({ color: '#c9b99a', roughness: 0.7 }),
      [0, 0, 5.4],
    )
    add(patch, box(18, 18, 0.2), mat.tin, [0, 0, 7.5])
    add(patch, cyl(1.2, 0.6, 16), mat.gold, [2, 2, 7.7], [Math.PI / 2, 0, 0])
    const pins = part('header', [0, -6, 0])
    header(pins, 4, -12.5, -1.2)
    g.add(pcb, rx, patch, pins)
    return g
  },
}

/**
 * Build a procedural part at world scale (0.1 units per mm), centred on its
 * bounding box like the GLBs are.
 */
export function buildProcedural(id: ProceduralId): Group {
  const inner = builders[id]()
  const scaled = new Group()
  scaled.scale.setScalar(0.1)
  scaled.add(inner)
  // Centre on the bounding box, like the GLBs, so pin positions share one convention.
  scaled.updateMatrixWorld(true)
  const center = new Box3().setFromObject(scaled).getCenter(new Vector3())
  scaled.position.copy(center.multiplyScalar(-1))
  const outer = new Group()
  outer.name = `procedural:${id}`
  outer.add(scaled)
  return outer
}
