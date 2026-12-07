import { CHAPTER_SPANS } from './chapters'
import { DEEP } from './deep'

export interface StellarStage {
  id: string
  number: string
  name: string
  shortName: string
  position: [number, number, number]
  radius: number
  science: string
  facts: { label: string; value: string }[]
  /** Normalised scroll window where this stage is the focus. */
  window: [number, number]
}

interface StageDefinition {
  id: string
  number: string
  name: string
  shortName: string
  science: string
  facts: { label: string; value: string }[]
  radius: number
}

const DEFINITIONS: StageDefinition[] = [
  {
    id: 'nursery',
    number: '01',
    name: 'STELLAR NURSERY',
    shortName: 'NURSERY',
    radius: 96,
    science:
      'A cold molecular cloud, tens of light years across, begins to fragment. Gravity pulls the densest knots inward; the cloud’s own weight becomes its engine.',
    facts: [
      { label: 'CLOUD MASS', value: '10³–10⁶ M☉' },
      { label: 'TEMPERATURE', value: '10–20 K' },
      { label: 'LIFETIME', value: '10M YR' },
    ],
  },
  {
    id: 'protostar',
    number: '02',
    name: 'PROTOSTAR',
    shortName: 'PROTOSTAR',
    radius: 22,
    science:
      'As the core contracts, gravitational energy becomes heat. A rotating disc of gas and dust feeds the embryo, and twin jets punch outward along its poles.',
    facts: [
      { label: 'AGE', value: '~100,000 YR' },
      { label: 'CORE TEMP', value: '1M K' },
      { label: 'FUSION', value: 'NOT YET' },
    ],
  },
  {
    id: 'main-sequence',
    number: '03',
    name: 'MAIN SEQUENCE',
    shortName: 'MAIN SEQUENCE',
    radius: 38,
    science:
      'Hydrogen fusion ignites. Radiation pressure balances gravity — stellar equilibrium — and the star settles into the longest phase of its life.',
    facts: [
      { label: 'FUSION', value: 'H → He' },
      { label: 'CORE TEMP', value: '15M K' },
      { label: 'STATE', value: 'STABLE' },
    ],
  },
  {
    id: 'red-giant',
    number: '04',
    name: 'RED GIANT',
    shortName: 'RED GIANT',
    radius: 92,
    science:
      'Hydrogen in the core runs out. The core contracts and heats, fusion moves into a shell, and the outer envelope swells and cools dramatically.',
    facts: [
      { label: 'RADIUS', value: '×100' },
      { label: 'SURFACE', value: '3,000 K' },
      { label: 'CORE', value: 'CARBON / OXYGEN' },
    ],
  },
  {
    id: 'collapse',
    number: '05',
    name: 'STELLAR COLLAPSE',
    shortName: 'COLLAPSE',
    radius: 26,
    science:
      'Without fusion pressure the core gives way. What happens next depends on mass: a white dwarf below ~8 M☉, a neutron star up to ~20 M☉, a black hole beyond.',
    facts: [
      { label: 'CORE MASS', value: '>1.4 M☉' },
      { label: 'COLLAPSE', value: '<1 SECOND' },
      { label: 'ENDING', value: 'MASS-DEPENDENT' },
    ],
  },
]

const chapterSpan = CHAPTER_SPANS.find((span) => span.id === 'stellar-life')
const spanStart = chapterSpan?.start ?? 0.6555
const spanEnd = chapterSpan?.end ?? 0.8151
const spanWidth = Math.max(spanEnd - spanStart, 0.001)

export const STELLAR_SPAN: [number, number] = [spanStart, spanEnd]

export const STELLAR_STAGES: StellarStage[] = DEFINITIONS.map((definition, index) => {
  const focus = spanStart + spanWidth * (0.12 + index * 0.19)
  const halfWidth = spanWidth * 0.11
  return {
    ...definition,
    position: [
      DEEP.stellarX,
      DEEP.stellarY,
      DEEP.stellarZStart - index * DEEP.stellarSpacing,
    ],
    window: [focus - halfWidth, focus + halfWidth],
  }
})

export const STELLAR_MASS_ENDINGS = [
  { mass: '< 8 M☉', ending: 'WHITE DWARF', note: 'Quiet envelope ejection' },
  { mass: '8–20 M☉', ending: 'NEUTRON STAR', note: 'Core-collapse supernova' },
  { mass: '> 20 M☉', ending: 'BLACK HOLE', note: 'Direct collapse or supernova' },
]