/**
 * All copy for the page. Hardware figures come from the Raspberry Pi camera
 * documentation (Camera Module 2 column of the hardware specification table).
 * See CHANGELOG.md for the verification status of each value.
 */

export const DOCS_URL = 'https://www.raspberrypi.com/documentation/accessories/camera.html'

export const credits = {
  model: 'Raspberry Pi Cam V2.1',
  author: 'F2A',
  host: 'Sketchfab',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
}

export const nav = [
  { id: 'specs', label: 'Specs' },
  { id: 'teardown', label: 'Teardown' },
  { id: 'gallery', label: 'Inside' },
  { id: 'numbers', label: 'Numbers' },
]

/** Three steps of the pinned spec section, in scroll order. */
export const specSteps = [
  {
    index: '01',
    kicker: 'Optics',
    title: 'A 3.04 mm lens at F2.0.',
    body: 'A fixed-aperture lens with a 62.2° horizontal and 48.8° vertical field of view. Focus is adjustable by turning the lens.',
  },
  {
    index: '02',
    kicker: 'Sensor',
    title: 'Sony IMX219. Eight megapixels.',
    body: 'A 1/4" sensor with 1.12 µm pixels, 3280 × 2464 in all, on a 3.68 × 2.76 mm image area.',
  },
  {
    index: '03',
    kicker: 'Interface',
    title: 'One ribbon. Straight to the Pi.',
    body: 'The board talks to the Raspberry Pi over the MIPI CSI-2 camera connector, using a flat ribbon cable.',
  },
]

/** Exploded-view legend, top of the stack first. Matches the 3D labels in `scene/parts.ts`. */
export const layers = [
  { index: '01', name: 'Lens', note: 'Focus-adjustable, F2.0' },
  { index: '02', name: 'IR-cut filter', note: 'Removed on the NoIR variant' },
  { index: '03', name: 'Lens holder', note: 'Seats the optics over the die' },
  { index: '04', name: 'Image sensor', note: 'Sony IMX219, 1/4"' },
  { index: '05', name: 'CSI-2 connector', note: 'Ribbon to the Raspberry Pi' },
]

/** Horizontal gallery cards. `visual` selects a small CSS/SVG illustration. */
export const galleryCards = [
  {
    id: 'pixels',
    visual: 'grid' as const,
    kicker: 'Resolution',
    title: '8,081,920 pixels',
    body: '3280 × 2464 photosites, each 1.12 µm across, on a die smaller than a fingernail.',
  },
  {
    id: 'fov',
    visual: 'cone' as const,
    kicker: 'Field of view',
    title: '62.2° × 48.8°',
    body: 'A wide, natural view from a 3.04 mm focal length: enough for a room, a bench or a bird box.',
  },
  {
    id: 'video',
    visual: 'bars' as const,
    kicker: 'Video modes',
    title: '1080p at 47 fps',
    body: 'Also 1640 × 1232 at 41 fps and 640 × 480 at 206 fps for slow-motion capture.',
  },
  {
    id: 'ribbon',
    visual: 'ribbon' as const,
    kicker: 'Connection',
    title: 'MIPI CSI-2',
    body: 'A direct camera link to the Pi’s processor. No USB stack, no extra power supply.',
  },
  {
    id: 'noir',
    visual: 'spectrum' as const,
    kicker: 'Variant',
    title: 'NoIR edition',
    body: 'The same board without the infrared filter, for night vision with IR lighting and plant-health imaging.',
  },
]

/** Three columns of tiles that scroll at different speeds. */
export const columns: string[][] = [
  ['Time-lapse', 'Bird boxes', 'Security cameras', 'Plant monitoring'],
  ['Machine vision', 'Robotics', 'Barcode scanning', 'Microscopy'],
  ['Wildlife traps', 'Astrophotography', 'Document capture', 'Classroom science'],
]

/** Counters. `value` animates from zero; `format` keeps decimals and separators. */
export const numbers = [
  { value: 8, decimals: 0, suffix: ' MP', label: 'Still resolution' },
  { value: 62.2, decimals: 1, suffix: '°', label: 'Horizontal field of view' },
  { value: 206, decimals: 0, suffix: ' fps', label: 'At 640 × 480' },
  { value: 3, decimals: 0, suffix: ' g', label: 'Weight' },
]

export const marquee = [
  'Sony IMX219',
  '8 megapixels',
  'F2.0',
  '62.2°',
  'MIPI CSI-2',
  '25 × 24 × 9 mm',
]
