import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { GALAXY } from '@/data/galaxy'
import { GALAXY_CENTER } from '@/data/world'
import { clamp } from '@/lib/math'
import { gaussian, mulberry32 } from '@/lib/noise'
import { QUALITY_PRESETS } from '@/lib/quality'
import { createGlowTexture } from '@/lib/textures'
import { useExperienceStore } from '@/store/experienceStore'

const galaxyVertex = /* glsl */ `
  attribute float aScale;
  attribute vec3 aColor;
  attribute float aSeed;
  uniform float uTime;
  uniform float uSize;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float radius = length(p.xz);
    float angle = uTime * (0.02 + 7.0 / (radius + 80.0));
    float c = cos(angle);
    float s = sin(angle);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += sin(uTime * 0.42 + aSeed * 6.28318) * (0.4 + radius * 0.012);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(uSize * aScale * (560.0 / max(-mv.z, 1.0)), 0.7, 9.0);
    vColor = aColor;
    vAlpha = uOpacity;
  }
`

const galaxyFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float falloff = smoothstep(0.5, 0.0, d);
    float core = pow(falloff, 2.2);
    if (core * vAlpha < 0.003) discard;
    gl_FragColor = vec4(vColor * (0.75 + core * 1.7), core * vAlpha);
  }
`

const CORE = new THREE.Color('#fff0d4')
const INNER = new THREE.Color('#ffbe8c')
const MID = new THREE.Color('#9670ff')
const OUTER = new THREE.Color('#56b8f2')

function buildGalaxyGeometry(count: number, halo: number) {
  const rand = mulberry32(20240607)
  const total = count + halo
  const positions = new Float32Array(total * 3)
  const colors = new Float32Array(total * 3)
  const scales = new Float32Array(total)
  const seeds = new Float32Array(total)
  const color = new THREE.Color()
  const { radius, arms, spin, thickness } = GALAXY

  for (let i = 0; i < count; i += 1) {
    const r = Math.pow(rand(), 0.58) * radius
    const arm = i % arms
    const armAngle = (arm / arms) * Math.PI * 2
    const spinAngle = (r / radius) * spin * Math.PI
    const scatter = (0.14 + (1 - r / radius) * 0.34) * 0.5
    const angle = armAngle + spinAngle + gaussian(rand) * scatter

    const bulge = Math.exp(-r / (radius * 0.16))
    const x = Math.cos(angle) * r + gaussian(rand) * 4
    const z = Math.sin(angle) * r + gaussian(rand) * 4
    const y = gaussian(rand) * thickness * (0.22 + bulge * 1.5)

    positions[i * 3] = x
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = z

    const t = r / radius
    if (t < 0.14) color.copy(CORE).lerp(INNER, t / 0.14)
    else if (t < 0.42) color.copy(INNER).lerp(MID, (t - 0.14) / 0.28)
    else color.copy(MID).lerp(OUTER, clamp((t - 0.42) / 0.58))

    const brightness = 0.5 + rand() * 0.55
    colors[i * 3] = color.r * brightness
    colors[i * 3 + 1] = color.g * brightness
    colors[i * 3 + 2] = color.b * brightness

    scales[i] = (0.45 + Math.pow(rand(), 2.4) * 1.5) * (1 + bulge * 0.5)
    seeds[i] = rand()
  }

  for (let i = 0; i < halo; i += 1) {
    const index = count + i
    const r = Math.pow(rand(), 0.7) * radius * 1.18
    const theta = rand() * Math.PI * 2
    const vertical = gaussian(rand) * radius * 0.09 * (0.4 + r / radius)

    positions[index * 3] = Math.cos(theta) * r
    positions[index * 3 + 1] = vertical
    positions[index * 3 + 2] = Math.sin(theta) * r

    color.copy(OUTER).lerp(MID, rand() * 0.7)
    colors[index * 3] = color.r * 0.28
    colors[index * 3 + 1] = color.g * 0.28
    colors[index * 3 + 2] = color.b * 0.28

    scales[index] = 0.35 + rand() * 0.6
    seeds[index] = rand()
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geometry.computeBoundingSphere()
  return geometry
}

export function Galaxy() {
  const quality = useExperienceStore((state) => state.quality)
  const preset = QUALITY_PRESETS[quality]
  const groupRef = useRef<THREE.Group>(null)

  const geometry = useMemo(
    () => buildGalaxyGeometry(preset.galaxyStars, preset.galaxyHalo),
    [preset.galaxyStars, preset.galaxyHalo],
  )

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: galaxyVertex,
        fragmentShader: galaxyFragment,
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: 6.2 },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  useFrame(() => {
    material.uniforms.uTime.value = journey.time
    material.uniforms.uOpacity.value = stage.galaxyOpacity
    if (groupRef.current) {
      groupRef.current.rotation.y = 0.4 + journey.progress * 0.32
    }
  })

  return (
    <group position={GALAXY_CENTER as unknown as [number, number, number]} rotation={[-0.06, 0.4, 0.05]} ref={groupRef}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}

export function GalacticCore() {
  const glow = useMemo(() => createGlowTexture(256), [])
  const groupRef = useRef<THREE.Group>(null)
  const coreMaterial = useRef<THREE.SpriteMaterial>(null)
  const haloMaterial = useRef<THREE.SpriteMaterial>(null)

  useEffect(() => () => glow.dispose(), [glow])

  useFrame(() => {
    const opacity = clamp(stage.coreGlow) * clamp(stage.galaxyOpacity)
    if (coreMaterial.current) coreMaterial.current.opacity = 0.65 * opacity
    if (haloMaterial.current) haloMaterial.current.opacity = 0.18 * opacity
    if (groupRef.current && !journey.reducedMotion) {
      groupRef.current.rotation.z = journey.time * 0.01
    }
  })

  return (
    <group position={GALAXY_CENTER as unknown as [number, number, number]} ref={groupRef}>
      <sprite scale={[118, 118, 1]}>
        <spriteMaterial
          ref={coreMaterial}
          map={glow}
          color="#ffe7c4"
          transparent
          opacity={0}
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      <sprite scale={[430, 430, 1]}>
        <spriteMaterial
          ref={haloMaterial}
          map={glow}
          color="#7654ff"
          transparent
          opacity={0}
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  )
}