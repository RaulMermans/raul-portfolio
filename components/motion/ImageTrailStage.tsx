'use client'

import Image from 'next/image'
import { type PointerEvent, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

/**
 * Cursor Image Trail inspired by Olivier Larose & Fancy Components (MIT).
 * Reveals Raúl's real Fujifilm photographs as the pointer moves across the stage.
 */
interface TrailPhoto {
  src: string
  alt: string
}

interface TrailItem {
  id: number
  x: number
  y: number
  rotate: number
  photo: TrailPhoto
}

interface ImageTrailStageProps {
  photos: readonly TrailPhoto[]
  label: string
  hint: string
  className?: string
}

export function ImageTrailStage({ photos, label, hint, className }: ImageTrailStageProps) {
  const prefersReduced = useReducedMotion()
  const [trail, setTrail] = useState<TrailItem[]>([])
  const lastPos = useRef<{ x: number; y: number }>({ x: -999, y: -999 })
  const counter = useRef(0)

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const dist = Math.hypot(x - lastPos.current.x, y - lastPos.current.y)
    if (dist < 72) return

    lastPos.current = { x, y }
    const idx = counter.current++
    const photo = photos[idx % photos.length]
    const rotate = ((idx % 5) - 2) * 3.5

    setTrail((prev) => [...prev.slice(-6), { id: idx, x, y, rotate, photo }])
  }

  return (
    <div
      className={className}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTrail([])}
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      <div style={{ position: 'relative', zIndex: 2, pointerEvents: 'none', textAlign: 'center' }}>
        <p style={{ margin: 0, fontSize: 'clamp(1.25rem, 2.2vw, 1.75rem)', fontWeight: 500, letterSpacing: '-0.03em' }}>
          {label}
        </p>
        <p style={{ margin: '0.4rem 0 0', fontSize: '0.8125rem', opacity: 0.6 }}>
          {hint}
        </p>
      </div>

      <AnimatePresence>
        {trail.map((item) => (
          <motion.div
            key={item.id}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.78, rotate: item.rotate - 4 }}
            animate={{ opacity: 1, scale: 1, rotate: item.rotate }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              left: item.x - 88,
              top: item.y - 110,
              width: 176,
              height: 220,
              borderRadius: 10,
              overflow: 'hidden',
              pointerEvents: 'none',
              zIndex: 1,
              boxShadow: '0 16px 40px rgba(0,0,0,0.16)',
            }}
          >
            <Image
              src={item.photo.src}
              alt={item.photo.alt}
              fill
              sizes="176px"
              style={{ objectFit: 'cover' }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
