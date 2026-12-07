export interface GalaxyConfig {
  arms: number
  radius: number
  spin: number
  thickness: number
  coreRadius: number
  palette: {
    core: string
    inner: string
    mid: string
    outer: string
  }
}

export const GALAXY: GalaxyConfig = {
  arms: 4,
  radius: 620,
  spin: 1.55,
  thickness: 24,
  coreRadius: 96,
  palette: {
    core: '#FFF1D6',
    inner: '#FFC493',
    mid: '#9A74FF',
    outer: '#5FC8FF',
  },
}

export const GALAXY_FACTS = [
  { label: 'DIAMETER', value: '100,000 LY' },
  { label: 'STARS', value: '100–400 BILLION' },
  { label: 'SUN DISTANCE', value: '26,000 LY' },
  { label: 'ROTATION', value: '225M YEARS' },
]

export const BEYOND_COPY = {
  kicker: 'TRANSMISSION ENDS',
  title: ['THE JOURNEY', 'CONTINUES.'],
  body: 'What lies beyond the horizon cannot be described — only travelled.',
  action: 'RETURN TO ORIGIN',
}