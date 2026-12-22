/**
 * Timing note: a sticky section of height H vh is pinned for the first
 * (H − 100) / H of its beat. Chapter 04 (400vh) is pinned for 3 → 3.75 and
 * chapter 05 (300vh) for 4 → 4.67; every window below sits inside those.
 *
 * Values the story derives from the scroll position, shared by the 3D stations
 * and their DOM readouts so both always agree.
 */
import { clamp01, progressIn } from '@/lib/timeline'

/** Chapter 04: the sonar wall moves from 8 cm to 40 cm (1 world unit = 1 cm). */
export function wallDistanceCm(beat: number): number {
  return 8 + 32 * progressIn(beat, 3.34, 3.7)
}

/** HC-SR04 echo high time for a distance, from the datasheet's µs ÷ 58 = cm. */
export function echoMicros(cm: number): number {
  return cm * 58
}

/**
 * Chapter 05: servo angle from scroll. Assumes the common 1.0–2.0 ms ↔ 0–180°
 * mapping (the SG90's exact endpoints vary by unit; the registry marks this †).
 */
export function servoAngle(beat: number): number {
  return 180 * clamp01((beat - 4.04) / 0.26)
}

export function servoPulseMs(angle: number): number {
  return 1 + angle / 180
}

/** Motor PWM duty (0–255) ramps up after the servo sweep. */
export function motorDuty(beat: number): number {
  return Math.round(255 * progressIn(beat, 4.32, 4.48))
}

/** The relay closes once the motor is at full speed. */
export function relayClosed(beat: number): boolean {
  return beat >= 4.5 && beat < 5.2
}

/*
 * Chapter 06 (300vh) is pinned for 5 → 5.67, chapter 07 (300vh) for 6 → 6.67.
 * The outro is the last chapter, so the beat stops at 9 when it reaches the
 * top; its own progress is `scrollState.outro` (set by the Outro section).
 */

/** Chapter 06: how much of wire `i` is drawn, 0..1. Wires lay down one after another. */
export function wireDrawn(beat: number, i: number): number {
  const start = 5.04 + i * 0.07
  return progressIn(beat, start, start + 0.09)
}

/** Chapter 06: current flows once the circuit is closed (the last wire is down). */
export function currentOn(beat: number, wires: number): boolean {
  return wireDrawn(beat, wires - 1) >= 1
}

/** Chapter 07: which radio is transmitting, −1 before the first. Five slots across the pin. */
export function activeRadio(beat: number, count: number): number {
  if (beat < 6.04) return -1
  return Math.min(count - 1, Math.floor((beat - 6.04) / (0.56 / count)))
}

/** Chapter 10: LEDs light one after another as the outro scrolls in. */
export function ledLit(outro: number, i: number, count: number): number {
  const start = 0.08 + (i / count) * 0.45
  return progressIn(outro, start, start + 0.06)
}
