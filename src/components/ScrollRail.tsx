import { useEffect, useRef } from 'react'
import { journey } from '@/animation/journey'
import { CHAPTERS, CHAPTER_SPANS } from '@/data/chapters'
import { formatPercent } from '@/lib/math'

/**
 * The rail reads the journey object directly inside its own frame loop: no
 * React re-render per scroll pixel.
 */
export function ScrollRail() {
  const fillRef = useRef<HTMLSpanElement>(null)
  const valueRef = useRef<HTMLSpanElement>(null)
  const chapterRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    let lastChapter = -1
    const loop = () => {
      const progress = journey.progress
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${Math.max(progress, 0.001)})`
      if (valueRef.current) valueRef.current.textContent = formatPercent(progress)
      if (chapterRef.current && journey.chapter !== lastChapter) {
        lastChapter = journey.chapter
        chapterRef.current.textContent = CHAPTERS[lastChapter]?.number ?? '01'
      }
      frame = window.requestAnimationFrame(loop)
    }
    frame = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return (
    <aside className="rail" aria-hidden="true">
      <span className="rail__value" ref={valueRef}>
        000%
      </span>
      <div className="rail__track">
        <span className="rail__fill" ref={fillRef} />
        {CHAPTER_SPANS.map((span, index) => (
          <span
            key={span.id}
            className="rail__tick"
            style={{ top: `${Math.min(span.start * 100, 100)}%` }}
          >
            <span className="rail__tick-mark" />
            <span className="rail__tick-label">{CHAPTERS[index].number}</span>
          </span>
        ))}
      </div>
      <span className="rail__chapter" ref={chapterRef}>
        01
      </span>
      <span className="rail__caption">PROGRESS</span>
    </aside>
  )
}