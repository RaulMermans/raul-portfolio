'use client'

import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'

/**
 * Adapted from ibelick/motion-primitives (components/core/scroll-progress.tsx, MIT).
 * Hairline spring-damped reading progress bar pinned cleanly below the header.
 */
export function ScrollProgress() {
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })

  if (prefersReduced) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        background: '#111111',
        transformOrigin: '0% 50%',
        scaleX,
        zIndex: 340,
        pointerEvents: 'none',
      }}
    />
  )
}
