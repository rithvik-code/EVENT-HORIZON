import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { DEEP, NEBULA_CLOUD_COLORS } from '@/data/deep'
import { mulberry32 } from '@/lib/noise'
import { QUALITY_PRESETS } from '@/lib/quality'
import { createNebulaTexture, disposeTexture } from '@/lib/textures'
import { useExperienceStore } from '@/store/experienceStore'
import nebulaFrag from '@/shaders/nebula.frag?raw'
import nebulaVert from '@/shaders/nebula.vert?raw'

interface Cloud {
  position: [number, number, number]
  scale: number
  color: string
  opacity: number
  seed: number
}

/**
 * Layered gas sheets. Each cloud is one instance of a single quad; the vertex
 * shader rebuilds the quad in camera space so the sheets always face the
 * viewer while the instance matrix places them in depth.
 */
function buildClouds(count: number): Cloud[] {
  const rand = mulberry32(4409)
  const clouds: Cloud[] = []
  const [cx, cy, cz] = DEEP.nebulaCenter
  const radius = DEEP.nebulaRadius

  for (let i = 0; i < count; i += 1) {
    const angle = rand() * Math.PI * 2
    const distance = Math.pow(rand(), 0.6) * radius
    const depthSpread = 0.55 + rand() * 0.9
    clouds.push({
      position: [
        cx + Math.cos(angle) * distance * 1.35,
        cy + (rand() - 0.5) * radius * 0.9,
        cz + Math.sin(angle) * distance * depthSpread - radius * 0.35,
      ],
      scale: 320 + Math.pow(rand(), 1.7) * 1150,
      color: NEBULA_CLOUD_COLORS[Math.floor(rand() * NEBULA_CLOUD_COLORS.length)],
      opacity: 0.34 + rand() * 0.46,
      seed: rand(),
    })
  }
  return clouds
}

export function Nebula() {
  const quality = useExperienceStore((state) => state.quality)
  const preset = QUALITY_PRESETS[quality]
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const clouds = useMemo(() => buildClouds(preset.nebulaClouds), [preset.nebulaClouds])
  const map = useMemo(() => createNebulaTexture(256, 91), [])

  const geometry = useMemo(() => {
    const next = new THREE.PlaneGeometry(1, 1)
    const seeds = new Float32Array(clouds.length)
    const colors = new Float32Array(clouds.length * 3)
    const opacities = new Float32Array(clouds.length)
    const color = new THREE.Color()

    clouds.forEach((cloud, index) => {
      seeds[index] = cloud.seed
      color.set(cloud.color)
      colors[index * 3] = color.r
      colors[index * 3 + 1] = color.g
      colors[index * 3 + 2] = color.b
      opacities[index] = cloud.opacity
    })

    next.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1))
    next.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3))
    next.setAttribute('aOpacity', new THREE.InstancedBufferAttribute(opacities, 1))
    return next
  }, [clouds])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: nebulaVert,
        fragmentShader: nebulaFrag,
        uniforms: {
          uMap: { value: map },
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uLayers: { value: preset.nebulaClouds > 5 ? 1 : 0 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [map, preset.nebulaClouds],
  )

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])
  useEffect(() => () => disposeTexture(map), [map])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const matrix = new THREE.Matrix4()
    clouds.forEach((cloud, index) => {
      matrix.makeScale(cloud.scale, cloud.scale * (0.72 + (index % 3) * 0.12), 1)
      matrix.setPosition(cloud.position[0], cloud.position[1], cloud.position[2])
      mesh.setMatrixAt(index, matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [clouds])

  useFrame(() => {
    material.uniforms.uTime.value = journey.reducedMotion ? 0 : journey.time
    material.uniforms.uOpacity.value = stage.nebulaOpacity
  })

  if (clouds.length === 0) return null
  return (
    <instancedMesh ref={meshRef} args={[geometry, material, clouds.length]} frustumCulled={false} />
  )
}