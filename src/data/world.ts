/**
 * Shared world layout. Distances are compressed for storytelling:
 * the solar system is staged as a diorama 168 units away from the hero Earth,
 * and the galaxy contains that diorama. This is an editorial scale, not a
 * proportional one — the brief asks for scale storytelling, not a simulator.
 */
export const WORLD = {
  earth: {
    position: [0, 0, 0] as const,
    radius: 1.2,
    tilt: (23.4 * Math.PI) / 180,
    moon: {
      orbitRadius: 6.4,
      radius: 0.33,
      inclination: 0.09,
      speed: 0.12,
      phase: 2.1,
    },
    sunDirection: [0.42, 0.24, 0.88] as const,
  },
  solar: {
    center: [-28, -12, -168] as const,
    sunRadius: 9,
  },
  galaxy: {
    center: [-28, -12, -168] as const,
    radius: 620,
    arms: 4,
    spin: 2.6,
    thickness: 22,
  },
  singularity: {
    radius: 13,
  },
} as const

export const SOLAR_CENTER = WORLD.solar.center
export const GALAXY_CENTER = WORLD.galaxy.center