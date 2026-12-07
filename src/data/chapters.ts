export type ChapterId =
  | 'awakening'
  | 'neighbourhood'
  | 'milky-way'
  | 'deep-space'
  | 'nebula'
  | 'stellar-life'
  | 'supernova'
  | 'beyond'

export interface ChapterMetric {
  label: string
  value: string
}

export interface Chapter {
  id: ChapterId
  /** Display number used by the HUD. The closing transition is not numbered. */
  number: string
  title: string
  shortTitle: string
  eyebrow: string
  headline: string[]
  support: string
  metrics: ChapterMetric[]
  /** Scroll length of the chapter, in viewport heights. Drives both DOM and 3D pacing. */
  heightVh: number
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'awakening',
    number: '01',
    title: 'THE AWAKENING',
    shortTitle: 'AWAKENING',
    eyebrow: 'ORBITAL OBSERVATION — 408 KM ABOVE SEA LEVEL',
    headline: ['THE UNIVERSE', 'IS BIGGER', 'THAN YOU THINK.'],
    support: 'Somewhere, beyond everything you know...',
    metrics: [
      { label: 'OBJECT', value: 'EARTH' },
      { label: 'RADIUS', value: '6,371 KM' },
      { label: 'SIGNAL', value: 'LOCKED' },
    ],
    heightVh: 280,
  },
  {
    id: 'neighbourhood',
    number: '02',
    title: 'OUR COSMIC NEIGHBOURHOOD',
    shortTitle: 'NEIGHBOURHOOD',
    eyebrow: 'SOLAR SYSTEM — LOCAL INTERSTELLAR CLOUD',
    headline: ['OUR HOME', 'IS A SPECK.'],
    support:
      'Eight worlds, one ordinary star, and a scale that refuses to fit inside the human imagination.',
    metrics: [
      { label: 'STAR', value: '1' },
      { label: 'PLANETS', value: '8' },
      { label: 'LIGHT DELAY', value: '8M 20S' },
    ],
    heightVh: 320,
  },
  {
    id: 'milky-way',
    number: '03',
    title: 'THE MILKY WAY',
    shortTitle: 'MILKY WAY',
    eyebrow: 'GALACTIC SURVEY — ORION ARM',
    headline: ['BILLIONS OF STARS.', 'ONE GALAXY.'],
    support:
      'Our sun is one of them — twenty-six thousand light years from the centre, circling a supermassive silence.',
    metrics: [
      { label: 'DIAMETER', value: '100,000 LY' },
      { label: 'STARS', value: '100–400 B' },
      { label: 'AGE', value: '13.6 B YR' },
    ],
    heightVh: 300,
  },
  {
    id: 'deep-space',
    number: '04',
    title: 'ENTER THE DEEP UNIVERSE',
    shortTitle: 'DEEP UNIVERSE',
    eyebrow: 'INTERGALACTIC VOID — SURVEY 04',
    headline: ['SPACE HAS NO', 'END IN SIGHT.'],
    support:
      'What lies beyond our cosmic neighbourhood is beyond ordinary imagination.',
    metrics: [
      { label: 'DISTANCE FROM EARTH', value: '2.5M LY' },
      { label: 'DEEPEST SURVEY', value: '13.6B LY' },
      { label: 'GALAXIES IN FRAME', value: '10,000+' },
    ],
    heightVh: 320,
  },
  {
    id: 'nebula',
    number: '05',
    title: 'NEBULA EXPLORATION',
    shortTitle: 'NEBULA',
    eyebrow: 'MOLECULAR CLOUD — STAR-FORMING REGION',
    headline: ['WHERE STARS', 'ARE BORN.'],
    support:
      'Cold gas, dark dust and gravity: the raw material of every star that has ever burned.',
    metrics: [
      { label: 'CLOUD DIAMETER', value: '100 LY' },
      { label: 'TEMPERATURE', value: '10–20 K' },
      { label: 'MASS', value: '1,000 M☉' },
    ],
    heightVh: 340,
  },
  {
    id: 'stellar-life',
    number: '06',
    title: 'THE LIFE OF A STAR',
    shortTitle: 'STELLAR LIFE',
    eyebrow: 'STELLAR EVOLUTION — 5 STAGES',
    headline: ['EVERY STAR', 'HAS A STORY.'],
    support:
      'From a collapsing cloud to the last of its fuel — a star is a balance between gravity and light.',
    metrics: [
      { label: 'MASS RANGE', value: '0.08–100 M☉' },
      { label: 'FUSION', value: 'H → He' },
      { label: 'LIFESPAN', value: '10M–10T YR' },
    ],
    heightVh: 380,
  },
  {
    id: 'supernova',
    number: '07',
    title: 'SUPERNOVA',
    shortTitle: 'SUPERNOVA',
    eyebrow: 'CORE-COLLAPSE — FINAL TRANSMISSION',
    headline: ['EVEN STARS', 'HAVE AN END.'],
    support:
      'For the most massive stars the last second is the brightest — and the seed of everything that follows.',
    metrics: [
      { label: 'PROGENITOR', value: '> 8 M☉' },
      { label: 'ENERGY', value: '10⁴⁴ J' },
      { label: 'REMNANT', value: 'NEUTRON STAR / BH' },
    ],
    heightVh: 360,
  },
  {
    id: 'beyond',
    number: '—',
    title: 'BEYOND THE HORIZON',
    shortTitle: 'BEYOND',
    eyebrow: 'TRANSMISSION ENDS — DEEP FIELD',
    headline: ['THE JOURNEY', 'CONTINUES.'],
    support: 'What lies beyond the horizon cannot be described. Only travelled.',
    metrics: [
      { label: 'STATUS', value: 'UNKNOWN' },
      { label: 'RANGE', value: '∞' },
      { label: 'SIGNAL', value: 'FADING' },
    ],
    heightVh: 180,
  },
]

const TOTAL_VH = CHAPTERS.reduce((total, chapter) => total + chapter.heightVh, 0)
export const SCROLLABLE_VH = TOTAL_VH - 100

export interface ChapterSpan {
  id: ChapterId
  index: number
  start: number
  end: number
}

/** Normalised scroll window for each chapter, derived from the DOM heights. */
export const CHAPTER_SPANS: ChapterSpan[] = CHAPTERS.map((chapter, index) => {
  const offset = CHAPTERS.slice(0, index).reduce((total, item) => total + item.heightVh, 0)
  const start = offset / SCROLLABLE_VH
  const end = Math.min((offset + chapter.heightVh) / SCROLLABLE_VH, 1)
  return { id: chapter.id, index, start, end }
})

export function chapterIndexFromProgress(progress: number): number {
  for (let i = CHAPTER_SPANS.length - 1; i >= 0; i -= 1) {
    if (progress >= CHAPTER_SPANS[i].start) return i
  }
  return 0
}

export function chapterProgress(progress: number, index: number): number {
  const span = CHAPTER_SPANS[index]
  if (!span) return 0
  const width = Math.max(span.end - span.start, 0.0001)
  return Math.min(Math.max((progress - span.start) / width, 0), 1)
}

export const CHAPTER_BY_ID = new Map(CHAPTERS.map((chapter) => [chapter.id, chapter]))