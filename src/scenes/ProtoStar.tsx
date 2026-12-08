import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { stellarStageProgress } from '@/animation/deepTimeline'
import { STELLAR_STAGES } from '@/data/stellar'
import { createGlowTexture, createSunSurface, disposeTexture } from '@/lib/textures'

const STAGE = STELLAR_STAGES[1]

/** 02 — a rotating accretion disc feeding a protostar, with bipolar jets. */
export function ProtoStar() {
  const groupRef = useRef<THREE.Group>(null)
  const discRef = useRef<THREE.Mesh>(null)
  const outerRef = useRef<THREE.Mesh>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const coronaRef = useRef<THREE.Sprite>(null)
  const jetMaterials = useRef<Array<THREE.MeshBasicMaterial | null>>([])

  const surface = useMemo(
    () => createSunSurface(256, 71, ['#FF6A2A', '#FFA85C', '#FFD9A8', '#FFF4E2']),
    [],
  )
  const glow = useMemo(() => createGlowTexture(128), [])

  useEffect(() => {
    return () => {
      disposeTexture(surface)
      disposeTexture(glow)
    }
  }, [surface, glow])

  useFrame(() => {
    const reveal = stellarStageProgress(1)
    const visibility = stage.stellarOpacity
    const active = visibility * Math.min(reveal * 1.5, 1)
    if (groupRef.current) groupRef.current.visible = active > 0.004
    if (coreRef.current) {
      const scale = 0.55 + reveal * 0.45
      coreRef.current.scale.setScalar(scale)
      const material = coreRef.current.material as THREE.MeshBasicMaterial
      material.opacity = active
      coreRef.current.visible = active > 0.01
    }
    if (coronaRef.current) {
      coronaRef.current.material.opacity = active * 0.55
      coronaRef.current.scale.setScalar(70 + reveal * 30)
    }
    if (discRef.current) {
      discRef.current.rotation.z = journey.reducedMotion ? 0.6 : journey.time * 0.18
      ;(discRef.current.material as THREE.MeshBasicMaterial).opacity = active * 0.34
    }
    if (outerRef.current) {
      outerRef.current.rotation.z = journey.reducedMotion ? 0 : -journey.time * 0.1
      ;(outerRef.current.material as THREE.MeshBasicMaterial).opacity = active * 0.16
    }
    jetMaterials.current.forEach((material) => {
      if (material) material.opacity = active * 0.22
    })
  })

  return (
    <group ref={groupRef} position={STAGE.position as unknown as [number, number, number]} visible={false}>
      <mesh ref={coreRef}>
        <sphereGeometry args={[11, 40, 28]} />
        <meshBasicMaterial map={surface} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>

      <sprite ref={coronaRef} scale={[80, 80, 1]}>
        <spriteMaterial
          map={glow}
          color="#ffb27a"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      <mesh ref={discRef} rotation={[-Math.PI / 2.35, 0, 0]}>
        <ringGeometry args={[16, 46, 64]} />
        <meshBasicMaterial
          color="#ffb27a"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={outerRef} rotation={[-Math.PI / 2.35, 0, 0]}>
        <ringGeometry args={[44, 82, 64]} />
        <meshBasicMaterial
          color="#8f6bff"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 52, 0]}>
        <coneGeometry args={[7, 96, 18, 1, true]} />
        <meshBasicMaterial
          ref={(material) => {
            jetMaterials.current[0] = material
          }}
          color="#b48cff"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, -52, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[7, 96, 18, 1, true]} />
        <meshBasicMaterial
          ref={(material) => {
            jetMaterials.current[1] = material
          }}
          color="#b48cff"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}