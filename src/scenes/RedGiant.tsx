import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { stellarStageProgress } from '@/animation/deepTimeline'
import { smoothstep } from '@/lib/math'
import { STELLAR_STAGES } from '@/data/stellar'
import { createGlowTexture, createSunSurface, disposeTexture } from '@/lib/textures'

const STAGE = STELLAR_STAGES[3]

const envelopeVertex = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPosW = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const envelopeFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vec3 normal = normalize(vNormalW);
    vec3 viewDirection = normalize(cameraPosition - vPosW);
    float rim = pow(1.0 - abs(dot(normal, viewDirection)), 1.4);
    float alpha = (0.08 + rim * 0.85) * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor * (0.7 + rim * 0.8), alpha);
  }
`

/** 04 — the envelope swells and cools; fusion moves into a shell. */
export function RedGiant() {
  const groupRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Mesh>(null)
  const envelopeRef = useRef<THREE.Mesh>(null)

  const surface = useMemo(
    () => createSunSurface(384, 29, ['#8F1F12', '#D9481F', '#FF8A4A', '#FFD2A0']),
    [],
  )
  const glow = useMemo(() => createGlowTexture(192), [])

  const envelopeMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: envelopeVertex,
        fragmentShader: envelopeFragment,
        uniforms: {
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color('#ff7a4a') },
        },
        transparent: true,
        depthWrite: false,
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
      envelopeMaterial.dispose()
    }
  }, [surface, glow, envelopeMaterial])

  const worldPosition = useMemo(() => new THREE.Vector3(...STAGE.position), [])

  useFrame((state) => {
    const reveal = stellarStageProgress(3)
    const distance = state.camera.position.distanceTo(worldPosition)
    const near = smoothstep(150, 300, distance)
    const visibility = stage.stellarOpacity
    const active = visibility * Math.min(reveal * 1.5, 1) * near
    if (groupRef.current) groupRef.current.visible = active > 0.004
    if (bodyRef.current) {
      const pulse = journey.reducedMotion ? 1 : 1 + Math.sin(journey.time * 0.4) * 0.018
      bodyRef.current.scale.setScalar((0.35 + reveal * 0.65) * pulse)
      bodyRef.current.rotation.y = journey.reducedMotion ? 0 : journey.time * 0.03
      const material = bodyRef.current.material as THREE.MeshBasicMaterial
      material.opacity = active
      bodyRef.current.visible = active > 0.01
    }
    if (envelopeRef.current) {
      const pulse = journey.reducedMotion ? 1 : 1 + Math.sin(journey.time * 0.3 + 1.2) * 0.03
      envelopeRef.current.scale.setScalar((0.3 + reveal * 0.7) * pulse)
      envelopeMaterial.uniforms.uOpacity.value = active * 0.5
      envelopeRef.current.visible = active > 0.01
    }
  })

  return (
    <group ref={groupRef} position={STAGE.position as unknown as [number, number, number]} visible={false}>
      <mesh ref={bodyRef}>
        <sphereGeometry args={[STAGE.radius, 48, 32]} />
        <meshBasicMaterial map={surface} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={envelopeRef} material={envelopeMaterial}>
        <sphereGeometry args={[STAGE.radius * 1.45, 32, 24]} />
      </mesh>
      <sprite scale={[420, 420, 1]}>
        <spriteMaterial
          map={glow}
          color="#ff6a3a"
          transparent
          opacity={0.18}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  )
}