import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import {
  DEEP_GALAXY_FIELD,
  NAMED_GALAXIES,
  type DeepGalaxy,
  type GalaxyKind,
} from '@/data/deep'
import { smoothstep } from '@/lib/math'
import { mulberry32 } from '@/lib/noise'
import { QUALITY_PRESETS } from '@/lib/quality'
import { createGalaxyTexture, createNebulaTexture, disposeTexture } from '@/lib/textures'
import { useExperienceStore } from '@/store/experienceStore'
import galaxyFrag from '@/shaders/galaxy.frag?raw'
import nebulaVert from '@/shaders/nebula.vert?raw'
import starFrag from '@/shaders/star.frag?raw'
import starVert from '@/shaders/star.vert?raw'

const KINDS: GalaxyKind[] = ['spiral', 'barred', 'elliptical', 'irregular']

function buildField(count: number): DeepGalaxy[] {
  const rand = mulberry32(7717)
  const field: DeepGalaxy[] = []
  const [zNear, zFar] = DEEP_GALAXY_FIELD.zRange
  for (let i = 0; i < count; i += 1) {
    const kind = KINDS[Math.floor(rand() * KINDS.length)]
    field.push({
      id: `deep-field-${i}`,
      kind,
      position: [
        -20 + (rand() - 0.5) * DEEP_GALAXY_FIELD.span,
        40 + (rand() - 0.5) * DEEP_GALAXY_FIELD.height,
        zNear + rand() * (zFar - zNear),
      ],
      scale: 90 + Math.pow(rand(), 2.4) * 760,
      rotation: rand() * Math.PI * 2,
      tint: DEEP_GALAXY_FIELD.tint[Math.floor(rand() * DEEP_GALAXY_FIELD.tint.length)],
    })
  }
  return field
}

