import type { Vec3 } from '../lib/timeline'

/**
 * Named nodes in `public/models/pi-cam-v2.glb` and how they move in the exploded view.
 *
 * Offsets are in the model's normalised space: the board lies in the XY plane,
 * about 2.6 units across, +Z points out of the lens and +X runs toward the
 * ribbon connector (checked by hiding nodes in the browser).
 * `PiCamera` converts each offset into the node's own parent space, so the odd
 * Sketchfab hierarchy (rotated and non-uniformly scaled groups) does not matter here.
 */
export interface PartSpec {
  node: string
  explode: Vec3
}

export const PARTS: PartSpec[] = [
  // Lens stack, front to back (ordered by each part's Z in the assembled model).
  // Front parts travel further, so the layers fan out evenly.
  { node: 'cam3', explode: [0, 0, 1.9] }, // front lens element
  { node: 'cam4', explode: [0, 0, 1.55] }, // lens barrel
  { node: 'cam6', explode: [0, 0, 1.2] }, // inner lens glass
  { node: 'cam1', explode: [0, 0, 0.9] }, // black sensor housing
  { node: 'cam5', explode: [0, 0, 0.6] }, // infrared-cut filter
  { node: 'cam2', explode: [0, 0, 0.35] }, // lens holder base
  // Sensor die and its green carrier lift just clear of the board.
  { node: 'BOARD_15', explode: [0, 0, 0.12] },
  { node: 'BOARD_14', explode: [0, 0, 0.1] },
  // Ribbon connector slides out along the board.
  { node: 'BOARD_10', explode: [0.7, 0, 0] },
  { node: 'BOARD_11', explode: [0.7, 0, 0] },
  { node: 'BOARD_1', explode: [0.7, 0, 0] },
]

/**
 * Labels pinned to parts of the model. `beats` is the scroll range where the
 * label shows (see `timeline.ts`). Text is checked against the Raspberry Pi
 * camera documentation (see CHANGELOG.md).
 */
export interface HotspotSpec {
  id: string
  node: string
  title: string
  detail: string
  beats: [number, number]
  /** Which side of the anchor the label sits on. */
  side: 'left' | 'right'
}

export const HOTSPOTS: HotspotSpec[] = [
  {
    id: 'spec-lens',
    node: 'cam3',
    title: 'Lens',
    detail: '3.04 mm · F2.0',
    beats: [1.06, 1.38],
    side: 'right',
  },
  {
    id: 'spec-sensor',
    node: 'BOARD_15',
    title: 'Sony IMX219',
    detail: '3280 × 2464 px',
    beats: [1.44, 1.7],
    side: 'right',
  },
  {
    id: 'spec-csi',
    node: 'BOARD_10',
    title: 'CSI-2 connector',
    detail: 'Ribbon to the Pi',
    beats: [1.78, 2.0],
    side: 'right',
  },
  { id: 'td-lens', node: 'cam3', title: 'Lens', detail: '01', beats: [2.55, 3.0], side: 'right' },
  {
    id: 'td-filter',
    node: 'cam5',
    title: 'IR-cut filter',
    detail: '02',
    beats: [2.6, 3.0],
    side: 'right',
  },
  {
    id: 'td-holder',
    node: 'cam2',
    title: 'Lens holder',
    detail: '03',
    beats: [2.65, 3.0],
    side: 'right',
  },
  {
    id: 'td-sensor',
    node: 'BOARD_15',
    title: 'Image sensor',
    detail: '04',
    beats: [2.7, 3.0],
    side: 'left',
  },
  {
    id: 'td-csi',
    node: 'BOARD_10',
    title: 'CSI-2 connector',
    detail: '05',
    beats: [2.75, 3.0],
    side: 'left',
  },
]
