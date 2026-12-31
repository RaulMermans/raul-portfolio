'use client'

import Link from 'next/link'
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import styles from './HeroLabStudio.module.css'

/**
 * Concept 1: The Living Sculpture
 * Procedural isometric architectural sculpture that decomposes and reorganizes
 * into 4 structural formations on visitor interaction. Zero WebGL required; 60fps SVG + spring physics.
 */
type FormationId = 'monolith' | 'exploded' | 'strata' | 'agents'

interface Block {
  id: string
  x: number
  y: number
  w: number
  h: number
  depth: number
  shade: 'dark' | 'mid' | 'light' | 'accent'
}

const FORMATIONS: Record<FormationId, { label: string; caption: string; blocks: readonly Block[] }> = {
  monolith: {
    label: 'Monolith',
    caption: 'Unified architecture: infrastructure, data, agents, and reliability locked into one structure.',
    blocks: [
      { id: 'b1', x: 160, y: 230, w: 180, h: 42, depth: 26, shade: 'dark' },
      { id: 'b2', x: 180, y: 176, w: 140, h: 42, depth: 22, shade: 'mid' },
      { id: 'b3', x: 198, y: 124, w: 104, h: 40, depth: 20, shade: 'light' },
      { id: 'b4', x: 220, y: 74, w: 60, h: 38, depth: 18, shade: 'accent' },
      { id: 'b5', x: 112, y: 150, w: 32, h: 122, depth: 14, shade: 'dark' },
      { id: 'b6', x: 356, y: 150, w: 32, h: 122, depth: 14, shade: 'dark' },
    ],
  },
  exploded: {
    label: 'Exploded',
    caption: 'Decomposed view: every layer separates so failure boundaries and data contracts become inspectable.',
    blocks: [
      { id: 'b1', x: 140, y: 286, w: 220, h: 34, depth: 22, shade: 'dark' },
      { id: 'b2', x: 172, y: 210, w: 156, h: 34, depth: 18, shade: 'mid' },
      { id: 'b3', x: 196, y: 132, w: 108, h: 34, depth: 16, shade: 'light' },
      { id: 'b4', x: 218, y: 52, w: 64, h: 34, depth: 14, shade: 'accent' },
      { id: 'b5', x: 58, y: 116, w: 26, h: 168, depth: 12, shade: 'dark' },
      { id: 'b6', x: 416, y: 116, w: 26, h: 168, depth: 12, shade: 'dark' },
    ],
  },
  strata: {
    label: 'Data Strata',
    caption: 'Horizontal data flow: raw sources normalized, quarantined on error, and promoted into governed metrics.',
    blocks: [
      { id: 'b1', x: 64, y: 224, w: 372, h: 28, depth: 16, shade: 'dark' },
      { id: 'b2', x: 84, y: 180, w: 332, h: 28, depth: 16, shade: 'mid' },
      { id: 'b3', x: 104, y: 136, w: 292, h: 28, depth: 16, shade: 'light' },
      { id: 'b4', x: 140, y: 88, w: 220, h: 30, depth: 16, shade: 'accent' },
      { id: 'b5', x: 64, y: 268, w: 110, h: 20, depth: 10, shade: 'mid' },
      { id: 'b6', x: 326, y: 268, w: 110, h: 20, depth: 10, shade: 'mid' },
    ],
  },
  agents: {
    label: 'Agent Mesh',
    caption: 'Bounded coordinator surrounded by specialist tools with an explicit human approval perimeter.',
    blocks: [
      { id: 'b4', x: 202, y: 138, w: 96, h: 72, depth: 24, shade: 'accent' },
      { id: 'b1', x: 74, y: 86, w: 92, h: 48, depth: 14, shade: 'dark' },
      { id: 'b2', x: 334, y: 86, w: 92, h: 48, depth: 14, shade: 'mid' },
      { id: 'b3', x: 74, y: 214, w: 92, h: 48, depth: 14, shade: 'light' },
      { id: 'b5', x: 334, y: 214, w: 92, h: 48, depth: 14, shade: 'dark' },
      { id: 'b6', x: 190, y: 264, w: 120, h: 24, depth: 12, shade: 'mid' },
    ],
  },
}

