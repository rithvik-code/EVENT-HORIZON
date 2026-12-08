import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { stellarStageProgress } from '@/animation/deepTimeline'
import { smoothstep } from '@/lib/math'
import { STELLAR_STAGES } from '@/data/stellar'
import { createGlowTexture, createSunSurface, disposeTexture } from '@/lib/textures'

const STAGE = STELLAR_STAGES[2]

/** 03 — hydrogen fusion ignites and the star holds its equilibrium. */
export function MainSequenceStar() {
  const groupRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Mesh>(null)
  const coronaRef = useRef<THREE.Sprite>(null)

  const surface = useMemo(
    () => createSunSurface(384, 17, ['#FFE9A8', '#FFF6D2', '#FFFFFF', '#F4FBFF']),
    [],
  )
  const glow = useMemo(() => createGlowTexture(192), [])

  useEffect(() => {
    return () => {
      disposeTexture(surface)
      disposeTexture(glow)
    }
  }, [surface, glow])

  const worldPosition = useMemo(() => new THREE.Vector3(...STAGE.position), [])

  useFrame((state) => {
    const reveal = stellarStageProgress(2)
    const distance = state.camera.position.distanceTo(worldPosition)
    const near = smoothstep(150, 300, distance)
    const visibility = stage.stellarOpacity
    const active = visibility * Math.min(reveal * 1.5, 1) * near
    if (groupRef.current) groupRef.current.visible = active > 0.004
    if (bodyRef.current) {
      const pulse = journey.reducedMotion ? 1 : 1 + Math.sin(journey.time * 0.7) * 0.012
      bodyRef.current.scale.setScalar((0.55 + reveal * 0.45) * pulse)
      bodyRef.current.rotation.y = journey.reducedMotion ? 0.4 : journey.time * 0.05
      const material = bodyRef.current.material as THREE.MeshBasicMaterial
      material.opacity = active
      bodyRef.current.visible = active > 0.01
    }
    if (coronaRef.current) {
      coronaRef.current.material.opacity = active * 0.6
      coronaRef.current.scale.setScalar(190 + reveal * 60)
    }
  })

  return (
    <group ref={groupRef} position={STAGE.position as unknown as [number, number, number]} visible={false}>
      <mesh ref={bodyRef}>
        <sphereGeometry args={[STAGE.radius, 48, 32]} />
        <meshBasicMaterial map={surface} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <sprite ref={coronaRef} scale={[220, 220, 1]}>
        <spriteMaterial
          map={glow}
          color="#bcdcff"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  )
}