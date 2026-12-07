import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { journey, sampleCamera, stage, updateChapterFromProgress, type CameraSample } from '@/animation/journey'
import { CHAPTERS } from '@/data/chapters'
import { clamp, damp, smoothstep } from '@/lib/math'
import { useExperienceStore } from '@/store/experienceStore'

const IDLE_DRIFT = 0.16

/**
 * Reads the scroll-derived progress and moves the single camera along the
 * journey spline. Nothing else in the scene moves the camera.
 */
export function CameraRig() {
  const { camera, gl, size } = useThree()
  const reducedMotion = useExperienceStore((state) => state.reducedMotion)
  const setChapter = useExperienceStore((state) => state.setChapter)

  const sample = useMemo<CameraSample>(
    () => ({
      position: new THREE.Vector3(),
      target: new THREE.Vector3(),
      fov: 40,
      roll: 0,
    }),
    [],
  )
  const current = useMemo(() => {
    sampleCamera(0, sample)
    return sample.position.clone()
  }, [sample])
  const currentTarget = useMemo(() => sample.target.clone(), [sample])
  const desired = useMemo(() => new THREE.Vector3(), [])
  const desiredTarget = useMemo(() => new THREE.Vector3(), [])
  const lastChapter = useRef(-1)

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    journey.time += reducedMotion ? 0 : step

    sampleCamera(journey.progress, sample)
    desired.copy(sample.position)
    desiredTarget.copy(sample.target)

    if (!reducedMotion) {
      const depth = 0.5 + smoothstep(0.1, 0.9, journey.progress) * 5.5
      desired.x += journey.pointerX * depth * 0.9
      desired.y += journey.pointerY * depth * 0.55
      const drift = Math.sin(journey.time * 0.18) * IDLE_DRIFT
      desired.x += drift * 0.6
      desired.y += Math.cos(journey.time * 0.14) * IDLE_DRIFT * 0.5
    }

    const lambda = reducedMotion ? 40 : 7
    current.x = damp(current.x, desired.x, lambda, step)
    current.y = damp(current.y, desired.y, lambda, step)
    current.z = damp(current.z, desired.z, lambda, step)
    currentTarget.x = damp(currentTarget.x, desiredTarget.x, lambda, step)
    currentTarget.y = damp(currentTarget.y, desiredTarget.y, lambda, step)
    currentTarget.z = damp(currentTarget.z, desiredTarget.z, lambda, step)

    camera.position.copy(current)
    camera.lookAt(currentTarget)
    if (!reducedMotion) camera.rotateZ(sample.roll)

    // Portrait screens need a wider vertical field to keep the same framing.
    const aspect = size.width / Math.max(size.height, 1)
    const portrait = clamp((1.08 - aspect) / 0.5)
    const targetFov = sample.fov + portrait * 15

    const perspective = camera as THREE.PerspectiveCamera
    if (Math.abs(perspective.fov - targetFov) > 0.01) {
      perspective.fov = targetFov
      perspective.updateProjectionMatrix()
    }

    // The frame lifts exposure as we fall toward the core, then settles back
    // down so the deep field keeps its blacks.
    const finale = smoothstep(0.30, 0.39, journey.progress) * (1 - smoothstep(0.40, 0.46, journey.progress))
    gl.toneMappingExposure =
      1.02 + finale * 0.28 + stage.supernovaOpacity * 0.06 - (1 - stage.earthLight) * 0.16

    const chapter = updateChapterFromProgress(journey.progress)
    if (chapter !== lastChapter.current) {
      lastChapter.current = chapter
      setChapter(clamp(chapter, 0, CHAPTERS.length - 1))
    }
  })

  return null
}