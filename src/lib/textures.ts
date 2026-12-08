import * as THREE from 'three'
import { clamp } from './math'
import { fbm, makeNoise2D, mulberry32 } from './noise'
import type { PlanetTextureSpec } from '@/data/planets'

type RGB = [number, number, number]

function hexToRgb(hex: string): RGB {
  const value = hex.replace('#', '')
  const int = Number.parseInt(value, 16)
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255]
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

function samplePalette(palette: RGB[], t: number): RGB {
  if (palette.length === 1) return palette[0]
  const scaled = clamp(t) * (palette.length - 1)
  const index = Math.min(Math.floor(scaled), palette.length - 2)
  return mixRgb(palette[index], palette[index + 1], scaled - index)
}

function createCanvas(size: number, height = size): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('2D canvas context unavailable')
  return [canvas, context]
}

function finish(canvas: HTMLCanvasElement, repeatX = false): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = repeatX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.needsUpdate = true
  return texture
}

/**
 * Equirectangular planet surface. Noise is sampled around a circle in the first
 * two dimensions so the texture tiles seamlessly at the date line.
 */
export function createPlanetSurface(spec: PlanetTextureSpec, size = 384): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(size)
  const noise = makeNoise2D(1337)
  const rand = mulberry32(9173)
  const palette = spec.palette.map(hexToRgb)
  const image = ctx.createImageData(size, size)

  for (let y = 0; y < size; y += 1) {
    const v = y / size
    for (let x = 0; x < size; x += 1) {
      const u = x / size
      const theta = u * Math.PI * 2
      const nx = Math.cos(theta) * 2.4 + v * 3.1
      const ny = Math.sin(theta) * 2.4 + v * 6.7
      const n = fbm(noise, nx, ny, 5, 2.03, 0.52)
      const band = Math.sin((v * spec.bands + n * spec.warp) * Math.PI * 2) * 0.5 + 0.5
      const value = clamp(n * (1 - spec.contrast) + band * spec.contrast)
      const latitude = 0.84 + 0.16 * Math.sin(v * Math.PI)
      const color = samplePalette(palette, value)
      const offset = (y * size + x) * 4
      image.data[offset] = clamp((color[0] * latitude) / 255) * 255
      image.data[offset + 1] = clamp((color[1] * latitude) / 255) * 255
      image.data[offset + 2] = clamp((color[2] * latitude) / 255) * 255
      image.data[offset + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)

  if (spec.craters > 0) {
    for (let i = 0; i < spec.craters; i += 1) {
      const cx = rand() * size
      const cy = size * 0.08 + rand() * size * 0.84
      const radius = 1.5 + Math.pow(rand(), 2.4) * size * 0.05
      const gradient = ctx.createRadialGradient(
        cx - radius * 0.32,
        cy - radius * 0.32,
        radius * 0.06,
        cx,
        cy,
        radius,
      )
      gradient.addColorStop(0, 'rgba(0,0,0,0.22)')
      gradient.addColorStop(0.55, 'rgba(0,0,0,0.06)')
      gradient.addColorStop(0.86, 'rgba(255,255,255,0.12)')
      gradient.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  if (spec.poleTint) {
    const tint = spec.poleTint
    const cap = ctx.createLinearGradient(0, 0, 0, size)
    cap.addColorStop(0, tint)
    cap.addColorStop(0.12, 'rgba(0,0,0,0)')
    cap.addColorStop(0.88, 'rgba(0,0,0,0)')
    cap.addColorStop(1, tint)
    ctx.globalAlpha = 0.55
    ctx.fillStyle = cap
    ctx.fillRect(0, 0, size, size)
    ctx.globalAlpha = 1
  }

  return finish(canvas, true)
}

/** Boiling photosphere for the sun and for every star staged in the deep field. */
export function createSunSurface(
  size = 512,
  seed = 42,
  paletteHex: string[] = ['#FF5A1F', '#FF9B3D', '#FFD27A', '#FFF6DC'],
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(size)
  const noise = makeNoise2D(seed)
  const palette = paletteHex.map(hexToRgb)
  const image = ctx.createImageData(size, size)

  for (let y = 0; y < size; y += 1) {
    const v = y / size
    for (let x = 0; x < size; x += 1) {
      const theta = (x / size) * Math.PI * 2
      const n = fbm(noise, Math.cos(theta) * 3.2 + v * 2.3, Math.sin(theta) * 3.2 + v * 4.4, 6, 2.1, 0.55)
      const color = samplePalette(palette, clamp(Math.pow(n, 1.25) * 1.15))
      const offset = (y * size + x) * 4
      image.data[offset] = color[0]
      image.data[offset + 1] = color[1]
      image.data[offset + 2] = color[2]
      image.data[offset + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return finish(canvas, true)
}

/** Soft radial glow, used for sprites, coronas and the galactic core. */
export function createGlowTexture(
  size = 256,
  stops: Array<[number, string]> = [
    [0, 'rgba(255,255,255,1)'],
    [0.18, 'rgba(255,255,255,0.72)'],
    [0.42, 'rgba(255,255,255,0.22)'],
    [0.72, 'rgba(255,255,255,0.05)'],
    [1, 'rgba(255,255,255,0)'],
  ],
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(size)
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  for (const [offset, color] of stops) gradient.addColorStop(offset, color)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

/** Volumetric-looking nebula puff: fbm alpha with an elliptical falloff. */
export function createNebulaTexture(size = 256, seed = 7): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(size)
  const noise = makeNoise2D(seed)
  const image = ctx.createImageData(size, size)
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = x / size
      const v = y / size
      const dx = (u - 0.5) * 2
      const dy = (v - 0.5) * 2
      const radial = clamp(1 - Math.sqrt(dx * dx + dy * dy))
      const n = fbm(noise, u * 5.2, v * 5.2, 6, 2.08, 0.56)
      const alpha = clamp(Math.pow(radial, 1.4) * Math.pow(clamp(n * 1.35), 1.6) * 1.5)
      const offset = (y * size + x) * 4
      image.data[offset] = 255
      image.data[offset + 1] = 255
      image.data[offset + 2] = 255
      image.data[offset + 3] = alpha * 255
    }
  }
  ctx.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export type GalaxyTextureKind = 'spiral' | 'barred' | 'elliptical' | 'irregular'

/**
 * Distant galaxy sprite painted from a seeded point distribution. Spiral and
 * barred galaxies get arms, ellipticals get a smooth bulge, irregulars get
 * clumps. Rendered additively so the black of space stays black.
 */
export function createGalaxyTexture(
  size = 256,
  kind: GalaxyTextureKind = 'spiral',
  seed = 5,
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(size)
  const rand = mulberry32(seed)
  const center = size / 2
  const radius = size * 0.46

  const core = ctx.createRadialGradient(center, center, 0, center, center, size * 0.3)
  core.addColorStop(0, 'rgba(255,250,238,0.95)')
  core.addColorStop(0.35, 'rgba(255,232,206,0.42)')
  core.addColorStop(1, 'rgba(255,220,190,0)')
  ctx.fillStyle = core
  ctx.fillRect(0, 0, size, size)

  ctx.globalCompositeOperation = 'lighter'

  if (kind === 'barred') {
    const bar = ctx.createLinearGradient(center - radius * 0.62, center, center + radius * 0.62, center)
    bar.addColorStop(0, 'rgba(255,240,220,0)')
    bar.addColorStop(0.5, 'rgba(255,244,226,0.5)')
    bar.addColorStop(1, 'rgba(255,240,220,0)')
    ctx.fillStyle = bar
    ctx.fillRect(center - radius * 0.7, center - size * 0.035, radius * 1.4, size * 0.07)
  }

  // Soft halo behind the arms so the galaxy reads as light, not as dots.
  const halo = ctx.createRadialGradient(center, center, 0, center, center, radius)
  halo.addColorStop(0, 'rgba(214,222,255,0.20)')
  halo.addColorStop(0.45, 'rgba(160,170,255,0.09)')
  halo.addColorStop(1, 'rgba(120,130,255,0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, size, size)

  const arms = kind === 'barred' ? 2 : 4
  const twist = kind === 'barred' ? 4.0 : 4.8
  const spread = 0.3
  const count = kind === 'elliptical' ? 9000 : 11000

  for (let i = 0; i < count; i += 1) {
    let x = center
    let y = center

    if (kind === 'elliptical') {
      const r = Math.pow(rand(), 0.55) * radius
      const angle = rand() * Math.PI * 2
      x = center + Math.cos(angle) * r
      y = center + Math.sin(angle) * r * 0.66
    } else if (kind === 'irregular') {
      const r = Math.pow(rand(), 0.72) * radius * 0.85
      const angle = rand() * Math.PI * 2
      x = center + Math.cos(angle) * r + (rand() - 0.5) * size * 0.07
      y = center + Math.sin(angle) * r * 0.78
    } else {
      const arm = Math.floor(rand() * arms)
      const t = Math.pow(rand(), 0.62)
      const r = t * radius
      const angle = (arm / arms) * Math.PI * 2 + t * twist + (rand() - 0.5) * spread
      x = center + Math.cos(angle) * r
      y = center + Math.sin(angle) * r * 0.72
    }

    const edge = Math.min(1, Math.hypot(x - center, y - center) / radius)
    const alpha = 0.05 + (1 - edge) * 0.18 + rand() * 0.2
    const dotSize = 0.22 + Math.pow(rand(), 3) * 0.7
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`
    ctx.beginPath()
    ctx.arc(x, y, dotSize, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.globalCompositeOperation = 'source-over'

  // One cheap blur pass turns the point cloud into continuous starlight.
  const [softCanvas, softCtx] = createCanvas(size)
  softCtx.filter = 'blur(1.1px)'
  softCtx.drawImage(canvas, 0, 0)
  return finish(softCanvas)
}

export function disposeTexture(texture: THREE.Texture | null | undefined): void {
  texture?.dispose()
}