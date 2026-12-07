import { Bloom, ChromaticAberration, EffectComposer, Vignette } from '@react-three/postprocessing'
import { useMemo } from 'react'
import * as THREE from 'three'
import { QUALITY_PRESETS } from '@/lib/quality'
import { useExperienceStore } from '@/store/experienceStore'

export function Effects() {
  const quality = useExperienceStore((state) => state.quality)
  const preset = QUALITY_PRESETS[quality]
  const offset = useMemo(() => new THREE.Vector2(0.00045, 0.0007), [])

  if (!preset.bloom) return null

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={0.78}
        luminanceThreshold={0.46}
        luminanceSmoothing={0.26}
        mipmapBlur
        radius={0.7}
      />
      <Vignette offset={0.26} darkness={0.74} />
      {preset.chromatic ? (
        <ChromaticAberration offset={offset} radialModulation={false} modulationOffset={0} />
      ) : null}
    </EffectComposer>
  )
}