import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { CHAPTERS } from '@/data/chapters'
import { NAV_ITEMS, SITE } from '@/data/site'
import { QUALITY_PRESETS } from '@/lib/quality'
import { scrollToChapter, scrollToTop } from '@/hooks/useScrollDirector'
import { useExperienceStore } from '@/store/experienceStore'

function SoundToggle({ compact = false }: { compact?: boolean }) {
  const soundOn = useExperienceStore((state) => state.soundOn)
  const toggleSound = useExperienceStore((state) => state.toggleSound)
  return (
    <button
      type="button"
      className={`hud__control${compact ? ' hud__control--wide' : ''}`}
      onClick={toggleSound}
      aria-pressed={soundOn}
      aria-label={soundOn ? 'Mute ambience' : 'Enable ambience'}
      data-cursor="interactive"
    >
      <span className="sound-bars" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      {compact ? <span>{soundOn ? 'SOUND ON' : 'SOUND OFF'}</span> : <span className="hud__control-label">SOUND</span>}
    </button>
  )
}

function QualityToggle({ compact = false }: { compact?: boolean }) {
  const quality = useExperienceStore((state) => state.quality)
  const cycleQuality = useExperienceStore((state) => state.cycleQuality)
  return (
    <button
      type="button"
      className={`hud__control${compact ? ' hud__control--wide' : ''}`}
      onClick={cycleQuality}
      aria-label={`Render quality: ${QUALITY_PRESETS[quality].label}. Activate to change.`}
      title="Cycle render quality"
      data-cursor="interactive"
    >
      <span className="hud__control-label">QUALITY</span>
      <span className="hud__control-value">{QUALITY_PRESETS[quality].label}</span>
    </button>
  )
}

function MobileMenu() {
  const menuOpen = useExperienceStore((state) => state.menuOpen)
  const setMenuOpen = useExperienceStore((state) => state.setMenuOpen)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen, setMenuOpen])

  return (
    <AnimatePresence>
      {menuOpen ? (
        <motion.div
          className="nav-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="nav-overlay__head">
            <span className="hud__serial">{SITE.serial}</span>
            <button
              type="button"
              className="hud__control hud__control--wide"
              onClick={() => setMenuOpen(false)}
            >
              CLOSE
            </button>
          </div>
          <nav className="nav-overlay__list" aria-label="Chapters">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nav-overlay__item"
                onClick={() => {
                  setMenuOpen(false)
                  window.setTimeout(() => scrollToChapter(item.id), 60)
                }}
              >
                <span className="nav-overlay__num">{item.number}</span>
                <span className="nav-overlay__label">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="nav-overlay__foot">
            <SoundToggle compact />
            <QualityToggle compact />
            <span className="hud__serial">{SITE.ending}</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export function SiteHeader() {
  const chapterIndex = useExperienceStore((state) => state.chapter)
  const menuOpen = useExperienceStore((state) => state.menuOpen)
  const setMenuOpen = useExperienceStore((state) => state.setMenuOpen)
  const chapter = CHAPTERS[chapterIndex] ?? CHAPTERS[0]

  return (
    <header className="hud">
      <button type="button" className="hud__brand" onClick={scrollToTop} data-cursor="interactive">
        <span className="hud__wordmark">{SITE.name}</span>
        <span className="hud__serial">{SITE.serial}</span>
      </button>

      <div className="hud__chapter" aria-live="polite">
        <span className="hud__chapter-num">{chapter.number}</span>
        <span className="hud__chapter-name">{chapter.shortTitle}</span>
      </div>

      <div className="hud__controls">
        <SoundToggle />
        <QualityToggle />
        <button
          type="button"
          className="hud__control hud__menu"
          aria-expanded={menuOpen}
          aria-controls="chapter-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          data-cursor="interactive"
        >
          <span className="hud__control-label">MENU</span>
          <span className="hud__menu-icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      <MobileMenu />
    </header>
  )
}