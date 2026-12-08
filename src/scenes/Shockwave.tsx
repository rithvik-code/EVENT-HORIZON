import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { supernovaState } from '@/animation/deepTimeline'
import { clamp } from '@/lib/math'

const ringVertex = /* glsl */ `
  uniform float uRadius;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position * uRadius, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const ringFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 centered = vUv - 0.5;
    float radial = length(centered) * 2.0;
    float band = smoothstep(0.82, 0.98, radial) * (1.0 - smoothstep(0.98, 1.0, radial));
    float alpha = band * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor * (0.85 + band * 0.8), alpha);
  }
`

/**
 * Two billboarded rings plus a thin shell. Radii come from scroll progress, so
 * the wave expands and contracts exactly with the user's scroll position.
 */
export function Shockwave() {
  const groupRef = useRef<THREE.Group>(null)
  const ringARef = useRef<THREE.Mesh>(null)
  const ringBRef = useRef<THREE.Mesh>(null)
  const shellRef = useRef<THREE.Mesh>(null)

  const makeMaterial = (color: string) =>
    new THREE.ShaderMaterial({
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      uniforms: {
        uRadius: { value: 1 },
        uOpacity: { value: 0 },
        uColor: { value: new THREE.Color(color) },
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })

  const materialA = useMemo(() => makeMaterial('#ffe4b8'), [])
  const materialB = useMemo(() => makeMaterial('#9f8cff'), [])
  const shellMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff9a5a',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      materialA.dispose()
      materialB.dispose()
      shellMaterial.dispose()
    }
  }, [materialA, materialB, shellMaterial])

  useFrame((state) => {
    const { shockwave, remnant } = supernovaState()
    if (groupRef.current) groupRef.current.visible = stage.supernovaOpacity > 0.004 && shockwave > 0.002

    const radiusA = 40 + shockwave * 300
    const radiusB = 30 + clamp(shockwave * 1.22) * 250
    materialA.uniforms.uRadius.value = radiusA
    materialB.uniforms.uRadius.value = radiusB
    const fade = 1 - remnant
    materialA.uniforms.uOpacity.value =
      stage.supernovaOpacity * clamp(shockwave * 1.6) * (1 - shockwave * 0.55) * fade
    materialB.uniforms.uOpacity.value = stage.supernovaOpacity * clamp(shockwave * 1.1) * 0.4 * fade

    if (ringARef.current) ringARef.current.quaternion.copy(state.camera.quaternion)
    if (ringBRef.current) ringBRef.current.quaternion.copy(state.camera.quaternion)

    if (shellRef.current) {
      const scale = 30 + shockwave * 210
      shellRef.current.scale.setScalar(scale)
      shellRef.current.rotation.y = journey.reducedMotion ? 0 : journey.time * 0.05
      shellMaterial.opacity = stage.supernovaOpacity * shockwave * 0.18 * (1 - remnant) * (1 - shockwave * 0.6)
    }
  })

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={ringARef}>
        <ringGeometry args={[0.9, 1, 128]} />
        <primitive object={materialA} attach="material" />
      </mesh>
      <mesh ref={ringBRef}>
        <ringGeometry args={[0.94, 1, 128]} />
        <primitive object={materialB} attach="material" />
      </mesh>
      <mesh ref={shellRef} material={shellMaterial}>
        <sphereGeometry args={[1, 48, 32]} />
      </mesh>
    </group>
  )
}