'use client'

import Link from 'next/link'
import { useState } from 'react'
import { HeroDigitalWorkshop } from './HeroDigitalWorkshop'
import { HeroHumanMachine } from './HeroHumanMachine'
import { HeroIntelligenceCanvas } from './HeroIntelligenceCanvas'
import { HeroLivingSculpture } from './HeroLivingSculpture'
import styles from './HeroLabStudio.module.css'

type ConceptId = 'sculpture' | 'human' | 'canvas' | 'workshop'

const CONCEPTS: readonly { id: ConceptId; label: string; tech: string }[] = [
  { id: 'sculpture', label: '01 · Living Sculpture', tech: 'Procedural Isometric SVG + Spring Physics' },
  { id: 'human', label: '02 · Human Machine', tech: 'Live HTML5 Canvas Halftone / Scanline Matrix' },
  { id: 'canvas', label: '03 · Intelligence Canvas', tech: 'Swiss Asymmetric Type + Framer layoutId' },
  { id: 'workshop', label: '04 · Digital Workshop', tech: 'Draggable Spatial Workbench + Blueprint Toggle' },
]

export default function HeroLabStudio() {
  const [active, setActive] = useState<ConceptId>('sculpture')
  const current = CONCEPTS.find((c) => c.id === active)!

  return (
    <div className={styles.shell}>
      <aside className={styles.labBar} aria-label="Signature Hero Prototype Selector">
        <div className={styles.labLeft}>
          <Link href="/" className={styles.labBack}>← Home</Link>
          <span className={styles.labTech}>{current.tech}</span>
        </div>

        <div className={styles.labTabs} role="tablist" aria-label="Hero concepts">
          {CONCEPTS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active === c.id}
              className={styles.labTab}
              onClick={() => setActive(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </aside>

      <main className={styles.stage}>
        {active === 'sculpture' && <HeroLivingSculpture />}
        {active === 'human' && <HeroHumanMachine />}
        {active === 'canvas' && <HeroIntelligenceCanvas />}
        {active === 'workshop' && <HeroDigitalWorkshop />}
      </main>
    </div>
  )
}
