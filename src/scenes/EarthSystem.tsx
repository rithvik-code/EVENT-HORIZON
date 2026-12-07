import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { WORLD } from '@/data/world'
import { QUALITY_PRESETS } from '@/lib/quality'
import { useExperienceStore } from '@/store/experienceStore'

const earthVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vUv = uv;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vPosW = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const earthFragment = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecMap;
  uniform vec3 uSunDirection;
  uniform vec3 uAtmosphereColor;
  uniform float uNightIntensity;
  uniform float uLightIntensity;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec3 normal = normalize(vNormalW);
    vec3 viewDirection = normalize(cameraPosition - vPosW);
    float lambert = dot(normal, uSunDirection);
    float dayMix = smoothstep(-0.16, 0.34, lambert);

    vec3 dayColor = texture2D(uDayMap, vUv).rgb;
    // Deepen the albedo: the Blue Marble map is cloud-baked and flat by default.
    dayColor = pow(dayColor, vec3(1.14)) * vec3(0.94, 0.99, 1.08);
    vec3 nightColor = texture2D(uNightMap, vUv).rgb;
    float ocean = texture2D(uSpecMap, vUv).r;

    vec3 halfVector = normalize(uSunDirection + viewDirection);
    float specular = pow(max(dot(normal, halfVector), 0.0), 52.0) * ocean * dayMix;

    vec3 color = mix(nightColor * uNightIntensity * 1.6, dayColor * uLightIntensity, dayMix);
    color += vec3(1.0, 0.92, 0.82) * specular * 0.55;

    float terminator = smoothstep(-0.22, 0.12, lambert) * (1.0 - smoothstep(0.12, 0.5, lambert));
    color += vec3(1.0, 0.36, 0.28) * terminator * 0.11;

    float rim = pow(clamp(1.0 - max(dot(normal, viewDirection), 0.0), 0.0, 1.0), 3.0);
    float rimLight = smoothstep(-0.5, 0.7, lambert);
    color += uAtmosphereColor * rim * rimLight * 0.7;

    gl_FragColor = vec4(color, 1.0);
  }
`

const cloudVertex = earthVertex

const cloudFragment = /* glsl */ `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunDirection;
  uniform vec3 uColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec4 cloudSample = texture2D(uCloudMap, vUv);
    float density = max(cloudSample.a, max(cloudSample.r, cloudSample.g) * 0.9);
    float lambert = dot(normalize(vNormalW), uSunDirection);
    float light = smoothstep(-0.2, 0.55, lambert);
    float alpha = density * mix(0.05, 0.72, light) * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor * (0.2 + light * 0.82), alpha);
  }
`

const atmosphereVertex = earthVertex

const atmosphereFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDirection;
  uniform vec3 uCenter;
  uniform float uOpacity;
  uniform float uIntensity;
  uniform float uRadius;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  void main() {
    vec3 normal = normalize(vNormalW);
    vec3 viewDirection = normalize(cameraPosition - vPosW);
    // Soft shell halo: fade by how close the view ray passes to the planet,
    // so the atmosphere never shows a hard silhouette.
    vec3 rayDirection = normalize(vPosW - cameraPosition);
    float rayDistance = dot(uCenter - cameraPosition, rayDirection);
    float impact = length(cameraPosition + rayDirection * rayDistance - uCenter);
    float halo = smoothstep(uRadius, uRadius * 0.8, impact);
    float light = smoothstep(-0.7, 0.85, dot(normal, uSunDirection));
    float alpha = halo * uOpacity * (0.16 + light * 0.72) * uIntensity;
    gl_FragColor = vec4(uColor * (0.5 + light * 0.9), alpha);
  }
`

