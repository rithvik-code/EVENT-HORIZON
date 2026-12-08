import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { stellarStageProgress } from '@/animation/deepTimeline'
import { smoothstep } from '@/lib/math'
import { STELLAR_STAGES } from '@/data/stellar'
import { mulberry32 } from '@/lib/noise'
import { createGlowTexture, disposeTexture } from '@/lib/textures'
import { useExperienceStore } from '@/store/experienceStore'

const STAGE = STELLAR_STAGES[4]

const infallVertex = /* glsl */ `
  uniform float uCollapse;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPixelRatio;
  attribute vec3 aDir;
  attribute float aPhase;
  attribute float aSize;
  varying float vAlpha;

  void main() {
    float radius = mix(120.0, 10.0, uCollapse);
    vec3 p = aDir * radius;
    float swirl = uCollapse * 5.0 + aPhase * 2.0;
    float c = cos(swirl);
    float s = sin(swirl);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += sin(uTime * 0.5 + aPhase * 6.2831) * 3.0 * (1.0 - uCollapse);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vAlpha = uOpacity * (0.35 + aPhase * 0.65);
    gl_PointSize = clamp(aSize * uPixelRatio * (300.0 / max(-mv.z, 1.0)), 0.7, 6.0);
  }
`

const infallFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float falloff = smoothstep(0.5, 0.03, length(uv));
    if (falloff * vAlpha < 0.004) discard;
    gl_FragColor = vec4(vec3(1.0, 0.86, 0.72) * (0.7 + falloff), falloff * falloff * vAlpha);
  }
`

function buildInfall(count: number) {
  const rand = mulberry32(8813)
  const directions = new Float32Array(count * 3)
  const phases = new Float32Array(count)
  const sizes = new Float32Array(count)

  for (let i = 0; i < count; i += 1) {
    const u = rand() * 2 - 1
    const theta = rand() * Math.PI * 2
    const radial = Math.sqrt(Math.max(1 - u * u, 0))
    directions[i * 3] = radial * Math.cos(theta)
    directions[i * 3 + 1] = u * 0.7
    directions[i * 3 + 2] = radial * Math.sin(theta)
    phases[i] = rand()
    sizes[i] = 2 + Math.pow(rand(), 2) * 5
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  geometry.setAttribute('aDir', new THREE.BufferAttribute(directions, 3))
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 200)
  return geometry
}

/** 05 — the core gives way and the star pulls inward. */
export function StellarCollapse() {
  const quality = useExperienceStore((state) => state.quality)
  const groupRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const flashRef = useRef<THREE.Sprite>(null)
  const count = quality === 'high' ? 900 : quality === 'medium' ? 520 : 260

  const geometry = useMemo(() => buildInfall(count), [count])
  const glow = useMemo(() => createGlowTexture(128), [])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: infallVertex,
        fragmentShader: infallFragment,
        uniforms: {
          uCollapse: { value: 0 },
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uPixelRatio: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
      disposeTexture(glow)
    }
  }, [geometry, material, glow])

  const worldPosition = useMemo(() => new THREE.Vector3(...STAGE.position), [])

  useFrame((state) => {
    const reveal = stellarStageProgress(4)
    const distance = state.camera.position.distanceTo(worldPosition)
    const near = smoothstep(120, 260, distance)
    const visibility = stage.stellarOpacity
    const active = visibility * Math.min(reveal * 1.5, 1) * near
    if (groupRef.current) groupRef.current.visible = active > 0.004

    material.uniforms.uCollapse.value = reveal
    material.uniforms.uOpacity.value = active
    material.uniforms.uTime.value = journey.reducedMotion ? 0 : journey.time
    material.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2)

    if (coreRef.current) {
      const shrink = 1 - reveal * 0.55
      coreRef.current.scale.setScalar(shrink)
      coreRef.current.rotation.y = journey.reducedMotion ? 0 : journey.time * 0.08
      const material = coreRef.current.material as THREE.MeshBasicMaterial
      material.opacity = active * (1 - reveal * 0.5)
      coreRef.current.visible = active > 0.01
    }
    if (flashRef.current) {
      flashRef.current.material.opacity = active * Math.pow(reveal, 2.4) * 0.9
      flashRef.current.scale.setScalar(40 + reveal * 90)
    }
  })

  return (
    <group ref={groupRef} position={STAGE.position as unknown as [number, number, number]} visible={false}>
      <mesh ref={coreRef}>
        <sphereGeometry args={[STAGE.radius, 40, 28]} />
        <meshBasicMaterial color="#2a0f1c" transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <sprite ref={flashRef} scale={[60, 60, 1]}>
        <spriteMaterial
          map={glow}
          color="#ffdfb0"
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