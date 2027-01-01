'use client'

import { type ReactNode } from 'react'

/**
 * Content must never be hidden at opacity: 0 on initial paint or fast scroll.
 * Preserves the wrapper API without gating visibility behind IntersectionObserver.
 */
interface InViewProps {
  children: ReactNode
  className?: string
  delay?: number
  yOffset?: number
}

export function InView({ children, className }: InViewProps) {
  return <div className={className}>{children}</div>
}
