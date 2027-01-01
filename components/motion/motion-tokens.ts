/**
 * Sprint 08 — Motion Design System Tokens
 *
 * Restrained, natural timing and easing curves calibrated for GPU-only
 * transform/opacity transitions. Always bypassed under prefers-reduced-motion.
 */
export const MOTION_DURATION = {
  micro: 0.16,
  state: 0.24,
  page: 0.34,
  reveal: 0.58,
  choreography: 0.9,
} as const

export const MOTION_EASE = {
  expoOut: [0.16, 1, 0.3, 1] as [number, number, number, number],
  craft: [0.22, 1, 0.36, 1] as [number, number, number, number],
  standard: [0.4, 0, 0.2, 1] as [number, number, number, number],
} as const

export const MOTION_SPRING = {
  tactile: { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.5 },
  gentle: { type: 'spring' as const, stiffness: 180, damping: 26, mass: 0.7 },
} as const
