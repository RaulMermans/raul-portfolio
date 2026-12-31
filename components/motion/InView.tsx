'use client'

import { type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * Adapted from ibelick/motion-primitives (components/core/in-view.tsx, MIT).
 * Restrained GPU-accelerated entrance with automatic prefers-reduced-motion bypass.
 */
interface InViewProps {
  children: ReactNode
  className?: string
  delay?: number
  yOffset?: number
}

export function InView({ children, className, delay = 0, yOffset = 18 }: InViewProps) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
