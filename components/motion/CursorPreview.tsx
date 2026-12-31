'use client'

import Image from 'next/image'
import { useEffect } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

/**
 * Adapted from ibelick/motion-primitives (Cursor) & danielpetho/fancy pointer-media patterns (MIT).
 * Spring-tracked floating preview card for archive rows on desktop pointers.
 */
interface CursorPreviewProps {
  src: string | null
  alt: string
}

export function CursorPreview({ src, alt }: CursorPreviewProps) {
  const prefersReduced = useReducedMotion()
  const mouseX = useMotionValue(-400)
  const mouseY = useMotionValue(-400)
  const x = useSpring(mouseX, { stiffness: 320, damping: 30, mass: 0.45 })
  const y = useSpring(mouseY, { stiffness: 320, damping: 30, mass: 0.45 })

  useEffect(() => {
    if (prefersReduced) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mouseX.set(e.clientX + 24)
      mouseY.set(e.clientY - 96)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [mouseX, mouseY, prefersReduced])

  if (prefersReduced) return null

  return (
    <AnimatePresence>
      {src && (
        <motion.div
          key={src}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            x,
            y,
            width: 300,
            padding: 8,
            borderRadius: 12,
            background: '#111214',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.22)',
            pointerEvents: 'none',
            zIndex: 350,
            overflow: 'hidden',
          }}
        >
          <Image
            src={src}
            alt={alt}
            width={600}
            height={380}
            sizes="300px"
            style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 6 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
