import { SupernovaReadout } from '@/components/SupernovaReadout'
import { CHAPTER_BY_ID } from '@/data/chapters'
import { SUPERNOVA_SCIENCE } from '@/data/supernova'
import { ChapterShell } from './ChapterShell'

const chapter = CHAPTER_BY_ID.get('supernova')!

export function ChapterSeven() {
  return (
    <ChapterShell chapter={chapter} className="chapter--supernova">
      <div className="chapter__inner">
        <div className="chapter__lead">
          <div className="chapter__meta-row">
            <span className="eyebrow" data-reveal>
              <span className="eyebrow__num">07</span>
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

        <aside className="chapter__aside" data-reveal>
          <SupernovaReadout />
          <div className="metric-list">
            {chapter.metrics.map((metric) => (
              <div className="metric" key={metric.label}>
                <span>{metric.label}</span>
                <b>{metric.value}</b>
              </div>
            ))}
          </div>
          <p className="chapter__note">{SUPERNOVA_SCIENCE}</p>
        </aside>
      </div>
    </ChapterShell>
  )
}