import type { CSSProperties } from 'react'
import { CHAPTERS } from '@/data/chapters'
import { PLANETS } from '@/data/planets'
import { useExperienceStore } from '@/store/experienceStore'
import { ChapterShell } from './ChapterShell'

const chapter = CHAPTERS[1]

export function ChapterTwo() {
  const setActivePlanet = useExperienceStore((state) => state.setActivePlanet)

  return (
    <ChapterShell chapter={chapter} className="chapter--neighbourhood">
      <div className="chapter__inner">
        <div className="chapter__lead">
          <div className="chapter__meta-row">
            <span className="eyebrow" data-reveal>
              <span className="eyebrow__num">02</span>
              {chapter.title}
            </span>
            <span className="chapter__tag" data-reveal>
              {chapter.eyebrow}
            </span>
          </div>

          <h1 className="display" data-reveal>
            {chapter.headline.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>

          <p className="support chapter__support" data-reveal>
            {chapter.support}
          </p>

          <div className="planet-picker" data-reveal>
            <span className="planet-picker__label">SELECT A WORLD</span>
            <div className="planet-picker__list">
              {PLANETS.map((planet) => (
                <button
                  key={planet.id}
                  type="button"
                  className="planet-picker__item"
                  style={{ '--accent': planet.accent } as CSSProperties}
                  onClick={() => setActivePlanet(planet.id)}
                  data-cursor="interactive"
                >
                  <span className="planet-picker__dot" />
                  {planet.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="chapter__aside">
          <div className="metric-list" data-reveal>
            {chapter.metrics.map((metric) => (
              <div className="metric" key={metric.label}>
                <span>{metric.label}</span>
                <b>{metric.value}</b>
              </div>
            ))}
          </div>
          <p className="chapter__note" data-reveal>
            Distances are designed, not proportional. At true scale, the outer planets would sit
            kilometres beyond the edge of your screen.
          </p>
        </aside>
      </div>
    </ChapterShell>
  )
}