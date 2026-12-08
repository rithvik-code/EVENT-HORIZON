import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { stage } from '@/animation/journey'
import { stellarStageProgress } from '@/animation/deepTimeline'
import { journey } from '@/animation/journey'
import { STELLAR_STAGES } from '@/data/stellar'
import { mulberry32 } from '@/lib/noise'
import { createNebulaTexture, disposeTexture } from '@/lib/textures'
import { useExperienceStore } from '@/store/experienceStore'
import starFrag from '@/shaders/star.frag?raw'
import starVert from '@/shaders/star.vert?raw'

const STAGE = STELLAR_STAGES[0]

const PUFFS: { position: [number, number, number]; scale: number; color: string; seed: number }[] = [
  { position: [-30, 6, 0], scale: 190, color: '#5b436f', seed: 3 },
  { position: [38, -12, -20], scale: 160, color: '#3d4a7a', seed: 9 },
  { position: [0, 26, -50], scale: 210, color: '#6b4a5e', seed: 15 },
  { position: [-14, -30, 40], scale: 150, color: '#3a3f74', seed: 21 },
  { position: [52, 20, 40], scale: 130, color: '#57406b', seed: 27 },
  { position: [-60, -6, -40], scale: 140, color: '#46416f', seed: 33 },
]

function buildDust(count: number) {
  const rand = mulberry32(5531)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const palette = ['#cdb9ff', '#9fb4ff', '#ffd9b8', '#ffffff'].map((value) => new THREE.Color(value))
  const color = new THREE.Color()

  for (let i = 0; i < count; i += 1) {
    const u = rand() * 2 - 1
    const theta = rand() * Math.PI * 2
    const radial = Math.sqrt(Math.max(1 - u * u, 0))
    const radius = 30 + Math.pow(rand(), 0.7) * 120
    positions[i * 3] = radial * Math.cos(theta) * radius
    positions[i * 3 + 1] = u * radius * 0.55
    positions[i * 3 + 2] = radial * Math.sin(theta) * radius

    color.copy(palette[Math.floor(rand() * palette.length)])
    color.multiplyScalar(0.4 + rand() * 0.5)
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b
    sizes[i] = 2 + Math.pow(rand(), 2) * 6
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

/** 01 — a cold molecular cloud beginning to fragment. */
export function StellarNursery() {
  const quality = useExperienceStore((state) => state.quality)
  const groupRef = useRef<THREE.Group>(null)
  const materials = useRef<Array<THREE.SpriteMaterial | null>>([])
  const clouds = useMemo(() => PUFFS.map((puff) => createNebulaTexture(160, puff.seed)), [])
  const dust = useMemo(() => buildDust(quality === 'high' ? 1600 : quality === 'medium' ? 900 : 420), [quality])

  const dustMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starVert,
        fragmentShader: starFrag,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uPixelRatio: { value: 1 },
          uDrift: { value: 1.1 },
          uPointerStrength: { value: 0 },
          uPointer: { value: new THREE.Vector3() },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      clouds.forEach(disposeTexture)
      dust.dispose()
      dustMaterial.dispose()
    }
  }, [clouds, dust, dustMaterial])

  useFrame((state) => {
    const reveal = stellarStageProgress(0)
    const visibility = stage.stellarOpacity
    materials.current.forEach((material, index) => {
      if (!material) return
      material.opacity = 0.34 * visibility * Math.min(reveal * 1.4, 1) * (0.85 + (index % 3) * 0.08)
    })
    dustMaterial.uniforms.uTime.value = state.clock.elapsedTime
    dustMaterial.uniforms.uOpacity.value = visibility * reveal * 0.9
    dustMaterial.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2)
    if (groupRef.current) {
      groupRef.current.visible = visibility > 0.004
      groupRef.current.rotation.y += journey.reducedMotion ? 0 : 0.0003
    }
  })

  return (
    <group ref={groupRef} position={STAGE.position as unknown as [number, number, number]} visible={false}>
      {PUFFS.map((puff, index) => (
        <sprite key={puff.seed} position={puff.position} scale={[puff.scale, puff.scale * 0.8, 1]}>
          <spriteMaterial
            ref={(material) => {
              materials.current[index] = material
            }}
            map={clouds[index]}
            color={puff.color}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      ))}
      <points geometry={dust} material={dustMaterial} frustumCulled={false} />
    </group>
  )
}