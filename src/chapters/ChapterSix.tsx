import { StellarStageCaption, StellarStagePanel } from '@/components/StellarStagePanel'
import { CHAPTER_BY_ID } from '@/data/chapters'
import { ChapterShell } from './ChapterShell'

const chapter = CHAPTER_BY_ID.get('stellar-life')!

export function ChapterSix() {
  return (
    <ChapterShell chapter={chapter} className="chapter--stellar">
      <div className="chapter__inner">
        <div className="chapter__lead">
          <div className="chapter__meta-row">
            <span className="eyebrow" data-reveal>
              <span className="eyebrow__num">06</span>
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

          <StellarStageCaption />
        </div>

        <aside className="chapter__aside" data-reveal>
          <StellarStagePanel />
        </aside>
      </div>
    </ChapterShell>
  )
}