'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

interface PageTransitionProps {
  children: React.ReactNode
}

/**
 * Instant, non-blocking route scroll handler.
 * Avoids artificial transition overlays or scroll locks that caused blank screens
 * and broken hash navigation on route changes.
 */
export default function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname()
  const prevPathnameRef = useRef(pathname)

  useEffect(() => {
    if (pathname === prevPathnameRef.current) return
    prevPathnameRef.current = pathname

    const hash = window.location.hash.slice(1)
    if (hash) {
      const target = document.getElementById(hash)
      if (target) {
        target.scrollIntoView({ behavior: 'instant' })
        return
      }
    }

    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return <>{children}</>
}
