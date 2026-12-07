import { create } from 'zustand'
import { ambient } from '@/lib/audio'
import { detectQuality, QUALITY_SEQUENCE, type Quality } from '@/lib/quality'

interface ExperienceState {
  quality: Quality
  qualityMode: 'auto' | 'manual'
  chapter: number
  activePlanetId: string | null
  hoveredPlanetId: string | null
  soundOn: boolean
  reducedMotion: boolean
  ready: boolean
  menuOpen: boolean
  setChapter: (chapter: number) => void
  setActivePlanet: (id: string | null) => void
  setHoveredPlanet: (id: string | null) => void
  setQuality: (quality: Quality, mode?: 'auto' | 'manual') => void
  cycleQuality: () => void
  toggleSound: () => void
  setReducedMotion: (value: boolean) => void
  setReady: (value: boolean) => void
  setMenuOpen: (value: boolean) => void
}

export const useExperienceStore = create<ExperienceState>((set, get) => ({
  quality: detectQuality(),
  qualityMode: 'auto',
  chapter: 0,
  activePlanetId: null,
  hoveredPlanetId: null,
  soundOn: false,
  reducedMotion: false,
  ready: false,
  menuOpen: false,

  setChapter: (chapter) => {
    if (get().chapter === chapter) return
    set({ chapter })
    ambient.setMood(chapter)
  },
  setActivePlanet: (activePlanetId) => set({ activePlanetId }),
  setHoveredPlanet: (hoveredPlanetId) => {
    if (get().hoveredPlanetId === hoveredPlanetId) return
    set({ hoveredPlanetId })
  },
  setQuality: (quality, mode = 'manual') => set({ quality, qualityMode: mode }),
  cycleQuality: () => {
    const current = get().quality
    const index = QUALITY_SEQUENCE.indexOf(current)
    const next = QUALITY_SEQUENCE[(index + 1) % QUALITY_SEQUENCE.length]
    set({ quality: next, qualityMode: 'manual' })
  },
  toggleSound: () => {
    const { soundOn } = get()
    if (soundOn) {
      ambient.stop()
      set({ soundOn: false })
    } else {
      void ambient.start()
      set({ soundOn: true })
    }
  },
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setReady: (ready) => {
    if (get().ready === ready) return
    set({ ready })
  },
  setMenuOpen: (menuOpen) => set({ menuOpen }),
}))