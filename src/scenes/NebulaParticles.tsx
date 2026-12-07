import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { DEEP } from '@/data/deep'
import { mulberry32 } from '@/lib/noise'
import { QUALITY_PRESETS } from '@/lib/quality'
import { useExperienceStore } from '@/store/experienceStore'
import starFrag from '@/shaders/star.frag?raw'
import starVert from '@/shaders/star.vert?raw'

function buildDust(count: number) {
  const rand = mulberry32(6123)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const [cx, cy, cz] = DEEP.nebulaCenter
  const radius = DEEP.nebulaRadius
  const palette = ['#ffe9c9', '#d9e6ff', '#ffd0f0', '#c9f0ff', '#ffffff'].map(
    (value) => new THREE.Color(value),
  )
  const color = new THREE.Color()

  for (let i = 0; i < count; i += 1) {
    // Two shells: a wide dust halo and a dense inner core of glowing grains.
    const inner = rand() > 0.55
    const spread = inner ? radius * 0.42 : radius * 1.15
    positions[i * 3] = cx + (rand() - 0.5) * spread * 2.2
    positions[i * 3 + 1] = cy + (rand() - 0.5) * spread * 1.5
    positions[i * 3 + 2] = cz + (rand() - 0.5) * spread * 1.9

    color.copy(palette[Math.floor(rand() * palette.length)])
    color.multiplyScalar(inner ? 0.85 + rand() * 0.5 : 0.4 + rand() * 0.4)
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b

    sizes[i] = inner ? 4 + Math.pow(rand(), 2) * 14 : 2 + Math.pow(rand(), 2) * 6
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

/**
 * Depth-distributed dust. The pointer disturbs particles within a radius of the
 * cursor's projected position, which reads as brushing through the cloud.
 */
export function NebulaParticles() {
  const quality = useExperienceStore((state) => state.quality)
  const reducedMotion = useExperienceStore((state) => state.reducedMotion)
  const preset = QUALITY_PRESETS[quality]
  const { camera } = useThree()
  const geometry = useMemo(() => buildDust(preset.nebulaParticles), [preset.nebulaParticles])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starVert,
        fragmentShader: starFrag,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uPixelRatio: { value: 1 },
          uDrift: { value: 3.2 },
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

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  const ray = useMemo(() => new THREE.Vector3(), [])
  const pointer = useMemo(() => new THREE.Vector3(), [])
  const strength = useMemo(() => ({ value: 0 }), [])

  useFrame((state) => {
    material.uniforms.uTime.value = reducedMotion ? 0 : journey.time
    material.uniforms.uOpacity.value = stage.nebulaOpacity
    material.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2)

    // Project the cursor into the cloud's depth so the disturbance happens in
    // front of the camera rather than at the origin.
    const target = Math.min(Math.max(stage.nebulaOpacity, 0), 1)
    strength.value += ((journey.pointerActive && target > 0.05 ? 1 : 0) - strength.value) * 0.06
    material.uniforms.uPointerStrength.value = reducedMotion ? 0 : strength.value * 0.9

    ray.set(journey.pointerX, journey.pointerY, 0.5).unproject(camera)
    ray.sub(camera.position).normalize()
    pointer.copy(camera.position).addScaledVector(ray, 320)
    material.uniforms.uPointer.value.copy(pointer)
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}