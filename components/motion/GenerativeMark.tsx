'use client'

import { motion, useReducedMotion } from 'framer-motion'

/**
 * Generative RM architectural emblem.
 * Morphs its modular grid geometry parametrically based on the active project or plate index.
 */
interface GenerativeMarkProps {
  seed: number
  size?: number
}

const ARCHITECTURES = [
  // 0: Balanced RM monolith
  [
    { x: 4, y: 4, w: 14, h: 36 },
    { x: 22, y: 4, w: 16, h: 16 },
    { x: 22, y: 24, w: 16, h: 16 },
    { x: 42, y: 4, w: 14, h: 36 },
  ],
  // 1: Reeprov — branching replay lanes
  [
    { x: 4, y: 12, w: 14, h: 20 },
    { x: 22, y: 4, w: 18, h: 12 },
    { x: 22, y: 24, w: 28, h: 16 },
    { x: 44, y: 4, w: 12, h: 12 },
  ],
  // 2: Photography — vertical architectural frame
  [
    { x: 4, y: 4, w: 22, h: 36 },
    { x: 30, y: 4, w: 26, h: 20 },
    { x: 30, y: 28, w: 12, h: 12 },
    { x: 46, y: 28, w: 10, h: 12 },
  ],
  // 3: Cortex Aion — layered data strata
  [
    { x: 4, y: 4, w: 52, h: 8 },
    { x: 4, y: 16, w: 34, h: 8 },
    { x: 42, y: 16, w: 14, h: 24 },
    { x: 4, y: 28, w: 34, h: 12 },
  ],
  // 4: Applied AI Operations — gated approval rail
  [
    { x: 4, y: 14, w: 14, h: 16 },
    { x: 22, y: 4, w: 6, h: 36 },
    { x: 32, y: 14, w: 24, h: 16 },
    { x: 32, y: 4, w: 24, h: 6 },
  ],
  // 5: Coast — wide horizon composition
  [
    { x: 4, y: 4, w: 52, h: 16 },
    { x: 4, y: 24, w: 52, h: 16 },
    { x: 36, y: 16, w: 12, h: 6 },
    { x: 4, y: 22, w: 52, h: 2 },
  ],
] as const

export function GenerativeMark({ seed, size = 44 }: GenerativeMarkProps) {
  const prefersReduced = useReducedMotion()
  const blocks = ARCHITECTURES[Math.abs(seed) % ARCHITECTURES.length]

  return (
    <svg
      width={size}
      height={Math.round((size * 44) / 60)}
      viewBox="0 0 60 44"
      fill="none"
      aria-hidden="true"
      style={{ display: 'block', flex: 'none' }}
    >
      {blocks.map((b, i) => (
        <motion.rect
          key={i}
          rx="2"
          fill="#111111"
          fillOpacity={i === 0 ? 1 : i === 1 ? 0.78 : i === 2 ? 0.45 : 0.22}
          initial={false}
          animate={{ x: b.x, y: b.y, width: b.w, height: b.h }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 260, damping: 26, mass: 0.6 }
          }
        />
      ))}
    </svg>
  )
}
