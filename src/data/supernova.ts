import { CHAPTER_SPANS } from './chapters'

const span = CHAPTER_SPANS.find((item) => item.id === 'supernova')
const start = span?.start ?? 0.8151
const end = span?.end ?? 0.9664
const width = Math.max(end - start, 0.001)

export const SUPERNOVA_SPAN: [number, number] = [start, end]

export interface SupernovaPhase {
  id: string
  label: string
  detail: string
  at: number
}

/** Phase boundaries are expressed as a fraction of the chapter's scroll. */
export const SUPERNOVA_PHASES: SupernovaPhase[] = [
  { id: 'stable', label: 'STABLE', detail: 'Hydrogen still burning in the core', at: 0.0 },
  { id: 'ignition', label: 'FUSION SHELLS', detail: 'Heavy elements build up in layers', at: 0.26 },
  { id: 'instability', label: 'INSTABILITY', detail: 'Iron core grows, fusion stalls', at: 0.5 },
  { id: 'collapse', label: 'CORE COLLAPSE', detail: 'The core falls inward in under a second', at: 0.66 },
  { id: 'explosion', label: 'IGNITION', detail: 'Shockwave rebounds through the star', at: 0.78 },
  { id: 'shockwave', label: 'SHOCKWAVE', detail: 'Ejecta sweep through surrounding gas', at: 0.87 },
  { id: 'remnant', label: 'REMNANT', detail: 'A neutron star or black hole remains', at: 0.95 },
]

/** Scroll-derived drivers for the 3D sequence. */
export const SUPERNOVA_DRIVERS = {
  brightness: [start + width * 0.18, start + width * 0.72] as [number, number],
  explosion: [start + width * 0.72, start + width * 0.82] as [number, number],
  shockwave: [start + width * 0.8, start + width * 0.94] as [number, number],
  remnant: [start + width * 0.9, end] as [number, number],
  fade: [end, end + 0.02] as [number, number],
}

export const SUPERNOVA_SCIENCE =
  'Core-collapse supernovae happen only in massive stars — roughly eight solar masses and above. Lower-mass stars never detonate: they shed their outer layers and end as white dwarfs.'