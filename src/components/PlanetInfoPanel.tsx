import { AnimatePresence, motion } from 'motion/react'
import { useEffect, type CSSProperties } from 'react'
import { PLANET_BY_ID } from '@/data/planets'
import { useExperienceStore } from '@/store/experienceStore'

export function PlanetInfoPanel() {
  const activePlanetId = useExperienceStore((state) => state.activePlanetId)
  const setActivePlanet = useExperienceStore((state) => state.setActivePlanet)
  const planet = activePlanetId ? PLANET_BY_ID.get(activePlanetId) : null

  useEffect(() => {
    if (!planet) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePlanet(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [planet, setActivePlanet])

  return (
    <AnimatePresence>
      {planet ? (
        <motion.aside
          key={planet.id}
          className="panel"
          role="dialog"
          aria-modal="false"
          aria-label={`${planet.name} data`}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ '--accent': planet.accent } as CSSProperties}
        >
          <div className="panel__head">
            <span className="panel__eyebrow">
              {planet.designation} / {planet.type}
            </span>
            <button
              type="button"
              className="panel__close"
              onClick={() => setActivePlanet(null)}
              aria-label="Close planetary data"
              data-cursor="interactive"
            >
              <span />
              <span />
            </button>
          </div>

          <h2 className="panel__title">{planet.name}</h2>

          <dl className="panel__stats">
            {planet.facts.map((fact) => (
              <div className="panel__stat" key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div className="panel__stat">
              <dt>MOONS</dt>
              <dd>{planet.satellites}</dd>
            </div>
          </dl>

          <p className="panel__summary">{planet.summary}</p>

          <div className="panel__foot">
            <span className="panel__dot" />
            <span>SOL SYSTEM / ORBITAL SURVEY</span>
            <span className="panel__index">SOL {planet.designation.split(' ')[1]}</span>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}