'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useState } from 'react'
import styles from './HeroLabStudio.module.css'

const HeroWebGLStage = dynamic(() => import('@/components/home/HeroWebGLStage'), { ssr: false })

type DirectionId = 'minimal' | 'computational' | 'editorial'

const DIRECTIONS: readonly { id: DirectionId; label: string; tech: string; note: string }[] = [
  {
    id: 'minimal',
    label: 'A · Sculptural Minimalism',
    tech: 'Selected · Studio-lit liquid-chrome TorusKnot, zero particles',
    note: 'Preserves the signature sculpture, strips generic particles & orbital lines, deepens obsidian lighting.',
  },
  {
    id: 'computational',
    label: 'B · Computational Sculpture',
    tech: 'Three.js · Phase-locked machined feedback rings',
    note: 'Deterministic interlocking manifolds expressing bounded autonomous loops & governance gates.',
  },
  {
    id: 'editorial',
    label: 'C · Editorial Interaction',
    tech: 'Zero-WebGL · Pure typography & pointer light aperture',
    note: 'Instant first paint, zero GPU cost, Swiss typographic hierarchy with restrained pointer response.',
  },
]

function DirectionEditorial() {
  const [pos, setPos] = useState({ x: 50, y: 45 })
  return (
    <section
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        setPos({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        })
      }}
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: '6rem 2rem',
        background: `radial-gradient(560px circle at ${pos.x}% ${pos.y}%, rgba(14,15,18,0.065), transparent 70%), #f5f5f3`,
        color: '#0e0f12',
        textAlign: 'center',
        fontFamily: 'var(--font-ui)',
      }}
    >
      <div style={{ display: 'grid', gap: '1.25rem', justifyItems: 'center', maxWidth: '58rem' }}>
        <span style={{ fontFamily: 'var(--font-code)', fontSize: '0.78rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#585b63' }}>
          Applied AI · Product · Visual Direction
        </span>
        <h1 style={{ margin: 0, fontSize: 'clamp(3.2rem, 9.5vw, 8.2rem)', fontWeight: 500, letterSpacing: '-0.055em', lineHeight: 0.9 }}>
          Raúl Mermans
        </h1>
        <p style={{ margin: 0, maxWidth: '34rem', fontSize: 'clamp(1.05rem, 1.5vw, 1.25rem)', color: '#44464c', lineHeight: 1.5 }}>
          AI systems built around real business operations — combining software engineering, evaluation, and visual craft.
        </p>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
          <Link href="/#work" className="ui-button ui-button--primary">Selected Work</Link>
          <Link href="/cv" className="ui-button">CV</Link>
        </div>
      </div>
    </section>
  )
}

export default function HeroLabStudio() {
  const [active, setActive] = useState<DirectionId>('minimal')
  const current = DIRECTIONS.find((d) => d.id === active)!

  return (
    <div className={styles.shell}>
      <aside className={styles.labBar} aria-label="Sprint 09 Hero Direction Selector">
        <div className={styles.labLeft}>
          <Link href="/" className={styles.labBack}>← Home</Link>
          <span className={styles.labTech}>{current.tech}</span>
        </div>

        <div className={styles.labTabs} role="tablist" aria-label="Sprint 09 Hero Directions">
          {DIRECTIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={active === d.id}
              className={styles.labTab}
              onClick={() => setActive(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </aside>

      <main className={styles.stage}>
        {active === 'editorial' ? (
          <DirectionEditorial />
        ) : (
          <section
            style={{
              position: 'relative',
              minHeight: '100svh',
              display: 'grid',
              placeItems: 'center',
              background: '#07080b',
              color: '#ffffff',
              overflow: 'hidden',
              textAlign: 'center',
              padding: '6rem 2rem',
            }}
          >
            <HeroWebGLStage key={active} mode={active} />
            <div style={{ position: 'relative', zIndex: 2, display: 'grid', justifyItems: 'center', gap: '1.15rem' }}>
              <h1
                style={{
                  margin: 0,
                  color: '#ffffff',
                  fontFamily: 'var(--font-ui)',
                  fontSize: 'clamp(3.2rem, 10vw, 9rem)',
                  fontWeight: 500,
                  letterSpacing: '-0.055em',
                  lineHeight: 0.9,
                  textShadow: '0 12px 48px rgba(0,0,0,0.55)',
                }}
              >
                Raúl Mermans
              </h1>
              <span aria-hidden="true" style={{ width: 40, height: 1, background: 'rgba(255,255,255,0.34)' }} />
              <p style={{ margin: 0, fontFamily: 'var(--font-code)', fontSize: '0.78rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(248,248,246,0.82)' }}>
                Applied AI · Product · Visual Direction
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
