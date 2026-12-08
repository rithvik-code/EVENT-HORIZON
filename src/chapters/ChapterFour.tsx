import { CHAPTER_BY_ID } from '@/data/chapters'
import { DEEP_FACTS } from '@/data/deep'
import { ChapterShell } from './ChapterShell'

const chapter = CHAPTER_BY_ID.get('deep-space')!

export function ChapterFour() {
  return (
    <ChapterShell chapter={chapter} className="chapter--deep">
      <div className="chapter__inner">
        <div className="chapter__lead">
          <div className="chapter__meta-row">
            <span className="eyebrow" data-reveal>
              <span className="eyebrow__num">04</span>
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
            {DEEP_FACTS.map((fact) => (
              <div className="metric" key={fact.label}>
                <span>{fact.label}</span>
                <b>{fact.value}</b>
              </div>
            ))}
          </div>
          <p className="chapter__note" data-reveal>
            Every smudge of light in this field is an entire galaxy — most of them older than the
            Earth, and far larger.
          </p>
        </aside>
      </div>
    </ChapterShell>
  )
}