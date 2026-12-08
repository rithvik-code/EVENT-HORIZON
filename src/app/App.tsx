import { gsap } from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { journey } from '@/animation/journey'
import { BootScreen } from '@/components/BootScreen'
import { CustomCursor } from '@/components/CustomCursor'
import { FallbackExperience } from '@/components/FallbackExperience'
import { PlanetInfoPanel } from '@/components/PlanetInfoPanel'
import { ScrollRail } from '@/components/ScrollRail'
import { SiteHeader } from '@/components/SiteHeader'
import { ViewportFrame } from '@/components/ViewportFrame'
import { ChapterFive } from '@/chapters/ChapterFive'
import { ChapterFour } from '@/chapters/ChapterFour'
import { ChapterOne } from '@/chapters/ChapterOne'
import { ChapterSeven } from '@/chapters/ChapterSeven'
import { ChapterSix } from '@/chapters/ChapterSix'
import { ChapterThree } from '@/chapters/ChapterThree'
import { ChapterTwo } from '@/chapters/ChapterTwo'
import { Outro } from '@/chapters/Outro'
import { useAdaptiveQuality } from '@/hooks/useAdaptiveQuality'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import { useScrollDirector } from '@/hooks/useScrollDirector'
import { detectWebGL } from '@/lib/quality'
import { SceneCanvas } from '@/scenes/SceneCanvas'
import { useExperienceStore } from '@/store/experienceStore'

function IntroVeil() {
  const ready = useExperienceStore((state) => state.ready)
  const reducedMotion = useExperienceStore((state) => state.reducedMotion)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!ready || !node) return
    const tween = gsap.to(node, {
      opacity: 0,
      duration: reducedMotion ? 0.4 : 2.2,
      ease: 'power2.inOut',
      delay: 0.15,
      onComplete: () => {
        node.style.display = 'none'
      },
    })
    return () => {
      tween.kill()
    }
  }, [ready, reducedMotion])

  return <div className="veil" ref={ref} aria-hidden="true" />
}

export default function App() {
  const [webgl, setWebgl] = useState<boolean | null>(null)
  const [contextLost, setContextLost] = useState(false)
  const reducedMotion = useReducedMotion()
  const setReducedMotion = useExperienceStore((state) => state.setReducedMotion)
  const quality = useExperienceStore((state) => state.quality)

  useScrollDirector(true)
  useAdaptiveQuality()

  useEffect(() => {
    setWebgl(detectWebGL())
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    journey.reducedMotion = reducedMotion
    setReducedMotion(reducedMotion)
  }, [reducedMotion, setReducedMotion])

  const fallback = webgl === false || contextLost

  return (
    <div className="app" data-quality={quality}>
      {fallback ? (
        <FallbackExperience reason={contextLost ? 'context' : 'unsupported'} />
      ) : (
        <>
          <div className="stage" aria-hidden="true">
            {webgl ? <SceneCanvas onContextLost={() => setContextLost(true)} /> : null}
          </div>

          <ViewportFrame />
          <SiteHeader />
          <ScrollRail />

          <main className="journey" id="journey">
            <ChapterOne />
            <ChapterTwo />
            <ChapterThree />
            <ChapterFour />
            <ChapterFive />
            <ChapterSix />
            <ChapterSeven />
            <Outro />
          </main>

          <PlanetInfoPanel />
          <CustomCursor />
          <IntroVeil />
          <BootScreen />
        </>
      )}
    </div>
  )
}