function GalaxyInstances({ items, texture }: { items: DeepGalaxy[]; texture: THREE.Texture }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)

  const geometry = useMemo(() => {
    const next = new THREE.PlaneGeometry(1, 1)
    const seeds = new Float32Array(items.length)
    const colors = new Float32Array(items.length * 3)
    const opacities = new Float32Array(items.length)
    const color = new THREE.Color()

    items.forEach((item, index) => {
      seeds[index] = (item.rotation / (Math.PI * 2)) % 1
      color.set(item.tint)
      colors[index * 3] = color.r
      colors[index * 3 + 1] = color.g
      colors[index * 3 + 2] = color.b
      opacities[index] = item.annotation ? 1 : 0.5 + (index % 4) * 0.12
    })

    next.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1))
    next.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3))
    next.setAttribute('aOpacity', new THREE.InstancedBufferAttribute(opacities, 1))
    return next
  }, [items])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: nebulaVert,
        fragmentShader: galaxyFrag,
        uniforms: {
          uMap: { value: texture },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [texture],
  )

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const matrix = new THREE.Matrix4()
    items.forEach((item, index) => {
      matrix.makeScale(item.scale, item.scale, 1)
      matrix.setPosition(item.position[0], item.position[1], item.position[2])
      mesh.setMatrixAt(index, matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [items])

  useFrame(() => {
    material.uniforms.uOpacity.value = stage.deepOpacity
  })

  if (items.length === 0) return null
  return (
    <instancedMesh ref={meshRef} args={[geometry, material, items.length]} frustumCulled={false} />
  )
}

function buildDeepStars(count: number) {
  const rand = mulberry32(9182)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const palette = ['#cfe2ff', '#ffffff', '#d9c6ff', '#ffe6c4', '#9fd8ff'].map(
    (value) => new THREE.Color(value),
  )
  const color = new THREE.Color()

  for (let i = 0; i < count; i += 1) {
    const near = rand() > 0.7
    positions[i * 3] = -20 + (rand() - 0.5) * (near ? 900 : 3400)
    positions[i * 3 + 1] = 40 + (rand() - 0.5) * (near ? 600 : 1900)
    positions[i * 3 + 2] = -900 - rand() * 6000

    color.copy(palette[Math.floor(rand() * palette.length)])
    color.multiplyScalar(0.55 + rand() * 0.6)
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b

    sizes[i] = near ? 3 + Math.pow(rand(), 2) * 9 : 2 + Math.pow(rand(), 2) * 4.5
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

function IntergalacticStars({ count }: { count: number }) {
  const geometry = useMemo(() => buildDeepStars(count), [count])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: starVert,
        fragmentShader: starFrag,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uPixelRatio: { value: 1 },
          uDrift: { value: 1.4 },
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

  useFrame((state) => {
    material.uniforms.uTime.value = journey.reducedMotion ? 0 : journey.time
    material.uniforms.uOpacity.value = stage.deepOpacity
    material.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2)
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}

function DeepMist() {
  const puffs = useMemo(
    () => [
      { position: [-420, 90, -2200] as [number, number, number], scale: 2600, color: '#4b3f9e', seed: 13 },
      { position: [520, -120, -3400] as [number, number, number], scale: 3200, color: '#2c4f9e', seed: 29 },
      { position: [-260, 180, -5000] as [number, number, number], scale: 3000, color: '#5b3f9e', seed: 47 },
      { position: [380, 60, -6400] as [number, number, number], scale: 3600, color: '#7a3f6e', seed: 61 },
    ],
    [],
  )
  const textures = useMemo(() => puffs.map((puff) => createNebulaTexture(192, puff.seed)), [puffs])
  const materials = useRef<Array<THREE.SpriteMaterial | null>>([])

  useEffect(() => () => textures.forEach(disposeTexture), [textures])

  useFrame(() => {
    materials.current.forEach((material) => {
      if (!material) return
      material.opacity = 0.16 * stage.deepOpacity
    })
  })

  return (
    <group>
      {puffs.map((puff, index) => (
        <sprite key={puff.seed} position={puff.position} scale={[puff.scale, puff.scale * 0.8, 1]}>
          <spriteMaterial
            ref={(material) => {
              materials.current[index] = material
            }}
            map={textures[index]}
            color={puff.color}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      ))}
    </group>
  )
}

function DeepAnnotations() {
  const refs = useRef<Array<HTMLDivElement | null>>([])
  const direction = useMemo(() => new THREE.Vector3(), [])
  const toGalaxy = useMemo(() => new THREE.Vector3(), [])
  const point = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    state.camera.getWorldDirection(direction)

    NAMED_GALAXIES.forEach((galaxy, index) => {
      const element = refs.current[index]
      if (!element) return
      point.set(galaxy.position[0], galaxy.position[1], galaxy.position[2])
      toGalaxy.copy(point).sub(state.camera.position)
      const distance = toGalaxy.length()
      const facing = toGalaxy.normalize().dot(direction)
      const near = smoothstep(420, 800, distance)
      const far = 1 - smoothstep(2600, 3800, distance)
      const visible = facing > 0.15 ? near * far : 0
      element.style.opacity = String(visible * stage.deepOpacity)
    })
  })

  return (
    <>
      {NAMED_GALAXIES.map((galaxy, index) => (
        <Html
          key={galaxy.id}
          position={[galaxy.position[0], galaxy.position[1] + galaxy.scale * 0.34, galaxy.position[2]]}
          center
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className="annotation"
            ref={(element) => {
              refs.current[index] = element
            }}
            style={{ opacity: 0 }}
          >
            <span className="annotation__name">{galaxy.annotation?.name}</span>
            <span className="annotation__meta">
              {galaxy.annotation?.classification} · {galaxy.annotation?.distance}
            </span>
          </div>
        </Html>
      ))}
    </>
  )
}

/**
 * The deep field after the Milky Way: layered instanced galaxies, two depths of
 * stars and low-lying mist. Everything is additive, so the void stays black.
 */
export function DeepUniverse() {
  const quality = useExperienceStore((state) => state.quality)
  const preset = QUALITY_PRESETS[quality]
  const groupRef = useRef<THREE.Group>(null)

  const textures = useMemo(
    () => ({
      spiral: createGalaxyTexture(256, 'spiral', 17),
      barred: createGalaxyTexture(256, 'barred', 23),
      elliptical: createGalaxyTexture(224, 'elliptical', 31),
      irregular: createGalaxyTexture(224, 'irregular', 43),
    }),
    [],
  )

  useEffect(() => {
    return () => {
      Object.values(textures).forEach(disposeTexture)
    }
  }, [textures])

  const field = useMemo(() => buildField(preset.deepGalaxies), [preset.deepGalaxies])

  const groups = useMemo(
    () =>
      KINDS.map((kind) => ({
        kind,
        items: [...NAMED_GALAXIES.filter((galaxy) => galaxy.kind === kind), ...field.filter((galaxy) => galaxy.kind === kind)],
      })),
    [field],
  )

  useFrame(() => {
    if (groupRef.current) groupRef.current.visible = stage.deepOpacity > 0.004
  })

  return (
    <group ref={groupRef} visible={false}>
      {groups.map((group) =>
        group.items.length > 0 ? (
          <GalaxyInstances key={group.kind} items={group.items} texture={textures[group.kind]} />
        ) : null,
      )}
      <IntergalacticStars count={preset.deepStars} />
      <DeepMist />
      <DeepAnnotations />
    </group>
  )
}