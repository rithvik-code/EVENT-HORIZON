export const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(Math.max(value, min), max)

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

export const smoothstep = (edge0: number, edge1: number, value: number): number => {
  const t = clamp((value - edge0) / Math.max(edge1 - edge0, 1e-6))
  return t * t * (3 - 2 * t)
}

/** Frame-rate independent exponential smoothing. */
export const damp = (current: number, target: number, lambda: number, delta: number): number =>
  lerp(current, target, 1 - Math.exp(-lambda * delta))

export const remap = (
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number => outMin + ((value - inMin) / Math.max(inMax - inMin, 1e-6)) * (outMax - outMin)

export const formatPercent = (value: number): string =>
  `${Math.round(clamp(value) * 100).toString().padStart(3, '0')}%`