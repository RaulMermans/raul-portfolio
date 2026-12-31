'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import styles from './HeroLabStudio.module.css'

/**
 * Concept 4: The Digital Workshop
 * Tactile spatial workbench representing Raúl's engineering & photography ecosystem.
 * Artifacts can be dragged on desktop or tapped to inspect; mobile renders a clean touch deck.
 */
const ARTIFACTS = [
  {
    id: 'reeprov',
    title: 'Reeprov',
    kind: 'Agent Replay · 0.2.0-beta.1',
    img: '/images/systems/reeprov-execution.webp',
    href: '/case-studies/reeprov',
    note: 'Captures an agent run, rewinds the failure, and verifies the patched branch.',
    initX: 0,
    initY: 0,
  },
  {
    id: 'madrid',
    title: 'Madrid · Fujifilm',
    kind: 'Architecture Photography',
    img: '/images/photography/architecture/Arquitecture1.webp',
    href: '/photography',
    note: 'Original architectural series shot in Madrid—composition and quiet light.',
    initX: 28,
    initY: 22,
  },
  {
    id: 'cortex',
    title: 'Cortex Aion',
    kind: 'Governed BI · 0.9.0-rc.1',
    img: '/images/systems/cortex-aion-command-center.webp',
    href: '/case-studies/cortex-aion',
    note: 'Quarantines malformed source rows before metrics reach executive decisions.',
    initX: -12,
    initY: 16,
  },
  {
    id: 'halo',
    title: 'HALO Control',
    kind: 'Local Inference · EVO X3',
    img: '/images/case-studies/halo-control/cover-editorial.webp',
    href: '/case-studies/halo-control',
    note: 'Deterministic model routing and evidence-labeled telemetry on a local workstation.',
    initX: 16,
    initY: -8,
  },
] as const

export function HeroDigitalWorkshop() {
  const prefersReduced = useReducedMotion()
  const benchRef = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<(typeof ARTIFACTS)[number]>(ARTIFACTS[0])
  const [blueprint, setBlueprint] = useState(false)

  return (
    <section className={styles.c4} data-blueprint={blueprint ? 'true' : undefined} aria-labelledby="c4-title">
      <div className={styles.c4Header}>
        <div>
          <h1 id="c4-title" className={styles.c4Title}>Raúl Mermans</h1>
          <p className={styles.c4Sub}>Applied AI Engineer & Creative Technologist · Drag or select an artifact on the workbench.</p>
        </div>
        <div className={styles.c4Tools}>
          <button type="button" className={styles.c4Btn} onClick={() => setBlueprint((b) => !b)}>
            {blueprint ? 'Studio Mat' : 'Drafting Cobalt'}
          </button>
          <Link href="/#work" className={styles.c4Btn}>All Work</Link>
          <Link href="/cv" className={styles.c4BtnPrimary}>CV</Link>
        </div>
      </div>

      <div ref={benchRef} className={styles.c4Bench}>
        {ARTIFACTS.map((item) => {
          const isSelected = selected.id === item.id
          return (
            <motion.div
              key={item.id}
              drag={!prefersReduced}
              dragConstraints={benchRef}
              dragElastic={0.12}
              whileDrag={{ scale: 1.03, zIndex: 20 }}
              onClick={() => setSelected(item)}
              className={styles.c4Artifact}
              data-selected={isSelected ? 'true' : undefined}
              style={{ zIndex: isSelected ? 10 : 1 }}
            >
              <div className={styles.c4Thumb}>
                <Image src={item.img} alt={item.title} width={480} height={320} sizes="(max-width: 900px) 84vw, 24vw" draggable={false} />
              </div>
              <div className={styles.c4CardMeta}>
                <strong>{item.title}</strong>
                <span>{item.kind}</span>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className={styles.c4Inspector}>
        <div>
          <strong>{selected.title}</strong>
          <p>{selected.note}</p>
        </div>
        <Link href={selected.href} className={styles.c4InspectLink}>
          Open {selected.title} →
        </Link>
      </div>
    </section>
  )
}
