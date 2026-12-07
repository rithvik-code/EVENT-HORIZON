export interface PlanetTextureSpec {
  palette: string[]
  bands: number
  warp: number
  contrast: number
  craters: number
  poleTint?: string
}

export interface PlanetRingSpec {
  inner: number
  outer: number
  tilt: number
  color: string
  color2: string
  opacity: number
}

export interface PlanetData {
  id: string
  name: string
  designation: string
  type: string
  radius: number
  orbitRadius: number
  orbitSpeed: number
  spinSpeed: number
  tilt: number
  phase: number
  /** Scroll threshold (0–1 of the whole journey) where the body appears. */
  reveal: number
  accent: string
  texture: PlanetTextureSpec
  ring?: PlanetRingSpec
  summary: string
  facts: { label: string; value: string }[]
  satellites: number
  /** Earth is rendered by the hero EarthScene instead of the diorama. */
  hero?: boolean
}

export const PLANETS: PlanetData[] = [
  {
    id: 'mercury',
    name: 'MERCURY',
    designation: 'SOL I',
    type: 'ROCKY PLANET',
    radius: 2.2,
    orbitRadius: 16,
    orbitSpeed: 0.24,
    spinSpeed: 0.07,
    tilt: 0.001,
    phase: 1.2,
    reveal: 0.32,
    accent: '#FF9C7A',
    texture: {
      palette: ['#3A322F', '#6B5F58', '#9C8E84', '#C4B5A7'],
      bands: 1.4,
      warp: 2.1,
      contrast: 0.22,
      craters: 190,
    },
    summary:
      'The smallest planet and the fastest — a cratered iron world with no atmosphere to soften the extremes. Days burn at 430 °C; nights fall to −180 °C.',
    facts: [
      { label: 'DIAMETER', value: '4,879 KM' },
      { label: 'DISTANCE', value: '57.9M KM' },
      { label: 'DAY', value: '58.6 EARTH DAYS' },
      { label: 'YEAR', value: '88 EARTH DAYS' },
    ],
    satellites: 0,
  },
  {
    id: 'venus',
    name: 'VENUS',
    designation: 'SOL II',
    type: 'TERRESTRIAL PLANET',
    radius: 3.2,
    orbitRadius: 24,
    orbitSpeed: 0.18,
    spinSpeed: -0.035,
    tilt: 0.05,
    phase: 4.1,
    reveal: 0.345,
    accent: '#FFC98F',
    texture: {
      palette: ['#8A5A2B', '#C98A48', '#E8B878', '#F7DFB4'],
      bands: 7,
      warp: 3.2,
      contrast: 0.55,
      craters: 0,
    },
    summary:
      'Earth’s runaway twin. A carbon-dioxide atmosphere dense enough to crush a submarine traps a greenhouse that keeps the surface at 465 °C — hotter than Mercury.',
    facts: [
      { label: 'DIAMETER', value: '12,104 KM' },
      { label: 'DISTANCE', value: '108.2M KM' },
      { label: 'DAY', value: '243 EARTH DAYS' },
      { label: 'YEAR', value: '225 EARTH DAYS' },
    ],
    satellites: 0,
  },
  {
    id: 'earth',
    name: 'EARTH',
    designation: 'SOL III',
    type: 'TERRESTRIAL PLANET',
    radius: 2.8,
    orbitRadius: 34,
    orbitSpeed: 0.13,
    spinSpeed: 0.5,
    tilt: 0.41,
    phase: 0,
    reveal: 0.36,
    accent: '#55D6FF',
    texture: {
      palette: ['#0A2E52', '#16577F', '#3E8FA8', '#D9E3D2'],
      bands: 2,
      warp: 2.4,
      contrast: 0.4,
      craters: 0,
    },
    summary:
      'The only world we know that carries life. Liquid water, a magnetic shield and an atmosphere thin enough to breathe — a narrow, improbable equilibrium.',
    facts: [
      { label: 'DIAMETER', value: '12,742 KM' },
      { label: 'DISTANCE', value: '149.6M KM' },
      { label: 'DAY', value: '23H 56M' },
      { label: 'YEAR', value: '365.25 DAYS' },
    ],
    satellites: 1,
    hero: true,
  },
  {
    id: 'mars',
    name: 'MARS',
    designation: 'SOL IV',
    type: 'TERRESTRIAL PLANET',
    radius: 2.6,
    orbitRadius: 46,
    orbitSpeed: 0.1,
    spinSpeed: 0.48,
    tilt: 0.44,
    phase: 2.8,
    reveal: 0.39,
    accent: '#FF3B4F',
    texture: {
      palette: ['#4A1C10', '#8C3B22', '#C56A3A', '#E7A777'],
      bands: 2.6,
      warp: 2.8,
      contrast: 0.3,
      craters: 120,
      poleTint: '#EDE6DA',
    },
    summary:
      'A cold desert with the largest volcano and canyon in the solar system. Rust-coloured iron dust, buried water ice, and evidence that rivers once ran.',
    facts: [
      { label: 'DIAMETER', value: '6,779 KM' },
      { label: 'DISTANCE', value: '227.9M KM' },
      { label: 'DAY', value: '24H 37M' },
      { label: 'YEAR', value: '687 EARTH DAYS' },
    ],
    satellites: 2,
  },
  {
    id: 'jupiter',
    name: 'JUPITER',
    designation: 'SOL V',
    type: 'GAS GIANT',
    radius: 8.6,
    orbitRadius: 62,
    orbitSpeed: 0.06,
    spinSpeed: 0.62,
    tilt: 0.05,
    phase: 5.2,
    reveal: 0.445,
    accent: '#FFB27A',
    texture: {
      palette: ['#6B4A34', '#A87A52', '#D9B189', '#F0DFC8'],
      bands: 13,
      warp: 4.6,
      contrast: 0.7,
      craters: 0,
    },
    summary:
      'A failed star with a storm wider than Earth. Jupiter holds 2.5 times the mass of every other planet combined and shepherds the entire outer system.',
    facts: [
      { label: 'DIAMETER', value: '139,820 KM' },
      { label: 'DISTANCE', value: '778.5M KM' },
      { label: 'DAY', value: '9H 56M' },
      { label: 'YEAR', value: '11.9 EARTH YEARS' },
    ],
    satellites: 95,
  },
  {
    id: 'saturn',
    name: 'SATURN',
    designation: 'SOL VI',
    type: 'GAS GIANT',
    radius: 7.2,
    orbitRadius: 78,
    orbitSpeed: 0.048,
    spinSpeed: 0.55,
    tilt: 0.47,
    phase: 0.7,
    reveal: 0.495,
    accent: '#FFD9A0',
    texture: {
      palette: ['#8A7848', '#BFA76F', '#E3D2A4', '#F7EED6'],
      bands: 17,
      warp: 3.4,
      contrast: 0.45,
      craters: 0,
    },
    ring: {
      inner: 9,
      outer: 15.2,
      tilt: 0.18,
      color: '#E8D9B4',
      color2: '#9C8A6A',
      opacity: 0.8,
    },
    summary:
      'A world less dense than water, wrapped in rings of ice and dust only tens of metres thick. Its hexagonal polar jet stream has no known analogue.',
    facts: [
      { label: 'DIAMETER', value: '116,460 KM' },
      { label: 'DISTANCE', value: '1.43B KM' },
      { label: 'DAY', value: '10H 42M' },
      { label: 'YEAR', value: '29.4 EARTH YEARS' },
    ],
    satellites: 146,
  },
  {
    id: 'uranus',
    name: 'URANUS',
    designation: 'SOL VII',
    type: 'ICE GIANT',
    radius: 4.4,
    orbitRadius: 92,
    orbitSpeed: 0.036,
    spinSpeed: -0.4,
    tilt: 1.71,
    phase: 3.6,
    reveal: 0.535,
    accent: '#8FE9E6',
    texture: {
      palette: ['#3E7E86', '#68AFB4', '#A2DCDF', '#D6F2F2'],
      bands: 5,
      warp: 1.8,
      contrast: 0.25,
      craters: 0,
    },
    summary:
      'Knocked onto its side, Uranus rolls around the sun with poles that each spend 42 years in daylight. Methane in its atmosphere absorbs red light, leaving cyan.',
    facts: [
      { label: 'DIAMETER', value: '50,724 KM' },
      { label: 'DISTANCE', value: '2.87B KM' },
      { label: 'DAY', value: '17H 14M' },
      { label: 'YEAR', value: '84 EARTH YEARS' },
    ],
    satellites: 28,
  },
  {
    id: 'neptune',
    name: 'NEPTUNE',
    designation: 'SOL VIII',
    type: 'ICE GIANT',
    radius: 4.2,
    orbitRadius: 104,
    orbitSpeed: 0.03,
    spinSpeed: 0.42,
    tilt: 0.49,
    phase: 1.9,
    reveal: 0.565,
    accent: '#6C8BFF',
    texture: {
      palette: ['#152A6E', '#22459C', '#3E6FD1', '#8FB4F5'],
      bands: 6,
      warp: 2.2,
      contrast: 0.35,
      craters: 0,
    },
    summary:
      'The outermost planet was found by mathematics before it was seen. Supersonic winds reach 2,100 km/h in the coldest atmosphere in the solar system.',
    facts: [
      { label: 'DIAMETER', value: '49,244 KM' },
      { label: 'DISTANCE', value: '4.5B KM' },
      { label: 'DAY', value: '16H 6M' },
      { label: 'YEAR', value: '164.8 EARTH YEARS' },
    ],
    satellites: 16,
  },
]

export const PLANET_BY_ID = new Map(PLANETS.map((planet) => [planet.id, planet]))

export const DIORAMA_PLANETS = PLANETS.filter((planet) => !planet.hero)