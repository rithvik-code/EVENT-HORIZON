import { useEffect } from 'react'
import { useExperienceStore } from '@/store/experienceStore'
import { CameraRig } from './CameraRig'
import { EarthSystem } from './EarthSystem'
import { Effects } from './Effects'
import { Galaxy, GalacticCore } from './Galaxy'
import { NebulaField } from './NebulaField'
import { Singularity } from './Singularity'
import { SolarSystem } from './SolarSystem'
import { Starfield } from './Starfield'

function SceneReady() {
  const setReady = useExperienceStore((state) => state.setReady)
  useEffect(() => {
    setReady(true)
  }, [setReady])
  return null
}

export function SceneContents() {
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
      <Effects />
      <SceneReady />
    </>
  )
}