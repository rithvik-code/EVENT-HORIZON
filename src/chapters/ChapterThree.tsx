import { CHAPTERS } from '@/data/chapters'
import { GALAXY_FACTS } from '@/data/galaxy'
import { ChapterShell } from './ChapterShell'

const chapter = CHAPTERS[2]

export function ChapterThree() {
  return (
    <ChapterShell chapter={chapter} className="chapter--milky-way">
      <div className="chapter__inner">
        <div className="chapter__lead">
          <div className="chapter__meta-row">
            <span className="eyebrow" data-reveal>
              <span className="eyebrow__num">03</span>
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
        </div>

        <aside className="chapter__aside">
          <div className="metric-list" data-reveal>
            {GALAXY_FACTS.map((fact) => (
              <div className="metric" key={fact.label}>
                <span>{fact.label}</span>
                <b>{fact.value}</b>
              </div>
            ))}
          </div>
          <p className="chapter__note" data-reveal>
            Every star you see is a sun. Every gap between them is measured in years of light.
          </p>
        </aside>
      </div>
    </ChapterShell>
  )
}