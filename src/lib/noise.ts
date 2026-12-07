/** Deterministic PRNG so generated planets look identical on every visit. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Box-Muller gaussian, used for natural star scattering. */
export function gaussian(rand: () => number): number {
  const u = Math.max(rand(), 1e-6)
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const GRADIENT_SIZE = 256

function hash2(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2246822519)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Smooth value noise in [0, 1]. */
export function makeNoise2D(seed = 1): (x: number, y: number) => number {
  const table = new Float32Array(GRADIENT_SIZE * GRADIENT_SIZE)
  for (let i = 0; i < table.length; i += 1) {
    table[i] = hash2(i % GRADIENT_SIZE, Math.floor(i / GRADIENT_SIZE), seed)
  }
  const at = (x: number, y: number): number => {
    const ix = ((x % GRADIENT_SIZE) + GRADIENT_SIZE) % GRADIENT_SIZE
    const iy = ((y % GRADIENT_SIZE) + GRADIENT_SIZE) % GRADIENT_SIZE
    return table[iy * GRADIENT_SIZE + ix]
  }
  return (x: number, y: number): number => {
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const fx = x - x0
    const fy = y - y0
    const ux = fx * fx * (3 - 2 * fx)
    const uy = fy * fy * (3 - 2 * fy)
    const a = at(x0, y0)
    const b = at(x0 + 1, y0)
    const c = at(x0, y0 + 1)
    const d = at(x0 + 1, y0 + 1)
    const top = a + (b - a) * ux
    const bottom = c + (d - c) * ux
    return top + (bottom - top) * uy
  }
}

export function fbm(
  noise: (x: number, y: number) => number,
  x: number,
  y: number,
  octaves = 5,
  lacunarity = 2,
  gain = 0.5,
): number {
  let amplitude = 1
  let frequency = 1
  let sum = 0
  let norm = 0
  for (let i = 0; i < octaves; i += 1) {
    sum += noise(x * frequency, y * frequency) * amplitude
    norm += amplitude
    amplitude *= gain
    frequency *= lacunarity
  }
  return sum / norm
}