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
  // 01 — THE AWAKENING
  { t: 0.0, position: [3.4, 1.85, 9.2], look: [-1.9, -0.15, 0], fov: 40, roll: 0 },
  { t: 0.0288, position: [2.5, 1.1, 7.6], look: [-1.7, 0, 0], fov: 39, roll: 0.008 },
  { t: 0.0617, position: [1.5, 0.65, 6], look: [-1.4, 0.2, 0], fov: 38, roll: -0.004 },
  { t: 0.0947, position: [4.9, 2.8, 10.2], look: [-0.8, 0.1, 0], fov: 41, roll: 0.014 },
  // 02 — OUR COSMIC NEIGHBOURHOOD
  { t: 0.1176, position: [11, 7, 27], look: [-1.5, -1, -14], fov: 46, roll: 0.028 },
  { t: 0.1492, position: [8, 25, 62], look: [-14, -6, -92], fov: 52, roll: 0.012 },
  { t: 0.1809, position: [-6, 40, 94], look: [-24, -10, -134], fov: 56, roll: -0.018 },
  { t: 0.2121, position: [-18, 52, 112], look: [-28, -12, -158], fov: 58, roll: -0.03 },
  // 03 — THE MILKY WAY
  { t: 0.2521, position: [92, 142, 302], look: [-28, -12, -168], fov: 58, roll: -0.012 },
  { t: 0.2917, position: [460, 360, 660], look: [-28, -20, -168], fov: 60, roll: 0.02 },
  { t: 0.3254, position: [900, 700, 1150], look: [-28, -30, -168], fov: 60, roll: 0.004 },
  { t: 0.35, position: [600, 540, 860], look: [-28, -40, -168], fov: 58, roll: -0.022 },
  { t: 0.372, position: [260, 220, 340], look: [-28, -30, -168], fov: 55, roll: 0.008 },
  // 04 — THROUGH THE CORE INTO INTERGALACTIC SPACE
  { t: 0.395, position: [30, 20, -60], look: [-28, -20, -400], fov: 52, roll: 0 },
  { t: 0.42, position: [22, 42, -520], look: [-26, 5, -1100], fov: 55, roll: 0.01 },
  { t: 0.447, position: [12, 58, -1100], look: [-20, 15, -1750], fov: 58, roll: -0.008 },
  { t: 0.478, position: [0, 66, -1750], look: [-24, 20, -2400], fov: 60, roll: 0.006 },
  { t: 0.5126, position: [-14, 62, -2550], look: [-28, 18, -3200], fov: 60, roll: -0.004 },
  // 05 — NEBULA EXPLORATION
  { t: 0.525, position: [-18, 60, -2760], look: [-28, 15, -3350], fov: 58, roll: 0.006 },
  { t: 0.56, position: [-20, 42, -3020], look: [-28, 20, -3520], fov: 60, roll: -0.01 },
  { t: 0.6, position: [-22, 32, -3270], look: [-28, 20, -3720], fov: 62, roll: 0.012 },
  { t: 0.64, position: [-24, 26, -3500], look: [-28, 20, -3910], fov: 62, roll: -0.006 },
  { t: 0.6555, position: [-25, 24, -3640], look: [-30, 22, -4040], fov: 60, roll: 0.004 },
  // 06 — THE LIFE OF A STAR
  { t: 0.665, position: [8, 70, -4310], look: [-118, 45, -4520], fov: 52, roll: 0.012 },
  { t: 0.7, position: [10, 68, -4500], look: [-120, 42, -4720], fov: 54, roll: -0.008 },
  { t: 0.735, position: [12, 66, -4700], look: [-120, 42, -4920], fov: 56, roll: 0.006 },
  { t: 0.77, position: [14, 64, -4900], look: [-121, 42, -5120], fov: 58, roll: -0.01 },
  { t: 0.8, position: [16, 62, -5070], look: [-122, 40, -5320], fov: 56, roll: 0.008 },
  { t: 0.8151, position: [18, 62, -5160], look: [-122, 40, -5400], fov: 54, roll: -0.006 },
  // 07 — SUPERNOVA
  { t: 0.825, position: [10, 66, -5180], look: [-120, 40, -5560], fov: 52, roll: 0.004 },
  { t: 0.86, position: [6, 64, -5210], look: [-120, 40, -5560], fov: 52, roll: -0.006 },
  { t: 0.895, position: [2, 62, -5230], look: [-120, 40, -5560], fov: 52, roll: 0.008 },
  { t: 0.925, position: [-2, 60, -5250], look: [-120, 40, -5560], fov: 54, roll: -0.01 },
  { t: 0.95, position: [-6, 58, -5270], look: [-120, 40, -5560], fov: 56, roll: 0.006 },
  { t: 0.9664, position: [-10, 58, -5290], look: [-120, 40, -5560], fov: 56, roll: 0 },
  // EPILOGUE — PULL BACK INTO THE REMNANT FIELD
  { t: 0.98, position: [40, 108, -5330], look: [-120, 40, -5560], fov: 58, roll: -0.006 },
  { t: 1.0, position: [130, 175, -5400], look: [-120, 30, -5560], fov: 58, roll: 0 },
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
  deepOpacity: 0,
  nebulaOpacity: 0,
  stellarOpacity: 0,
  supernovaOpacity: 0,
  remnantOpacity: 0,
}

export function updateChapterFromProgress(progress: number): number {
  const index = chapterIndexFromProgress(progress)
  journey.chapter = index
  return index
}