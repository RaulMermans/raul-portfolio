'use client'

import { type ReactNode, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

/**
 * Scroll-linked GPU transform plate for flagship visuals.
 * Subtle scale (1.05 -> 1.0) and vertical parallax tied directly to scroll progress.
 * Never hides content at opacity: 0 — remains 100% visible without JS or under reduced motion.
 */
interface ScrollRevealPlateProps {
  children: ReactNode
  className?: string
  scaleFrom?: number
  yRange?: [number, number]
}

export function ScrollRevealPlate({
  children,
  className,
  scaleFrom = 1.05,
  yRange = [18, -18],
}: ScrollRevealPlateProps) {
  const ref = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const scale = useTransform(scrollYProgress, [0, 0.45, 1], [scaleFrom, 1, 1])
  const y = useTransform(scrollYProgress, [0, 1], yRange)

  return (
    <div ref={ref} className={className} style={{ overflow: 'hidden' }}>
      <motion.div
        style={
          prefersReduced
            ? { width: '100%', height: '100%' }
            : { width: '100%', height: '100%', scale, y, willChange: 'transform' }
        }
      >
        {children}
      </motion.div>
    </div>
  )
}
