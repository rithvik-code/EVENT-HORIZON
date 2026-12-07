import { useProgress } from '@react-three/drei'
import { useEffect, useState } from 'react'
import { SITE } from '@/data/site'
import { useExperienceStore } from '@/store/experienceStore'

/**
 * Covers the canvas while textures load, then lifts like a projector shutter.
 * A hard timeout guarantees the experience is never trapped behind the boot.
 */
export function BootScreen() {
  const ready = useExperienceStore((state) => state.ready)
  const { progress, active } = useProgress()
  const [minElapsed, setMinElapsed] = useState(false)
  const [lifted, setLifted] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const loaded = ready || (!active && progress >= 100)

  useEffect(() => {
    const timer = window.setTimeout(() => setMinElapsed(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!loaded || !minElapsed) return
    const timer = window.setTimeout(() => setLifted(true), 380)
    return () => window.clearTimeout(timer)
  }, [loaded, minElapsed])

  useEffect(() => {
    const safety = window.setTimeout(() => setLifted(true), 9000)
    return () => window.clearTimeout(safety)
  }, [])

  useEffect(() => {
    if (!lifted) return
    const timer = window.setTimeout(() => setDismissed(true), 1100)
    return () => window.clearTimeout(timer)
  }, [lifted])

  if (dismissed) return null

  const shown = Math.max(4, Math.round(progress))

  return (
    <div className={`boot${lifted ? ' boot--lifted' : ''}`} role="status" aria-live="polite">
      <div className="boot__grid" aria-hidden="true" />
      <div className="boot__body">
        <span className="boot__serial">{SITE.serial}</span>
        <h1 className="boot__title">{SITE.name}</h1>
        <span className="boot__tagline">{SITE.tagline}</span>
      </div>
      <div className="boot__footer">
        <span className="boot__status">{loaded ? 'SIGNAL ACQUIRED' : 'CALIBRATING OPTICS'}</span>
        <span className="boot__progress">{loaded ? '100' : shown.toString().padStart(3, '0')}%</span>
      </div>
      <div className="boot__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${loaded ? 1 : shown / 100})` }} />
      </div>
    </div>
  )
}