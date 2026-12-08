import { useEffect, useState } from 'react'
import { journey } from '@/animation/journey'
import { SUPERNOVA_PHASES, SUPERNOVA_SPAN } from '@/data/supernova'

const [start, end] = SUPERNOVA_SPAN
const width = Math.max(end - start, 0.001)
const THRESHOLDS = SUPERNOVA_PHASES.map((phase) => start + width * phase.at)

/** Reports the current phase of the collapse as the user scrolls. */
export function SupernovaReadout() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    let frame = 0
    const loop = () => {
      let next = 0
      for (let i = 0; i < THRESHOLDS.length; i += 1) {
        if (journey.progress >= THRESHOLDS[i]) next = i
      }
      setIndex((previous) => (previous === next ? previous : next))
      frame = window.requestAnimationFrame(loop)
    }
    frame = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  const phase = SUPERNOVA_PHASES[index]

  return (
    <div className="phase-readout">
      <span className="phase-readout__label">{phase.label}</span>
      <p className="phase-readout__detail">{phase.detail}</p>
      <div className="phase-readout__track" aria-hidden="true">
        {SUPERNOVA_PHASES.map((item, i) => (
          <span
            key={item.id}
            className="phase-readout__seg"
            data-on={i <= index ? 'true' : 'false'}
          />
        ))}
      </div>
    </div>
  )
}