const SHADES = {
  dark: { front: '#141517', top: '#2B2D32', side: '#0B0C0E' },
  mid: { front: '#3D4046', top: '#5D6169', side: '#26282C' },
  light: { front: '#B8BBC2', top: '#D7D9DF', side: '#8E929B' },
  accent: { front: '#111111', top: '#35373C', side: '#000000' },
} as const

export function HeroLivingSculpture() {
  const prefersReduced = useReducedMotion()
  const [formation, setFormation] = useState<FormationId>('monolith')
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const current = FORMATIONS[formation]

  return (
    <section
      className={styles.c1}
      aria-labelledby="c1-title"
      onPointerMove={(e) => {
        if (prefersReduced || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        setTilt({
          x: ((e.clientX - r.left) / r.width - 0.5) * 16,
          y: ((e.clientY - r.top) / r.height - 0.5) * 12,
        })
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className={styles.c1Top}>
        <div className={styles.c1TitleBlock}>
          <p className={styles.c1Role}>Applied AI Engineer · Madrid</p>
          <h1 id="c1-title" className={styles.c1Title}>Raúl Mermans</h1>
        </div>
        <div className={styles.c1Nav}>
          <Link href="/#work">Work</Link>
          <Link href="/photography">Photography</Link>
          <Link href="/cv">CV</Link>
          <Link href="/#contact">Contact</Link>
        </div>
      </div>

      <div className={styles.c1StageGrid}>
        <div className={styles.c1SculptureFrame}>
          <svg viewBox="0 0 500 350" className={styles.c1Svg} role="img" aria-label={`Architectural sculpture in ${current.label} formation`}>
            {/* Calibrated architectural floor grid */}
            <g stroke="rgba(17,17,17,0.08)" strokeWidth="1">
              <line x1="40" y1="316" x2="460" y2="316" />
              <line x1="250" y1="24" x2="250" y2="328" strokeDasharray="3 5" />
            </g>

            {current.blocks.map((b, i) => {
              const s = SHADES[b.shade]
              const px = b.x + (prefersReduced ? 0 : tilt.x * ((i % 3) * 0.25 + 0.35))
              const py = b.y + (prefersReduced ? 0 : tilt.y * ((i % 2) * 0.3 + 0.3))
              const d = b.depth
              const topPoly = `${px},${py} ${px + d},${py - d * 0.55} ${px + b.w + d},${py - d * 0.55} ${px + b.w},${py}`
              const sidePoly = `${px + b.w},${py} ${px + b.w + d},${py - d * 0.55} ${px + b.w + d},${py + b.h - d * 0.55} ${px + b.w},${py + b.h}`
              return (
                <motion.g
                  key={b.id}
                  initial={false}
                  animate={{ x: px - b.x, y: py - b.y }}
                  transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 210, damping: 24, mass: 0.7 }}
                >
                  <motion.polygon
                    points={topPoly}
                    initial={false}
                    animate={{ points: topPoly }}
                    transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 26 }}
                    fill={s.top}
                  />
                  <motion.polygon
                    points={sidePoly}
                    initial={false}
                    animate={{ points: sidePoly }}
                    transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 26 }}
                    fill={s.side}
                  />
                  <motion.rect
                    x={px}
                    y={py}
                    width={b.w}
                    height={b.h}
                    initial={false}
                    animate={{ x: px, y: py, width: b.w, height: b.h }}
                    transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 26 }}
                    fill={s.front}
                  />
                </motion.g>
              )
            })}
          </svg>
        </div>

        <div className={styles.c1Controls}>
          <p className={styles.c1Lead}>
            I design and build applied AI systems, data infrastructure, and internal software—shaped with architectural clarity.
          </p>

          <div className={styles.c1Formations} role="tablist" aria-label="Sculpture formation">
            {(Object.keys(FORMATIONS) as FormationId[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={formation === key}
                className={styles.c1Tab}
                onClick={() => setFormation(key)}
              >
                {FORMATIONS[key].label}
              </button>
            ))}
          </div>

          <p className={styles.c1Caption}>{current.caption}</p>

          <div className={styles.c1Actions}>
            <Link href="/case-studies/reeprov" className={styles.c1Primary}>Selected work →</Link>
            <Link href="/cv" className={styles.c1Ghost}>View CV</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
