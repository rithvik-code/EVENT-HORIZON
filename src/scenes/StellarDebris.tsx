import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { journey, stage } from '@/animation/journey'
import { supernovaState } from '@/animation/deepTimeline'
import { mulberry32 } from '@/lib/noise'
import { QUALITY_PRESETS } from '@/lib/quality'
import { useExperienceStore } from '@/store/experienceStore'

const debrisVertex = /* glsl */ `
  uniform float uExplosion;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPixelRatio;

  attribute vec3 aDir;
  attribute vec3 aColor;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float travel = uExplosion * aSpeed;
    vec3 p = aDir * (12.0 + travel * 210.0);
    p.y += sin(uTime * 0.35 + aPhase * 6.2831) * 4.0 * uExplosion;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    vColor = aColor;
    vAlpha = uOpacity * smoothstep(0.0, 0.12, uExplosion) * (0.35 + aSpeed * 0.75);
    gl_PointSize = clamp(aSize * uPixelRatio * (320.0 / max(-mv.z, 1.0)), 0.7, 7.0);
  }
`

const debrisFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float falloff = smoothstep(0.5, 0.02, length(uv));
    float alpha = falloff * falloff * vAlpha;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(vColor * (0.8 + falloff * 1.1), alpha);
  }
`

function buildDebris(count: number) {
  const rand = mulberry32(3301)
  const directions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const speeds = new Float32Array(count)
  const phases = new Float32Array(count)
  const sizes = new Float32Array(count)
  const palette = ['#fff3d6', '#ffd9a0', '#ff9a4a', '#ff5a3c', '#c9a6ff', '#8f7bff'].map(
    (value) => new THREE.Color(value),
  )
  const color = new THREE.Color()

  for (let i = 0; i < count; i += 1) {
    const u = rand() * 2 - 1
    const theta = rand() * Math.PI * 2
    const radial = Math.sqrt(Math.max(1 - u * u, 0))
    directions[i * 3] = radial * Math.cos(theta)
    directions[i * 3 + 1] = u * (0.6 + rand() * 0.5)
    directions[i * 3 + 2] = radial * Math.sin(theta)

    color.copy(palette[Math.floor(rand() * palette.length)])
    color.multiplyScalar(0.6 + rand() * 0.55)
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b

    // Fast, thin ejecta plus a slower shell of heavier debris.
    speeds[i] = rand() > 0.72 ? 0.35 + rand() * 0.3 : 0.7 + Math.pow(rand(), 1.4) * 0.9
    phases[i] = rand()
    sizes[i] = 2 + Math.pow(rand(), 2) * 6
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  geometry.setAttribute('aDir', new THREE.BufferAttribute(directions, 3))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 260)
  return geometry
}

/** Radial ejecta. Position is a pure function of scroll, so it rewinds. */
export function StellarDebris() {
  const quality = useExperienceStore((state) => state.quality)
  const preset = QUALITY_PRESETS[quality]
  const geometry = useMemo(() => buildDebris(preset.supernovaParticles), [preset.supernovaParticles])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: debrisVertex,
        fragmentShader: debrisFragment,
        uniforms: {
          uExplosion: { value: 0 },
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
    }
  }, [geometry, material])

  useFrame((state) => {
    const { explosion, remnant } = supernovaState()
    material.uniforms.uExplosion.value = explosion
    material.uniforms.uTime.value = journey.reducedMotion ? 0 : journey.time
    material.uniforms.uOpacity.value = stage.supernovaOpacity * (1 - remnant * 0.35)
    material.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2)
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}