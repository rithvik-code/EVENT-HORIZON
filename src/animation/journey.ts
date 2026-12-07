import * as THREE from 'three'
import { chapterIndexFromProgress } from '@/data/chapters'
import { clamp } from '@/lib/math'

interface CameraKey {
  t: number
  position: [number, number, number]
  look: [number, number, number]
  fov: number
  roll: number
}

/**
 * The camera path is the spine of the journey. Keyframes are placed on the same
 * normalised scroll axis used by the DOM chapters, so text and camera stay in
 * lockstep and every movement reverses when the user scrolls upward.
 */
export const CAMERA_KEYS: CameraKey[] = [
  { t: 0.0, position: [3.4, 1.85, 9.2], look: [-1.9, -0.15, 0], fov: 40, roll: 0 },
  { t: 0.07, position: [2.5, 1.1, 7.6], look: [-1.7, 0, 0], fov: 39, roll: 0.008 },
  { t: 0.15, position: [1.5, 0.65, 6], look: [-1.4, 0.2, 0], fov: 38, roll: -0.004 },
  { t: 0.23, position: [4.9, 2.8, 10.2], look: [-0.8, 0.1, 0], fov: 41, roll: 0.014 },
  { t: 0.3, position: [11, 7, 27], look: [-1.5, -1, -14], fov: 46, roll: 0.028 },
  { t: 0.38, position: [8, 25, 62], look: [-14, -6, -92], fov: 52, roll: 0.012 },
  { t: 0.46, position: [-6, 40, 94], look: [-24, -10, -134], fov: 56, roll: -0.018 },
  { t: 0.55, position: [-18, 52, 112], look: [-28, -12, -158], fov: 58, roll: -0.03 },
  { t: 0.63, position: [92, 142, 302], look: [-28, -12, -168], fov: 58, roll: -0.012 },
  { t: 0.72, position: [460, 360, 660], look: [-28, -20, -168], fov: 60, roll: 0.02 },
  { t: 0.8, position: [900, 700, 1150], look: [-28, -30, -168], fov: 60, roll: 0.004 },
  { t: 0.88, position: [600, 540, 860], look: [-28, -40, -168], fov: 58, roll: -0.022 },
  { t: 0.94, position: [200, 190, 320], look: [-28, -12, -168], fov: 54, roll: 0.01 },
  { t: 1.0, position: [40, 34, -38], look: [-28, -32, -168], fov: 48, roll: 0 },
]

export interface CameraSample {
  position: THREE.Vector3
  target: THREE.Vector3
  fov: number
  roll: number
}

function hermite(
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  t0: number,
  t1: number,
  t2: number,
  t3: number,
  u: number,
): number {
  const span = Math.max(t2 - t1, 1e-6)
  const m1 = ((p2 - p0) / Math.max(t2 - t0, 1e-6)) * span
  const m2 = ((p3 - p1) / Math.max(t3 - t1, 1e-6)) * span
  const u2 = u * u
  const u3 = u2 * u
  const h00 = 2 * u3 - 3 * u2 + 1
  const h10 = u3 - 2 * u2 + u
  const h01 = -2 * u3 + 3 * u2
  const h11 = u3 - u2
  return h00 * p1 + h10 * m1 + h01 * p2 + h11 * m2
}

export function sampleCamera(progress: number, out: CameraSample): CameraSample {
  const t = clamp(progress)
  const keys = CAMERA_KEYS
  let index = 0
  while (index < keys.length - 2 && t > keys[index + 1].t) index += 1

  const k0 = keys[Math.max(index - 1, 0)]
  const k1 = keys[index]
  const k2 = keys[index + 1]
  const k3 = keys[Math.min(index + 2, keys.length - 1)]
  const span = Math.max(k2.t - k1.t, 1e-6)
  const u = clamp((t - k1.t) / span)

  const axis = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) =>
    hermite(a[0], b[0], c[0], d[0], k0.t, k1.t, k2.t, k3.t, u)
  const axisY = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) =>
    hermite(a[1], b[1], c[1], d[1], k0.t, k1.t, k2.t, k3.t, u)
  const axisZ = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) =>
    hermite(a[2], b[2], c[2], d[2], k0.t, k1.t, k2.t, k3.t, u)

  out.position.set(
    axis(k0.position, k1.position, k2.position, k3.position),
    axisY(k0.position, k1.position, k2.position, k3.position),
    axisZ(k0.position, k1.position, k2.position, k3.position),
  )
  out.target.set(
    axis(k0.look, k1.look, k2.look, k3.look),
    axisY(k0.look, k1.look, k2.look, k3.look),
    axisZ(k0.look, k1.look, k2.look, k3.look),
  )
  out.fov = hermite(k0.fov, k1.fov, k2.fov, k3.fov, k0.t, k1.t, k2.t, k3.t, u)
  out.roll = hermite(k0.roll, k1.roll, k2.roll, k3.roll, k0.t, k1.t, k2.t, k3.t, u)
  return out
}

/** Mutable hot-state shared between the GSAP director and the render loop. */
export const journey = {
  progress: 0,
  chapter: 0,
  pointerX: 0,
  pointerY: 0,
  pointerActive: 0,
  velocity: 0,
  reducedMotion: false,
  time: 0,
}

/**
 * Values driven by the central GSAP scroll timeline and read by the render loop.
 * Keeping them in a plain object avoids a React render per frame.
 */
export const stage = {
  earthLight: 0.32,
  starOpacity: 0,
  solarOpacity: 1,
  galaxyOpacity: 0,
  coreGlow: 0,
  singularity: 0,
}

export function updateChapterFromProgress(progress: number): number {
  const index = chapterIndexFromProgress(progress)
  journey.chapter = index
  return index
}