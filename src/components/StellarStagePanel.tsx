import { useEffect, useState } from 'react'
import { journey } from '@/animation/journey'
import { STELLAR_MASS_ENDINGS, STELLAR_STAGES } from '@/data/stellar'

const MIDDLES = STELLAR_STAGES.map((stage) => (stage.window[0] + stage.window[1]) / 2)

/** Tracks the active evolutionary stage without re-rendering on every frame. */
function useActiveStage(): number {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    let frame = 0
    const loop = () => {
      let next = 0
      for (let i = 0; i < MIDDLES.length; i += 1) {
        if (journey.progress >= MIDDLES[i] - 0.012) next = i
      }
      setIndex((previous) => (previous === next ? previous : next))
      frame = window.requestAnimationFrame(loop)
    }
    frame = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return index
}

/**
 * Editorial readout for the stellar evolution chapter. Only the active stage is
 * expanded; the full index stays visible so the sequence reads as a lifecycle.
 */
export function StellarStagePanel() {
  const active = useActiveStage()
  const stage = STELLAR_STAGES[active]

  return (
    <div className="stage-panel">
      <ol className="stage-panel__list">
        {STELLAR_STAGES.map((item, index) => (
          <li
            key={item.id}
            className="stage-panel__item"
            data-active={index === active ? 'true' : 'false'}
            data-passed={index < active ? 'true' : 'false'}
          >
            <span className="stage-panel__num">{item.number}</span>
            <span className="stage-panel__bar" aria-hidden="true" />
            <span>{item.shortName}</span>
          </li>
        ))}
      </ol>

      <div className="stage-panel__card">
        <span className="stage-panel__title">
          {stage.number} — {stage.name}
        </span>
        <p className="stage-panel__body">{stage.science}</p>
        <div className="stage-panel__facts">
          {stage.facts.map((fact) => (
            <div className="stage-panel__fact" key={fact.label}>
              <span>{fact.label}</span>
              <b>{fact.value}</b>
            </div>
          ))}
        </div>
        <div className="stage-panel__endings">
          {STELLAR_MASS_ENDINGS.map((ending) => (
            <div className="stage-panel__fact" key={ending.mass}>
              <span>{ending.mass}</span>
              <b>{ending.ending}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Compact version for narrow screens where the aside is hidden. */
export function StellarStageCaption() {
  const active = useActiveStage()
  const stage = STELLAR_STAGES[active]

  return (
    <p className="stage-caption">
      {stage.number} — {stage.name}
      <span>{stage.science}</span>
    </p>
  )
}