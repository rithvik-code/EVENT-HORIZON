import { Html } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { DIORAMA_PLANETS, PLANETS, type PlanetData } from '@/data/planets'
import { SOLAR_CENTER, WORLD } from '@/data/world'
import { clamp, damp, smoothstep } from '@/lib/math'
import { QUALITY_PRESETS } from '@/lib/quality'
import { createPlanetSurface, createSunSurface, createGlowTexture } from '@/lib/textures'
import { useExperienceStore } from '@/store/experienceStore'

const sunVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const sunFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec3 a = texture2D(uMap, vUv + vec2(uTime * 0.006, 0.0)).rgb;
    vec3 b = texture2D(uMap, vUv * 1.35 - vec2(uTime * 0.004, uTime * 0.003)).rgb;
    vec3 color = mix(a, b, 0.45);
    gl_FragColor = vec4(color * 1.55, uOpacity);
  }
`

function Sun() {
  const texture = useMemo(() => createSunSurface(512, 42), [])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sunVertex,
        fragmentShader: sunFragment,
        uniforms: {
          uMap: { value: texture },
          uTime: { value: 0 },
          uOpacity: { value: 1 },
        },
        transparent: true,
      }),
    [texture],
  )
  const glow = useMemo(() => createGlowTexture(256), [])
  const meshRef = useRef<THREE.Mesh>(null)
  const spriteRef = useRef<THREE.SpriteMaterial>(null)
  const haloRef = useRef<THREE.SpriteMaterial>(null)

  useEffect(() => {
    return () => {
      texture.dispose()
      material.dispose()
      glow.dispose()
    }
  }, [texture, material, glow])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    if (meshRef.current && !journey.reducedMotion) meshRef.current.rotation.y += step * 0.012
    material.uniforms.uTime.value = journey.time
    material.uniforms.uOpacity.value = stage.solarOpacity
    if (spriteRef.current) spriteRef.current.opacity = 0.62 * stage.solarOpacity
    if (haloRef.current) haloRef.current.opacity = 0.16 * stage.solarOpacity
  })

  const radius = WORLD.solar.sunRadius

  return (
    <group>
      <mesh ref={meshRef} material={material}>
        <sphereGeometry args={[radius, 64, 48]} />
      </mesh>
      <sprite scale={[radius * 2.6, radius * 2.6, 1]}>
        <spriteMaterial
          ref={spriteRef}
          map={glow}
          color="#ffb066"
          transparent
          opacity={0.7}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      <sprite scale={[radius * 6.5, radius * 6.5, 1]}>
        <spriteMaterial
          ref={haloRef}
          map={glow}
          color="#ff6a3c"
          transparent
          opacity={0.28}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  )
}

function OrbitLine({ radius, accent, reveal }: { radius: number; accent: string; reveal: number }) {
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = []
    const segments = 256
    for (let i = 0; i <= segments; i += 1) {
      const angle = (i / segments) * Math.PI * 2
      points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius))
    }
    return new THREE.BufferGeometry().setFromPoints(points)
  }, [radius])

  const materialRef = useRef<THREE.LineBasicMaterial>(null)

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(() => {
    if (!materialRef.current) return
    const value = smoothstep(reveal - 0.02, reveal + 0.07, journey.progress)
    materialRef.current.opacity = value * 0.17
  })

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial
        ref={materialRef}
        color={accent}
        transparent
        opacity={0}
        depthWrite={false}
        toneMapped={false}
      />
    </lineLoop>
  )
}

function PlanetBody({ planet }: { planet: PlanetData }) {
  const quality = useExperienceStore((state) => state.quality)
  const preset = QUALITY_PRESETS[quality]
  const setActivePlanet = useExperienceStore((state) => state.setActivePlanet)
  const setHoveredPlanet = useExperienceStore((state) => state.setHoveredPlanet)
  const hovered = useExperienceStore((state) => state.hoveredPlanetId === planet.id)

  const orbitRef = useRef<THREE.Group>(null)
  const spinRef = useRef<THREE.Mesh>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<THREE.MeshStandardMaterial>(null)
  const ringRef = useRef<THREE.MeshBasicMaterial>(null)
  const scaleRef = useRef(0)

  const texture = useMemo(
    () => createPlanetSurface(planet.texture, preset.textureSize),
    [planet.texture, preset.textureSize],
  )

  useEffect(() => () => texture.dispose(), [texture])

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05)
    const orbit = orbitRef.current
    if (!orbit) return

    const angle = planet.phase + (journey.reducedMotion ? 0 : journey.time * planet.orbitSpeed)
    orbit.position.set(
      Math.cos(angle) * planet.orbitRadius,
      Math.sin(angle * 0.65) * planet.orbitRadius * 0.035,
      Math.sin(angle) * planet.orbitRadius,
    )

    if (spinRef.current && !journey.reducedMotion) {
      spinRef.current.rotation.y += step * planet.spinSpeed
    }

    // The whole system dissolves into the horizon during the closing shot.
    const fade = clamp(stage.solarOpacity)
    if (surfaceRef.current) surfaceRef.current.opacity = fade
    if (ringRef.current) ringRef.current.opacity = (planet.ring?.opacity ?? 1) * fade

    const reveal = smoothstep(planet.reveal, planet.reveal + 0.055, journey.progress)
    const target = reveal * (hovered ? 1.14 : 1)
    scaleRef.current = damp(scaleRef.current, target, 5, step)
    orbit.scale.setScalar(Math.max(scaleRef.current, 0.0001))

    if (labelRef.current) {
      const world = new THREE.Vector3()
      orbit.getWorldPosition(world)
      const distance = state.camera.position.distanceTo(world)
      const focusWindow = 1 - smoothstep(0.6, 0.66, journey.progress)
      const proximity = clamp(1 - (distance - 40) / 240)
      const alpha = reveal * focusWindow * clamp(proximity * 1.35)
      labelRef.current.style.opacity = alpha.toFixed(3)
      labelRef.current.style.pointerEvents = alpha > 0.25 ? 'auto' : 'none'
    }
  })

  const handlers = {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      setHoveredPlanet(planet.id)
    },
    onPointerOut: () => setHoveredPlanet(null),
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      setActivePlanet(planet.id)
    },
  }

  return (
    <group ref={orbitRef}>
      <group rotation={[0, 0, planet.tilt]}>
        <mesh ref={spinRef} {...handlers}>
          <sphereGeometry args={[planet.radius, preset.planetSegments, preset.planetSegments / 2]} />
          <meshStandardMaterial
            ref={surfaceRef}
            map={texture}
            roughness={0.92}
            metalness={0.02}
            emissive={planet.accent}
            emissiveIntensity={0.035}
            transparent
          />
        </mesh>
        {planet.ring ? (
          <mesh rotation={[Math.PI / 2 + planet.ring.tilt, 0, 0]}>
            <ringGeometry args={[planet.ring.inner, planet.ring.outer, 160, 1]} />
            <meshBasicMaterial
              ref={ringRef}
              color={planet.ring.color}
              transparent
              opacity={planet.ring.opacity}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ) : null}
      </group>
      {/* Larger transparent hit target for comfortable pointer interaction. */}
      <mesh {...handlers}>
        <sphereGeometry args={[planet.radius * 2.4, 12, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Html
        position={[0, planet.radius * 2.1, 0]}
        center
        zIndexRange={[30, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="planet-label" ref={labelRef}>
          <button
            type="button"
            className="planet-label__button"
            onClick={() => setActivePlanet(planet.id)}
            data-cursor="interactive"
            aria-label={`Open ${planet.name} data`}
          >
            <span className="planet-label__dot" style={{ background: planet.accent }} />
            <span className="planet-label__name">{planet.name}</span>
            <span className="planet-label__meta">{planet.designation}</span>
          </button>
        </div>
      </Html>
    </group>
  )
}

export function SolarSystem() {
  return (
    <group position={SOLAR_CENTER as unknown as [number, number, number]} scale={1.3}>
      <Sun />
      {PLANETS.map((planet) => (
        <OrbitLine
          key={`orbit-${planet.id}`}
          radius={planet.orbitRadius}
          accent={planet.accent}
          reveal={planet.reveal - 0.02}
        />
      ))}
      {DIORAMA_PLANETS.map((planet) => (
        <PlanetBody key={planet.id} planet={planet} />
      ))}
      <pointLight intensity={3.4} distance={0} decay={0} color="#fff1d8" />
    </group>
  )
}