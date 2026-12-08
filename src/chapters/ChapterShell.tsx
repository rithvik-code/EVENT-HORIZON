import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useRef, type ReactNode } from 'react'
import type { Chapter } from '@/data/chapters'
import { useExperienceStore } from '@/store/experienceStore'

gsap.registerPlugin(ScrollTrigger, useGSAP)

interface ChapterShellProps {
  chapter: Chapter
  children: ReactNode
  mode?: 'scrub' | 'intro' | 'final'
  className?: string
}

/**
 * Every chapter section owns its overlay animation, but all of them are
 * scrubbed by ScrollTrigger — nothing is driven by arbitrary delays, and every
 * entrance reverses when the user scrolls back up.
 */
export function ChapterShell({ chapter, children, mode = 'scrub', className = '' }: ChapterShellProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useExperienceStore((state) => state.reducedMotion)
  const ready = useExperienceStore((state) => state.ready)

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section) return
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', section)
      if (items.length === 0) return

      // Headlines marked "mask" are revealed by wiping a clip-path instead of
      // fading, for the nebula chapter.
      const maskItems = items.filter((item) => item.dataset.reveal === 'mask')
      const plainItems = items.filter((item) => item.dataset.reveal !== 'mask')

      if (reducedMotion) {
        gsap.set(items, {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0 0 0% 0)',
          clearProps: 'transform',
        })
        return
      }

      if (mode === 'final') {
        // The closing panel is anchored to the bottom of the document, so its
        // readout is triggered by the panel itself and holds once revealed.
        const panel = section.querySelector('.chapter__sticky') ?? section
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: panel,
            start: 'top bottom',
            end: 'top 35%',
            scrub: 0.5,
          },
        })
        timeline
          .fromTo(
            items,
            { opacity: 0, y: 46 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: 'power2.out' },
          )
          .to({}, { duration: 0.2 })
        return
      }

      if (mode === 'intro') {
        gsap.fromTo(
          items,
          { opacity: 0, y: 44 },
          { opacity: 1, y: 0, duration: 1.35, stagger: 0.13, ease: 'power3.out', delay: 0.2 },
        )
        gsap.to(items, {
          opacity: 0,
          y: -34,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: '52% top',
            end: 'bottom bottom',
            scrub: 0.5,
          },
        })
        return
      }

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
        },
      })

      if (plainItems.length > 0) {
        timeline.fromTo(
          plainItems,
          { opacity: 0, y: 48 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out' },
          0,
        )
      }

      if (maskItems.length > 0) {
        timeline.fromTo(
          maskItems,
          { clipPath: 'inset(0 0 100% 0)', opacity: 1, y: 30 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            duration: 0.62,
            stagger: 0.08,
            ease: 'power3.out',
          },
          0.04,
        )
      }

      timeline
        .to({}, { duration: 1.05 })
        .to(items, {
          opacity: 0,
          y: -38,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power2.in',
        })
    },
    { scope: sectionRef, dependencies: [reducedMotion, mode, ready], revertOnUpdate: true },
  )

  return (
    <section
      ref={sectionRef}
      id={chapter.id}
      className={`chapter ${className}`}
      style={{ height: `${chapter.heightVh}vh` }}
      aria-label={chapter.title}
    >
      <div className="chapter__sticky">
        <span className="chapter__ghost" aria-hidden="true">
          {chapter.number}
        </span>
        {children}
      </div>
    </section>
  )
}