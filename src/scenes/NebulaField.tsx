import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { GALAXY_CENTER } from '@/data/world'
import { createNebulaTexture, createGlowTexture } from '@/lib/textures'

interface Puff {
  position: [number, number, number]
  scale: number
  color: string
  opacity: number
  seed: number
}

const PUFFS: Puff[] = [
  { position: [-260, 18, -140], scale: 520, color: '#7654ff', opacity: 0.3, seed: 11 },
  { position: [180, -12, 120], scale: 460, color: '#55d6ff', opacity: 0.22, seed: 23 },
  { position: [40, 60, -300], scale: 640, color: '#5b3bd6', opacity: 0.25, seed: 37 },
  { position: [-120, -70, 260], scale: 560, color: '#2f7fd6', opacity: 0.18, seed: 51 },
]

/**
 * Large additive puffs in the galactic plane give the star field a sense of
 * volume without a volumetric render pass.
 */
export function NebulaField() {
  const textures = useMemo(() => PUFFS.map((puff) => createNebulaTexture(192, puff.seed)), [])
  const glow = useMemo(() => createGlowTexture(128), [])
  const groupRef = useRef<THREE.Group>(null)
  const materials = useRef<Array<THREE.SpriteMaterial | null>>([])

  useEffect(() => {
    return () => {
      textures.forEach((texture) => texture.dispose())
      glow.dispose()
    }
  }, [textures, glow])

  useFrame(() => {
    materials.current.forEach((material, index) => {
      if (!material) return
      const puff = PUFFS[index]
      material.opacity = puff.opacity * stage.galaxyOpacity * (0.85 + Math.sin(journey.time * 0.12 + puff.seed) * 0.15)
    })
    if (groupRef.current && !journey.reducedMotion) {
      groupRef.current.rotation.y = journey.time * 0.004
    }
  })

  return (
    <group position={GALAXY_CENTER as unknown as [number, number, number]}>
      <group ref={groupRef}>
        {PUFFS.map((puff, index) => (
          <sprite key={puff.seed} position={puff.position} scale={[puff.scale, puff.scale * 0.72, 1]}>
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
      <sprite scale={[2400, 1400, 1]} position={[0, 0, -900]}>
        <spriteMaterial
          map={glow}
          color="#160f2e"
          transparent
          opacity={0.5}
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  )
}