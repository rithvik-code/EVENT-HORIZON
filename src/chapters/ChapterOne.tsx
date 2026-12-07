import { CHAPTERS } from '@/data/chapters'
import { SITE } from '@/data/site'
import { ChapterShell } from './ChapterShell'

const chapter = CHAPTERS[0]

export function ChapterOne() {
  return (
    <ChapterShell chapter={chapter} mode="intro" className="chapter--awakening">
      <div className="chapter__inner">
        <div className="chapter__lead">
          <div className="chapter__meta-row">
            <span className="eyebrow" data-reveal>
              <span className="eyebrow__num">01</span>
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
            {chapter.metrics.map((metric) => (
              <div className="metric" key={metric.label}>
                <span>{metric.label}</span>
                <b>{metric.value}</b>
              </div>
            ))}
          </div>
          <p className="chapter__note" data-reveal>
            One planet. One star. One narrow band of habitability in an otherwise silent sky.
          </p>
        </aside>
      </div>

      <div className="scroll-hint" data-reveal>
        <span className="scroll-hint__label">{SITE.cta}</span>
        <span className="scroll-hint__line" aria-hidden="true">
          <span className="scroll-hint__dot" />
        </span>
      </div>
    </ChapterShell>
  )
}