import { CHAPTER_BY_ID } from '@/data/chapters'
import { BEYOND_COPY } from '@/data/galaxy'
import { SITE } from '@/data/site'
import { scrollToTop } from '@/hooks/useScrollDirector'
import { ChapterShell } from './ChapterShell'

const chapter = CHAPTER_BY_ID.get('beyond')!

export function Outro() {
  return (
    <ChapterShell chapter={chapter} mode="final" className="chapter--beyond">
      <div className="chapter__inner chapter__inner--center">
        <div className="chapter__lead chapter__lead--center">
          <span className="eyebrow" data-reveal>
            <span className="eyebrow__num">∞</span>
            {BEYOND_COPY.kicker}
          </span>

          <h2 className="display display--outro" data-reveal>
            {BEYOND_COPY.title.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>

          <p className="support chapter__support" data-reveal>
            {BEYOND_COPY.body}
          </p>

          <div className="outro__actions" data-reveal>
            <button
              type="button"
              className="outro__button"
              onClick={scrollToTop}
              data-cursor="interactive"
            >
              <span>{BEYOND_COPY.action}</span>
              <span className="outro__arrow" aria-hidden="true">
                ↑
              </span>
            </button>
            <span className="hud__serial">{SITE.ending}</span>
          </div>
        </div>
      </div>
    </ChapterShell>
  )
}