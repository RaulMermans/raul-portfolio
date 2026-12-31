'use client'

import { type MouseEvent, type ReactNode, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

/**
 * Adapted from ibelick/motion-primitives (components/core/magnetic.tsx, MIT).
 * Subtle spring-physics pointer pull for desktop links and controls.
 */
interface MagneticProps {
  children: ReactNode
  intensity?: number
  className?: string
}

export function Magnetic({ children, intensity = 0.22, className }: MagneticProps) {
  const prefersReduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 260, damping: 24, mass: 0.5 })
  const springY = useSpring(y, { stiffness: 260, damping: 24, mass: 0.5 })

  if (prefersReduced) {
    return <div className={className} style={{ display: 'inline-block' }}>{children}</div>
  }

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    x.set(dx * intensity)
    y.set(dy * intensity)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ display: 'inline-block', x: springX, y: springY }}
    >
      {children}
    </motion.div>
  )
}
