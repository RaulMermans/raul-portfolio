'use client'

import Link from 'next/link'
import { useState } from 'react'
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import styles from './HeroLabStudio.module.css'

/**
 * Concept 3: The Intelligence Canvas
 * Expressive Swiss asymmetric typographic composition that physically reorganizes
 * its layout geometry (via Framer Motion layoutId) when switching disciplinary lenses.
 */
type LensId = 'all' | 'ai' | 'data' | 'visual'

const LENS_DATA: Record<LensId, { label: string; headline: [string, string]; note: string; tiles: readonly { id: string; title: string; meta: string; href: string }[] }> = {
  all: {
    label: 'All disciplines',
    headline: ['RAÚL', 'MERMANS'],
    note: 'Applied AI engineering, data systems, product software, and architectural photography in one practice.',
    tiles: [
      { id: 'reeprov', title: 'Reeprov', meta: 'AI Reliability · 0.2.0-beta.1', href: '/case-studies/reeprov' },
      { id: 'cortex', title: 'Cortex Aion', meta: 'Governed BI · 0.9.0-rc.1', href: '/case-studies/cortex-aion' },
      { id: 'aao', title: 'Applied AI Ops', meta: 'Approval Gates · 1.0.0-rc.1', href: '/case-studies/applied-ai-operations' },
      { id: 'photo', title: 'Photography', meta: 'Fujifilm · Madrid & Morocco', href: '/photography' },
    ],
  },
  ai: {
    label: 'AI & Agents',
    headline: ['BOUNDED', 'AGENTS'],
    note: 'Agents that propose, deterministic code that validates, and replay harnesses that prove every fix.',
    tiles: [
      { id: 'reeprov', title: 'Reeprov', meta: 'Execution Replay & Branching', href: '/case-studies/reeprov' },
      { id: 'aao', title: 'Applied AI Ops', meta: 'Idempotent Writes & Policy', href: '/case-studies/applied-ai-operations' },
      { id: 'cortex', title: 'IRIS & HALO', meta: 'Orchestration & Local Models', href: '/case-studies/halo-control' },
      { id: 'photo', title: 'Open VS Code', meta: 'Local Coding Agent Eval', href: '/case-studies/local-ai-coding-agent' },
    ],
  },
  data: {
    label: 'Data & BI',
    headline: ['DECISION', 'SYSTEMS'],
    note: 'Turning fragmented operational feeds into quarantined, auditable business metrics.',
    tiles: [
      { id: 'cortex', title: 'Cortex Aion', meta: 'Lakehouse Quarantine & BI', href: '/case-studies/cortex-aion' },
      { id: 'reeprov', title: 'DemandOS', meta: 'Forecasting & Inventory Risk', href: '/case-studies/demandos' },
      { id: 'aao', title: 'OpsTwin', meta: 'Operational Simulation', href: '/case-studies/opstwin' },
      { id: 'photo', title: 'SearchSignal', meta: 'Catalog Readiness & Retrieval', href: '/case-studies/searchsignal' },
    ],
  },
  visual: {
    label: 'Visual Craft',
    headline: ['VISUAL', 'SYSTEMS'],
    note: 'Photography, editorial typography, and brand systems where clarity carries authority.',
    tiles: [
      { id: 'photo', title: 'Photography', meta: 'Architecture, Coast & Golden', href: '/photography' },
      { id: 'reeprov', title: 'Remoria', meta: 'Brand Identity & Direction', href: '/case-studies/remoria' },
      { id: 'cortex', title: 'AI Sports', meta: 'Creative Operations Campaign', href: '/case-studies/ai-sports' },
      { id: 'aao', title: 'Visual Archive', meta: 'Series & Explorations', href: '/visuals' },
    ],
  },
}

export function HeroIntelligenceCanvas() {
  const prefersReduced = useReducedMotion()
  const [lens, setLens] = useState<LensId>('all')
  const current = LENS_DATA[lens]

  return (
    <section className={styles.c3} aria-labelledby="c3-title">
      <div className={styles.c3Bar}>
        <span>Raúl Mermans · Applied AI Engineer</span>
        <div className={styles.c3LensRow} role="tablist" aria-label="Reorganize canvas by discipline">
          {(Object.keys(LENS_DATA) as LensId[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={lens === key}
              className={styles.c3LensBtn}
              onClick={() => setLens(key)}
            >
              {LENS_DATA[key].label}
            </button>
          ))}
        </div>
        <Link href="/cv" className={styles.c3Cv}>CV ↗</Link>
      </div>

      <div className={styles.c3Hero}>
        <h1 id="c3-title" className={styles.c3Display}>
          <span>{current.headline[0]}</span>
          <span className={styles.c3Indent}>{current.headline[1]}</span>
        </h1>
        <p className={styles.c3Note}>{current.note}</p>
      </div>

      <LayoutGroup>
        <div className={styles.c3Tiles}>
          {current.tiles.map((tile, idx) => (
            <motion.div
              key={tile.id}
              layout={!prefersReduced}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className={idx === 0 ? `${styles.c3Tile} ${styles.c3TileLead}` : styles.c3Tile}
            >
              <Link href={tile.href} className={styles.c3TileLink}>
                <span className={styles.c3TileMeta}>{tile.meta}</span>
                <strong>{tile.title} →</strong>
              </Link>
            </motion.div>
          ))}
        </div>
      </LayoutGroup>
    </section>
  )
}
