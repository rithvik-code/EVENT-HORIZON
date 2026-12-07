export type Quality = 'low' | 'medium' | 'high'

export interface QualityPreset {
  label: string
  dpr: [number, number]
  stars: number
  galaxyStars: number
  galaxyHalo: number
  earthSegments: number
  planetSegments: number
  textureSize: number
  bloom: boolean
  chromatic: boolean
  anisotropy: number
  twinkle: boolean
  deepStars: number
  deepGalaxies: number
  nebulaClouds: number
  nebulaParticles: number
  clusterStars: number
  supernovaParticles: number
  stellarSegments: number
}

export const QUALITY_PRESETS: Record<Quality, QualityPreset> = {
  low: {
    label: 'LOW',
    dpr: [1, 1.2],
    stars: 5200,
    galaxyStars: 14000,
    galaxyHalo: 2600,
    earthSegments: 48,
    planetSegments: 28,
    textureSize: 256,
    bloom: false,
    chromatic: false,
    anisotropy: 2,
    twinkle: false,
    deepStars: 2600,
    deepGalaxies: 14,
    nebulaClouds: 4,
    nebulaParticles: 2200,
    clusterStars: 600,
    supernovaParticles: 1800,
    stellarSegments: 32,
  },
  medium: {
    label: 'MEDIUM',
    dpr: [1, 1.6],
    stars: 11000,
    galaxyStars: 34000,
    galaxyHalo: 7000,
    earthSegments: 72,
    planetSegments: 44,
    textureSize: 384,
    bloom: true,
    chromatic: false,
    anisotropy: 4,
    twinkle: true,
    deepStars: 6500,
    deepGalaxies: 26,
    nebulaClouds: 8,
    nebulaParticles: 6000,
    clusterStars: 1500,
    supernovaParticles: 4800,
    stellarSegments: 48,
  },
  high: {
    label: 'HIGH',
    dpr: [1, 2],
    stars: 19000,
    galaxyStars: 74000,
    galaxyHalo: 16000,
    earthSegments: 96,
    planetSegments: 64,
    textureSize: 512,
    bloom: true,
    chromatic: true,
    anisotropy: 8,
    twinkle: true,
    deepStars: 13000,
    deepGalaxies: 40,
    nebulaClouds: 12,
    nebulaParticles: 13000,
    clusterStars: 2800,
    supernovaParticles: 9000,
    stellarSegments: 64,
  },
}

export const QUALITY_SEQUENCE: Quality[] = ['low', 'medium', 'high']

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number
}

/** Conservative device probe. The default is always MEDIUM. */
export function detectQuality(): Quality {
  if (typeof navigator === 'undefined') return 'medium'
  const cores = navigator.hardwareConcurrency ?? 8
  const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 8
  const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1440

  if (cores <= 4 || memory <= 4 || (coarse && screenWidth < 820)) return 'low'
  return 'medium'
}

export function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const context =
      canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      canvas.getContext('experimental-webgl')
    if (!context) return false
    const lose = (context as WebGLRenderingContext).getExtension('WEBGL_lose_context')
    lose?.loseContext()
    return true
  } catch {
    return false
  }
}