import { useEffect } from 'react'
import { useExperienceStore } from '@/store/experienceStore'

/**
 * Watches the real frame rate and steps the render quality down when the
 * device cannot hold a cinematic frame budget. Manual quality selection
 * disables the watchdog so the user always wins.
 */
export function useAdaptiveQuality(): void {
  const quality = useExperienceStore((state) => state.quality)
  const qualityMode = useExperienceStore((state) => state.qualityMode)
  const setQuality = useExperienceStore((state) => state.setQuality)
  const reducedMotion = useExperienceStore((state) => state.reducedMotion)

  useEffect(() => {
    if (qualityMode !== 'auto' || reducedMotion) return

    let frames = 0
    let windowIndex = 0
    let last = performance.now()
    let frame = 0
    let cancelled = false

    const loop = () => {
      if (cancelled) return
      frames += 1
      const now = performance.now()
      if (now - last >= 2200) {
        const fps = (frames * 1000) / (now - last)
        frames = 0
        last = now
        windowIndex += 1
        const degraded = fps < 25
        if (degraded && windowIndex > 1) {
          if (quality === 'high') setQuality('medium', 'auto')
          else if (quality === 'medium') setQuality('low', 'auto')
        }
      }
      frame = window.requestAnimationFrame(loop)
    }

    frame = window.requestAnimationFrame(loop)
    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
    }
  }, [quality, qualityMode, reducedMotion, setQuality])
}