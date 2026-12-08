import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { useEffect } from 'react'
import { journey, stage } from '@/animation/journey'
import { chapterIndexFromProgress } from '@/data/chapters'
import { useExperienceStore } from '@/store/experienceStore'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null

export function scrollToChapter(id: string): void {
  const element = document.getElementById(id)
  if (!element) return
  const { reducedMotion } = useExperienceStore.getState()
  if (reducedMotion) {
    element.scrollIntoView({ behavior: 'auto', block: 'start' })
    return
  }
  if (lenisInstance) {
    lenisInstance.scrollTo(element, { duration: 1.8, offset: 0 })
  } else {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function scrollToTop(): void {
  const { reducedMotion } = useExperienceStore.getState()
  if (reducedMotion) {
    window.scrollTo(0, 0)
    return
  }
  if (lenisInstance) lenisInstance.scrollTo(0, { duration: 2.2 })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

/**
 * Single owner of smooth scrolling and the master scroll timeline.
 * Lenis feeds ScrollTrigger, and ScrollTrigger drives every stage value used
 * by the render loop.
 */
export function useScrollDirector(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return

    const reducedMotion = useExperienceStore.getState().reducedMotion
    ScrollTrigger.config({ ignoreMobileResize: true })

    let lenis: Lenis | null = null
    let ticker: ((time: number) => void) | null = null

    const handlePointer = (event: PointerEvent) => {
      journey.pointerX = (event.clientX / window.innerWidth) * 2 - 1
      journey.pointerY = -((event.clientY / window.innerHeight) * 2 - 1)
      journey.pointerActive = 1
    }
    window.addEventListener('pointermove', handlePointer, { passive: true })

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            journey.progress = self.progress
            const index = chapterIndexFromProgress(self.progress)
            if (index !== journey.chapter) journey.chapter = index
          },
        },
      })

      timeline
        // 01 — the opening: light leaks back into the world.
        .to(stage, { earthLight: 1, duration: 0.16, ease: 'power2.out' }, 0.01)
        .to(stage, { earthLight: 0.78, duration: 0.06 }, 0.11)
        // 02 → 03 — the solar system closes behind us and the galaxy blooms.
        .to(stage, { solarOpacity: 0, duration: 0.06 }, 0.255)
        .to(stage, { galaxyOpacity: 0.4, duration: 0.05 }, 0.255)
        .to(stage, { galaxyOpacity: 1, duration: 0.07 }, 0.305)
        .to(stage, { coreGlow: 1, duration: 0.06 }, 0.31)
        // 03 → 04 — the core swallows the camera, then the deep field opens.
        .to(stage, { singularity: 1, duration: 0.03 }, 0.345)
        .to(stage, { singularity: 0, duration: 0.015 }, 0.383)
        .to(stage, { deepOpacity: 1, duration: 0.07 }, 0.39)
        // 05 — the nebula resolves ahead of the camera and then falls behind.
        .to(stage, { nebulaOpacity: 1, duration: 0.06 }, 0.5)
        .to(stage, { nebulaOpacity: 0.35, duration: 0.05 }, 0.66)
        // 06 — five stellar stages along the corridor.
        .to(stage, { stellarOpacity: 1, duration: 0.03 }, 0.668)
        .to(stage, { stellarOpacity: 0.5, duration: 0.04 }, 0.9)
        // 07 — the star takes over, then leaves its remnant behind.
        .to(stage, { supernovaOpacity: 1, duration: 0.02 }, 0.8)
        .to(stage, { remnantOpacity: 1, duration: 0.05 }, 0.935)
        .to({}, { duration: 1 }, 0)

      // Timed reveal for the opening starfield (not scroll-substituting: it is
      // the curtain lifting before the scroll-driven journey starts).
      gsap.to(stage, { starOpacity: 1, duration: 2.6, ease: 'power2.out', delay: 0.15 })
    })

    if (!reducedMotion) {
      lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.3,
      })
      lenisInstance = lenis
      lenis.on('scroll', ScrollTrigger.update)
      ticker = (time: number) => {
        lenis?.raf(time * 1000)
      }
      gsap.ticker.add(ticker)
      gsap.ticker.lagSmoothing(0)
    }

    const refresh = () => ScrollTrigger.refresh()
    let raf = window.requestAnimationFrame(refresh)
    const handleResize = () => {
      window.cancelAnimationFrame(raf)
      raf = window.requestAnimationFrame(refresh)
    }
    window.addEventListener('load', refresh)
    window.addEventListener('resize', handleResize)
    void document.fonts?.ready.then(() => refresh())

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('load', refresh)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointer)
      if (ticker) gsap.ticker.remove(ticker)
      gsap.ticker.lagSmoothing(500, 33)
      lenis?.destroy()
      lenisInstance = null
      context.revert()
    }
  }, [enabled])
}