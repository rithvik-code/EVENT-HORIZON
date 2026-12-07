/** Layout of the deep-universe corridor that follows the Milky Way. */
export const DEEP = {
  /** The camera travels along -Z after crossing the galactic core. */
  corridor: { x: -20, y: 40 },
  nebulaCenter: [-28, 20, -3600] as const,
  nebulaRadius: 820,
  stellarX: -120,
  stellarY: 40,
  stellarZStart: -4520,
  stellarSpacing: 200,
  supernovaPosition: [-120, 40, -5560] as const,
}

export type GalaxyKind = 'spiral' | 'barred' | 'elliptical' | 'irregular'

export interface DeepGalaxy {
  id: string
  kind: GalaxyKind
  /** World position of the galaxy centre. */
  position: [number, number, number]
  scale: number
  rotation: number
  tint: string
  annotation?: {
    name: string
    classification: string
    distance: string
  }
}

/** Three named galaxies carry the scientific annotations; the rest are fill. */
export const NAMED_GALAXIES: DeepGalaxy[] = [
  {
    id: 'andromeda',
    kind: 'spiral',
    position: [-210, 240, -1880],
    scale: 560,
    rotation: 0.6,
    tint: '#cfd8ff',
    annotation: {
      name: 'ANDROMEDA',
      classification: 'SPIRAL / M31',
      distance: '2.5M LY',
    },
  },
  {
    id: 'm82',
    kind: 'irregular',
    position: [300, -90, -2520],
    scale: 380,
    rotation: 2.2,
    tint: '#ffc6a8',
    annotation: {
      name: 'M82',
      classification: 'STARBURST',
      distance: '12M LY',
    },
  },
  {
    id: 'ngc1300',
    kind: 'barred',
    position: [-360, 40, -3180],
    scale: 440,
    rotation: 4.1,
    tint: '#b9c8ff',
    annotation: {
      name: 'NGC 1300',
      classification: 'BARRED SPIRAL',
      distance: '61M LY',
    },
  },
]

/** Fill galaxies spread through the corridor at increasing distance. */
export const DEEP_GALAXY_FIELD = {
  count: 26,
  zRange: [-1200, -6800] as [number, number],
  span: 2600,
  height: 1500,
  tint: ['#a9b8ff', '#d9c8ff', '#ffd0b0', '#9fe6ff'],
}

export const NEBULA_CLOUD_COLORS = ['#7654ff', '#55d6ff', '#ff5fd2', '#ffb27a', '#9a74ff', '#3f8dff']

export const DEEP_FACTS = [
  { label: 'DISTANCE FROM EARTH', value: '2.5M LY' },
  { label: 'OBSERVABLE UNIVERSE', value: '93B LY' },
  { label: 'SURVEY DEPTH', value: '13.6B LY' },
]