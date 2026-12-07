import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { damp } from '@/lib/math'
import { mulberry32 } from '@/lib/noise'
import { QUALITY_PRESETS } from '@/lib/quality'
import { useExperienceStore } from '@/store/experienceStore'

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.74 + 0.26 * sin(uTime * 0.8 + aPhase * 6.28318);
    vAlpha = twinkle * uOpacity;
    vColor = aColor;
    gl_PointSize = clamp(aSize * uPixelRatio * (300.0 / max(-mv.z, 1.0)), 0.7, 7.0);
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.04, d);
    alpha *= alpha;
    if (alpha * vAlpha < 0.004) discard;
    gl_FragColor = vec4(vColor, alpha * vAlpha);
  }
`

interface StarLayer {
  count: number
  inner: number
  outer: number
  sizeMin: number
  sizeMax: number
  band: number
  brightness: number
  seed: number
}

function buildStarGeometry(layer: StarLayer): THREE.BufferGeometry {
  const { count, inner, outer, sizeMin, sizeMax, band, brightness, seed } = layer
  const rand = mulberry32(seed)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)

  const palette = [
    new THREE.Color('#d9e8ff'),
    new THREE.Color('#ffffff'),
    new THREE.Color('#ffe3c4'),
    new THREE.Color('#a9c8ff'),
    new THREE.Color('#e9d9ff'),
  ]
  const color = new THREE.Color()

  for (let i = 0; i < count; i += 1) {
    const u = rand() * 2 - 1
    const theta = rand() * Math.PI * 2
    const radial = Math.sqrt(Math.max(1 - u * u, 0))
    let x = radial * Math.cos(theta)
    let y = u
    let z = radial * Math.sin(theta)
    if (band > 0) {
      y *= 1 - band
      const length = Math.hypot(x, y, z) || 1
      x /= length
      y /= length
      z /= length
    }
    const radius = inner + Math.pow(rand(), 1.7) * (outer - inner)
    positions[i * 3] = x * radius
    positions[i * 3 + 1] = y * radius
    positions[i * 3 + 2] = z * radius

    color.copy(palette[Math.floor(rand() * palette.length)])
    const warmth = rand()
    if (warmth > 0.86) color.lerp(palette[2], 0.5)
    color.multiplyScalar(brightness * (0.6 + rand() * 0.6))
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b

    sizes[i] = sizeMin + Math.pow(rand(), 2.2) * (sizeMax - sizeMin)
    phases[i] = rand()
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  geometry.computeBoundingSphere()
  return geometry
}

export function Starfield() {
  const quality = useExperienceStore((state) => state.quality)
  const reducedMotion = useExperienceStore((state) => state.reducedMotion)
  const preset = QUALITY_PRESETS[quality]
  const groupRef = useRef<THREE.Group>(null)
  const opacity = useRef(0)

  const layers = useMemo<StarLayer[]>(
    () => [
      {
        count: Math.round(preset.stars * 0.58),
        inner: 2300,
        outer: 3200,
        sizeMin: 5,
        sizeMax: 24,
        band: 0.62,
        brightness: 0.85,
        seed: 8811,
      },
      {
        count: Math.round(preset.stars * 0.32),
        inner: 1500,
        outer: 2400,
        sizeMin: 4,
        sizeMax: 16,
        band: 0.35,
        brightness: 0.6,
        seed: 3311,
      },
      {
        count: Math.round(preset.stars * 0.1),
        inner: 900,
        outer: 1500,
        sizeMin: 3,
        sizeMax: 12,
        band: 0.15,
        brightness: 0.4,
        seed: 7711,
      },
    ],
    [preset.stars],
  )

  const geometries = useMemo(() => layers.map(buildStarGeometry), [layers])

  const materials = useMemo(
    () =>
      layers.map(
        () =>
          new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
              uTime: { value: 0 },
              uOpacity: { value: 0 },
              uPixelRatio: { value: 1 },
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            toneMapped: false,
          }),
      ),
    [layers],
  )

  useEffect(() => {
    return () => {
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
    }
  }, [geometries, materials])

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05)
    opacity.current = damp(opacity.current, 1, 1.1, step)
    const pixelRatio = state.gl.getPixelRatio()
    materials.forEach((material) => {
      material.uniforms.uTime.value = reducedMotion ? 0 : journey.time
      material.uniforms.uOpacity.value = opacity.current * stage.starOpacity * (preset.twinkle ? 1 : 0.85)
      material.uniforms.uPixelRatio.value = Math.min(pixelRatio, 2)
    })
    if (groupRef.current) {
      // The shells follow the camera: stars read as infinitely distant, and the
      // field stays around the viewer all the way into the deep universe.
      groupRef.current.position.copy(state.camera.position)
      groupRef.current.rotation.y = journey.progress * 0.18
      groupRef.current.rotation.x = journey.progress * 0.06
    }
  })

  return (
    <group ref={groupRef}>
      {geometries.map((geometry, index) => (
        <points key={index} geometry={geometry} material={materials[index]} frustumCulled={false} />
      ))}
    </group>
  )
}

