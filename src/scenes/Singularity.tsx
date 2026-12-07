import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { SOLAR_CENTER, WORLD } from '@/data/world'
import { clamp } from '@/lib/math'
import { createGlowTexture } from '@/lib/textures'

const ringVertex = /* glsl */ `
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const ringFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uInner;
  uniform float uOuter;

  varying vec3 vLocal;

  void main() {
    float radius = length(vLocal.xy);
    float t = clamp((radius - uInner) / max(uOuter - uInner, 0.001), 0.0, 1.0);
    float angle = atan(vLocal.y, vLocal.x);
    float streak = 0.55 + 0.45 * sin(angle * 26.0 + uTime * 0.75 + radius * 0.8);
    float edge = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.82, 1.0, t));
    vec3 color = mix(uColorA, uColorB, t);
    float alpha = edge * streak * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(color * (0.7 + streak * 0.8), alpha);
  }
`

const INNER = WORLD.singularity.radius + 1.4
const OUTER = WORLD.singularity.radius + 13

/**
 * A deliberate ending image: the light of the galaxy falls into a horizon.
 * It fades in only once the solar system has dissolved, so the sun is never
 * hidden by the silhouette.
 */
export function Singularity() {
  const glow = useMemo(() => createGlowTexture(256), [])
  const horizonMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const horizonRef = useRef<THREE.Mesh>(null)
  const lensMaterial = useRef<THREE.SpriteMaterial>(null)
  const accretionRef = useRef<THREE.Group>(null)

  const ringMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ringVertex,
        fragmentShader: ringFragment,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uColorA: { value: new THREE.Color('#ff3b4f') },
          uColorB: { value: new THREE.Color('#7654ff') },
          uInner: { value: INNER },
          uOuter: { value: OUTER },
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
      glow.dispose()
      ringMaterial.dispose()
    }
  }, [glow, ringMaterial])

  useFrame(() => {
    const opacity = clamp(stage.singularity)
    ringMaterial.uniforms.uTime.value = journey.time
    ringMaterial.uniforms.uOpacity.value = opacity * 0.9
    if (horizonMaterial.current) horizonMaterial.current.opacity = opacity
    if (lensMaterial.current) lensMaterial.current.opacity = opacity * 0.4
    if (accretionRef.current && !journey.reducedMotion) {
      accretionRef.current.rotation.z = journey.time * 0.05
    }
    if (horizonRef.current) horizonRef.current.visible = opacity > 0.01
  })

  return (
    <group position={SOLAR_CENTER as unknown as [number, number, number]}>
      <mesh ref={horizonRef} visible={false}>
        <sphereGeometry args={[WORLD.singularity.radius, 48, 32]} />
        <meshBasicMaterial ref={horizonMaterial} color="#04050a" transparent opacity={0} depthWrite toneMapped={false} />
      </mesh>
      <group ref={accretionRef} rotation={[Math.PI / 2 - 0.28, 0, 0.22]}>
        <mesh material={ringMaterial}>
          <ringGeometry args={[INNER, OUTER, 192, 1]} />
        </mesh>
      </group>
      <sprite scale={[OUTER * 5.5, OUTER * 5.5, 1]}>
        <spriteMaterial
          ref={lensMaterial}
          map={glow}
          color="#7654ff"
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