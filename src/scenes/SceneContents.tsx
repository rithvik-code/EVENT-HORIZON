import { useEffect, useState } from 'react'
import { useExperienceStore } from '@/store/experienceStore'
import { CameraRig } from './CameraRig'
import { DeepUniverse } from './DeepUniverse'
import { EarthSystem } from './EarthSystem'
import { Effects } from './Effects'
import { Galaxy, GalacticCore } from './Galaxy'
import { Nebula } from './Nebula'
import { NebulaField } from './NebulaField'
import { Singularity } from './Singularity'
import { SolarSystem } from './SolarSystem'
import { Starfield } from './Starfield'
import { StellarEvolution } from './StellarEvolution'
import { Supernova } from './Supernova'

function SceneReady() {
  const setReady = useExperienceStore((state) => state.setReady)
  useEffect(() => {
    setReady(true)
  }, [setReady])
  return null
}

/**
 * Heavy deep-universe geometry is created only once the journey gets close to
 * it, then kept alive. Unlocking is monotonic so scrolling back never thrashes
 * GPU resources.
 */
export function SceneContents() {
  const chapter = useExperienceStore((state) => state.chapter)
  const [unlocked, setUnlocked] = useState(0)

  useEffect(() => {
    setUnlocked((previous) => (chapter > previous ? chapter : previous))
  }, [chapter])

  return (
    <>
      <color attach="background" args={['#05060d']} />
      <CameraRig />
      <Starfield />
      <NebulaField />
      <EarthSystem />
      <SolarSystem />
      <Galaxy />
      <GalacticCore />
      <Singularity />
      {unlocked >= 3 ? <DeepUniverse /> : null}
      {unlocked >= 4 ? <Nebula /> : null}
      {unlocked >= 5 ? <StellarEvolution /> : null}
      {unlocked >= 6 ? <Supernova /> : null}
      <Effects />
      <SceneReady />
    </>
  )
}