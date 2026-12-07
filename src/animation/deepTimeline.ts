import { journey } from '@/animation/journey'
import { STELLAR_STAGES } from '@/data/stellar'
import { SUPERNOVA_DRIVERS } from '@/data/supernova'
import { clamp, smoothstep } from '@/lib/math'

/** Normalised position inside a [start, end] pair. */
export function between(value: number, range: [number, number]): number {
  return clamp((value - range[0]) / Math.max(range[1] - range[0], 1e-6))
}

export function easedBetween(value: number, range: [number, number]): number {
  return smoothstep(range[0], range[1], value)
}

/** 0 → 1 as the camera arrives at a stellar stage, scrubbed by scroll. */
export function stellarStageProgress(index: number): number {
  const stage = STELLAR_STAGES[index]
  if (!stage) return 0
  return smoothstep(stage.window[0], stage.window[1], journey.progress)
}

/** 1 at the centre of a stage window, 0 at its edges. */
export function stellarStageFocus(index: number): number {
  const stage = STELLAR_STAGES[index]
  if (!stage) return 0
  const middle = (stage.window[0] + stage.window[1]) / 2
  const halfWidth = Math.max((stage.window[1] - stage.window[0]) / 2, 1e-6)
  return clamp(1 - Math.abs(journey.progress - middle) / halfWidth)
}

export function supernovaState() {
  const progress = journey.progress
  return {
    brightness: easedBetween(progress, SUPERNOVA_DRIVERS.brightness),
    explosion: easedBetween(progress, SUPERNOVA_DRIVERS.explosion),
    shockwave: easedBetween(progress, SUPERNOVA_DRIVERS.shockwave),
    remnant: easedBetween(progress, SUPERNOVA_DRIVERS.remnant),
  }
}

export interface SupernovaState {
  brightness: number
  explosion: number
  shockwave: number
  remnant: number
}