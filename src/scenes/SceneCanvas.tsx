import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import * as THREE from 'three'
import { QUALITY_PRESETS } from '@/lib/quality'
import { useExperienceStore } from '@/store/experienceStore'
import { SceneContents } from './SceneContents'

interface SceneCanvasProps {
  onContextLost: () => void
}

/**
 * One persistent WebGL canvas for the whole journey. Chapters never create
 * their own renderer — they only move the camera and reveal geometry.
 */
export function SceneCanvas({ onContextLost }: SceneCanvasProps) {
  const quality = useExperienceStore((state) => state.quality)
  const preset = QUALITY_PRESETS[quality]

  return (
    <Canvas
      className="scene-canvas"
      dpr={preset.dpr}
      camera={{ fov: 40, near: 0.05, far: 16000, position: [3.2, 1.7, 7.4] }}
      gl={{
        antialias: quality === 'high',
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.02
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault()
          onContextLost()
        })
      }}
    >
      <Suspense fallback={null}>
        <SceneContents />
      </Suspense>
    </Canvas>
  )
}