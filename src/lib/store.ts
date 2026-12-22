import { useSyncExternalStore } from 'react'

/**
 * Tiny UI store for values that change rarely (a few times a second at most):
 * hovered 3D part, sound on/off, model loading. Per-frame values live in
 * `scrollState` instead, outside React.
 */
export interface UiState {
  /** Name shown in the cursor reticle when hovering a 3D part, or null. */
  hoverPart: string | null
  soundOn: boolean
  /** 0..100, from drei's loading manager. */
  loadProgress: number
  modelsLoaded: number
  modelsTotal: number
  /** True once the preloader has handed off to the hero. */
  booted: boolean
  menuOpen: boolean
  /** Section id the page-transition curtain is travelling to, or null. */
  transitionTo: string | null
  /** Chapter 03: hold the Pi Zero in x-ray (wireframe) mode. */
  xray: boolean
  /** Chapter 06: the wire (net id) under the pointer, highlighted in 3D and in the netlist. */
  hoverNet: string | null
}

let state: UiState = {
  hoverPart: null,
  soundOn: false,
  loadProgress: 0,
  modelsLoaded: 0,
  modelsTotal: 0,
  booted: false,
  menuOpen: false,
  transitionTo: null,
  xray: false,
  hoverNet: null,
}

const listeners = new Set<() => void>()

export function setUi(patch: Partial<UiState>) {
  let changed = false
  for (const key of Object.keys(patch) as (keyof UiState)[]) {
    if (state[key] !== patch[key]) changed = true
  }
  if (!changed) return
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export function getUi(): UiState {
  return state
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Subscribe a component to one slice of the store. */
export function useUi<T>(select: (s: UiState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(state),
  )
}
