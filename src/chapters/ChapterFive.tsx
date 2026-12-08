import { CHAPTER_BY_ID } from '@/data/chapters'
import { ChapterShell } from './ChapterShell'

const chapter = CHAPTER_BY_ID.get('nebula')!

export function ChapterFive() {
  return (
    <ChapterShell chapter={chapter} className="chapter--nebula">
      <div className="chapter__inner">
        <div className="chapter__lead">
          <div className="chapter__meta-row">
            <span className="eyebrow" data-reveal>
              <span className="eyebrow__num">05</span>
              {chapter.title}
            </span>
            <span className="chapter__tag" data-reveal>
              {chapter.eyebrow}
            </span>
          </div>

          <h1 className="display" data-reveal="mask">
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
            These clouds are darker than the space around them, and colder than anything on Earth.
            Gravity only needs a little time.
          </p>
        </aside>
      </div>
    </ChapterShell>
  )
}