export function EarthSystem() {
  const quality = useExperienceStore((state) => state.quality)
  const preset = QUALITY_PRESETS[quality]
  const earthRef = useRef<THREE.Mesh>(null)
  const cloudsRef = useRef<THREE.Mesh>(null)
  const moonOrbitRef = useRef<THREE.Group>(null)
  const moonRef = useRef<THREE.Mesh>(null)

  const [dayMap, nightMap, cloudMap, specularMap, moonMap] = useTexture([
    '/textures/earth_atmos_2048.jpg',
    '/textures/earth_lights_2048.png',
    '/textures/earth_clouds_1024.png',
    '/textures/earth_specular_2048.jpg',
    '/textures/moon_1024.jpg',
  ])

  useEffect(() => {
    dayMap.colorSpace = THREE.SRGBColorSpace
    nightMap.colorSpace = THREE.SRGBColorSpace
    cloudMap.colorSpace = THREE.SRGBColorSpace
    specularMap.colorSpace = THREE.NoColorSpace
    moonMap.colorSpace = THREE.SRGBColorSpace
    const anisotropy = Math.min(preset.anisotropy, 8)
    for (const map of [dayMap, nightMap, cloudMap, specularMap, moonMap]) {
      map.anisotropy = anisotropy
      map.needsUpdate = true
    }
  }, [dayMap, nightMap, cloudMap, specularMap, moonMap, preset.anisotropy])

  const sunDirection = useMemo(
    () => new THREE.Vector3(...WORLD.earth.sunDirection).normalize(),
    [],
  )

  const earthMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: earthVertex,
        fragmentShader: earthFragment,
        uniforms: {
          uDayMap: { value: dayMap },
          uNightMap: { value: nightMap },
          uSpecMap: { value: specularMap },
          uSunDirection: { value: sunDirection },
          uAtmosphereColor: { value: new THREE.Color('#4dabff') },
          uNightIntensity: { value: 1.05 },
          uLightIntensity: { value: 1 },
        },
      }),
    [dayMap, nightMap, specularMap, sunDirection],
  )

  const cloudMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: cloudVertex,
        fragmentShader: cloudFragment,
        uniforms: {
          uCloudMap: { value: cloudMap },
          uSunDirection: { value: sunDirection },
          uColor: { value: new THREE.Color('#dbe7f7') },
          uOpacity: { value: 0.7 },
        },
        transparent: true,
        depthWrite: false,
      }),
    [cloudMap, sunDirection],
  )

  const atmosphereMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: {
          uColor: { value: new THREE.Color('#4aa8ff') },
          uSunDirection: { value: sunDirection },
          uCenter: { value: new THREE.Vector3(...WORLD.earth.position) },
          uOpacity: { value: 1 },
          uIntensity: { value: 1 },
          uRadius: { value: WORLD.earth.radius * 1.125 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
      }),
    [sunDirection],
  )

  useEffect(() => {
    return () => {
      earthMaterial.dispose()
      cloudMaterial.dispose()
      atmosphereMaterial.dispose()
    }
  }, [earthMaterial, cloudMaterial, atmosphereMaterial])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    const paused = journey.reducedMotion

    if (earthRef.current && !paused) earthRef.current.rotation.y += step * 0.048
    if (cloudsRef.current && !paused) cloudsRef.current.rotation.y += step * 0.064

    if (moonOrbitRef.current) {
      const angle = WORLD.earth.moon.phase + (paused ? 0 : journey.time * WORLD.earth.moon.speed)
      moonOrbitRef.current.rotation.y = angle
      if (moonRef.current) moonRef.current.rotation.y = -angle
    }

    earthMaterial.uniforms.uLightIntensity.value = 0.24 + stage.earthLight * 0.72
    cloudMaterial.uniforms.uOpacity.value = 0.45 + stage.earthLight * 0.4
    atmosphereMaterial.uniforms.uIntensity.value = 0.45 + stage.earthLight * 0.45
  })

  const radius = WORLD.earth.radius

  return (
    <group position={WORLD.earth.position as unknown as [number, number, number]}>
      <pointLight position={[9, 5, 11]} intensity={3.2} distance={80} decay={0} color="#fff3df" />
      <group rotation={[0, 0, WORLD.earth.tilt]}>
        <mesh ref={earthRef} material={earthMaterial}>
          <sphereGeometry args={[radius, preset.earthSegments, preset.earthSegments / 2]} />
        </mesh>
        <mesh ref={cloudsRef} material={cloudMaterial} scale={1.008}>
          <sphereGeometry args={[radius, preset.earthSegments, preset.earthSegments / 2]} />
        </mesh>
      </group>
      <mesh material={atmosphereMaterial} scale={1.125}>
        <sphereGeometry args={[radius, 64, 32]} />
      </mesh>
      <group rotation={[WORLD.earth.moon.inclination, 0, 0.06]} ref={moonOrbitRef}>
        <mesh ref={moonRef} position={[WORLD.earth.moon.orbitRadius, 0, 0]}>
          <sphereGeometry args={[WORLD.earth.moon.radius, 32, 24]} />
          <meshStandardMaterial map={moonMap} roughness={0.96} metalness={0} color="#e9e6df" />
        </mesh>
      </group>
    </group>
  )
}