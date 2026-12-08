import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { supernovaState } from '@/animation/deepTimeline'
import { DEEP } from '@/data/deep'
import { clamp, smoothstep } from '@/lib/math'
import { createGlowTexture, createNebulaTexture, createSunSurface, disposeTexture } from '@/lib/textures'
import supernovaVert from '@/shaders/supernova.vert?raw'
import supernovaFrag from '@/shaders/supernova.frag?raw'
import { Shockwave } from './Shockwave'
import { StellarDebris } from './StellarDebris'

const STAR_RADIUS = 44

/**
 * The Build 02 climax. Every value — brightness, ejecta radius, shell opacity,
 * debris travel — is a pure function of scroll progress, so the sequence runs
 * backwards as naturally as it runs forwards.
 */
export function Supernova() {
  const groupRef = useRef<THREE.Group>(null)
  const starRef = useRef<THREE.Mesh>(null)
  const flashRef = useRef<THREE.Sprite>(null)
  const coronaRef = useRef<THREE.Sprite>(null)
  const shellRef = useRef<THREE.Mesh>(null)
  const remnantRef = useRef<THREE.Sprite>(null)
  const pulsarRef = useRef<THREE.Sprite>(null)
  const flashScale = useRef(1)

  const surface = useMemo(
    () => createSunSurface(384, 53, ['#FF7A2A', '#FFC074', '#FFF0C8', '#FFFFFF']),
    [],
  )
  const glow = useMemo(() => createGlowTexture(192), [])
  const remnantTexture = useMemo(() => createNebulaTexture(192, 67), [])

  const shellMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: supernovaVert,
        fragmentShader: supernovaFrag,
        uniforms: {
          uExplosion: { value: 0 },
          uOpacity: { value: 0 },
          uColorCore: { value: new THREE.Color('#fff1cf') },
          uColorEdge: { value: new THREE.Color('#ff5a3c') },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      disposeTexture(surface)
      disposeTexture(glow)
      disposeTexture(remnantTexture)
      shellMaterial.dispose()
    }
  }, [surface, glow, remnantTexture, shellMaterial])

  useFrame(() => {
    const { brightness, explosion, shockwave, remnant } = supernovaState()
    const visibility = stage.supernovaOpacity
    if (groupRef.current) groupRef.current.visible = visibility > 0.004

    // The star: swells and whitens as it burns through its fuel, then is
    // consumed by the blast.
    if (starRef.current) {
      const consumed = 1 - smoothstep(0.02, 0.22, explosion)
      const swell = 1 + brightness * 0.18 + shockwave * 0.1
      starRef.current.scale.setScalar(swell * (0.75 + consumed * 0.25))
      starRef.current.rotation.y = journey.reducedMotion ? 0 : journey.time * 0.04
      const material = starRef.current.material as THREE.MeshBasicMaterial
      material.opacity = visibility * consumed
      material.color.setRGB(1, 0.82 + brightness * 0.18, 0.58 + brightness * 0.42)
      starRef.current.visible = material.opacity > 0.015
    }

    if (coronaRef.current) {
      coronaRef.current.material.opacity = visibility * (0.35 + brightness * 0.6) * (1 - explosion * 0.7)
      coronaRef.current.scale.setScalar(260 + brightness * 260 + explosion * 200)
    }

    if (flashRef.current) {
      const ramp = Math.pow(clamp(brightness) * explosion + explosion * 0.6, 1.2)
      flashScale.current = 110 + ramp * 520
      flashRef.current.scale.setScalar(flashScale.current)
      flashRef.current.material.opacity =
        visibility * clamp(ramp * 1.1) * (1 - smoothstep(0.25, 0.8, shockwave)) * (1 - remnant)
      flashRef.current.visible = flashRef.current.material.opacity > 0.01
    }

    shellMaterial.uniforms.uExplosion.value = explosion
    shellMaterial.uniforms.uOpacity.value =
      visibility *
      explosion *
      0.85 *
      (1 - smoothstep(0.45, 0.95, shockwave)) *
      (1 - remnant * 0.7)
    if (shellRef.current) {
      shellRef.current.scale.setScalar(STAR_RADIUS * 0.8 + explosion * (165 + shockwave * 90))
    }

    if (remnantRef.current) {
      remnantRef.current.material.opacity = visibility * remnant * 0.15
      remnantRef.current.scale.setScalar(460 + remnant * 300)
    }

    if (pulsarRef.current) {
      const blink = journey.reducedMotion ? 1 : 0.65 + Math.sin(journey.time * 3.2) * 0.35
      pulsarRef.current.material.opacity = visibility * remnant * blink
      pulsarRef.current.scale.setScalar(26 + shockwave * 10)
    }

  })

  return (
    <group
      ref={groupRef}
      position={DEEP.supernovaPosition as unknown as [number, number, number]}
      visible={false}
    >
      <mesh ref={starRef}>
        <sphereGeometry args={[STAR_RADIUS, 48, 32]} />
        <meshBasicMaterial map={surface} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>

      <sprite ref={coronaRef} scale={[260, 260, 1]}>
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

      <sprite ref={flashRef} scale={[120, 120, 1]}>
        <spriteMaterial
          map={glow}
          color="#fff4de"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      <mesh ref={shellRef} material={shellMaterial}>
        <sphereGeometry args={[1, 56, 40]} />
      </mesh>

      {false && <Shockwave />}
      {false && <StellarDebris />}

      <sprite ref={remnantRef} scale={[380, 320, 1]}>
        <spriteMaterial
          map={remnantTexture}
          color="#6f52c8"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      <sprite ref={pulsarRef} scale={[26, 26, 1]}>
        <spriteMaterial
          map={glow}
          color="#bfe9ff"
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