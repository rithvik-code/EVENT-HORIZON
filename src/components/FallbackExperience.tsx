import { CHAPTERS } from '@/data/chapters'
import { GALAXY_FACTS } from '@/data/galaxy'
import { SITE } from '@/data/site'
import { useExperienceStore } from '@/store/experienceStore'

interface FallbackExperienceProps {
  reason: 'unsupported' | 'context'
}

/**
 * Deliberate 2D transmission for machines without WebGL. This is not a poster
 * of the 3D scene: it is a different, readable edition of the same journey.
 */
export function FallbackExperience({ reason }: FallbackExperienceProps) {
  const setActivePlanet = useExperienceStore((state) => state.setActivePlanet)

  return (
    <div className="fallback">
      <div className="fallback__stars" aria-hidden="true" />
      <div className="fallback__planet" aria-hidden="true" />
      <header className="fallback__head">
        <span className="hud__wordmark">{SITE.name}</span>
        <span className="hud__serial">{SITE.tagline}</span>
      </header>

      <main className="fallback__main">
        <p className="fallback__notice">
          {reason === 'context' ? 'RENDER CONTEXT LOST' : 'WEBGL UNAVAILABLE'} — STATIC TRANSMISSION
        </p>

        {CHAPTERS.map((chapter) => (
          <section className="fallback__chapter" key={chapter.id}>
            <span className="eyebrow">
              <span>{chapter.number}</span> {chapter.title}
            </span>
            <h2 className="display fallback__title">
              {chapter.headline.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h2>
            <p className="support">{chapter.support}</p>
            <div className="metric-list">
              {chapter.metrics.map((metric) => (
                <div className="metric" key={metric.label}>
                  <span>{metric.label}</span>
                  <b>{metric.value}</b>
                </div>
              ))}
            </div>
            {chapter.id === 'milky-way' ? (
              <button
                type="button"
                className="fallback__link"
                onClick={() => setActivePlanet('earth')}
              >
                OPEN EARTH DATA
              </button>
            ) : null}
          </section>
        ))}

        <section className="fallback__chapter">
          <span className="eyebrow">
            <span>—</span> GALACTIC SURVEY
          </span>
          <div className="metric-list">
            {GALAXY_FACTS.map((fact) => (
              <div className="metric" key={fact.label}>
                <span>{fact.label}</span>
                <b>{fact.value}</b>
              </div>
            ))}
          </div>
          <p className="support">
            This edition is fully readable without a GPU. Enable hardware acceleration or open the
            site in a current browser to fly the actual 3D journey.
          </p>
        </section>
      </main>

      <footer className="fallback__foot">
        <span>{SITE.footer}</span>
        <span>{SITE.serial}</span>
      </footer>
    </div>
  )
}