'use client'

import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { DOMAINS, getDomain } from '@/data/living-architecture'
import { type DomainId, STRUCTURES, VIEW, project } from '@/lib/architecture/geometry'
import type { Locale } from '@/lib/i18n'
import ArchitectureDrawing, { liftStyle } from './ArchitectureDrawing'
import type { ArchitectureScene } from './scene'
import styles from './Architecture.module.css'

const copy = {
  en: { pause: 'Pause motion', play: 'Resume motion', note: 'Illustrative model, not live metrics. Raw information enters from the left. Green has been checked or approved.' },
  es: { pause: 'Pausar movimiento', play: 'Reanudar movimiento', note: 'Modelo ilustrativo, sin métricas en vivo. La información entra por la izquierda. En verde, lo comprobado o aprobado.' },
} as const

/** Where each callout sits, in per cent of the square stage. */
const CALLOUTS: Record<DomainId, { x: number; y: number; align: 'start' | 'end'; elbow?: number }> = {
  decision: { x: 101, y: 13, align: 'end' },
  automation: { x: 102, y: 40, align: 'end' },
  infrastructure: { x: 102, y: 80, align: 'end' },
  agents: { x: -4.5, y: 34, align: 'start' },
  data: { x: -4.5, y: 57, align: 'start' },
  reliability: { x: -4.5, y: 88, align: 'start', elbow: 15 },
}

type StageProps = {
  locale: Locale
  focus: DomainId | null
  framed: DomainId | null
  onHover: (id: DomainId | null) => void
  onSelect: (id: DomainId) => void
}

const prefersStill = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)

export default function ArchitectureStage({ locale, focus, framed, onHover, onSelect }: StageProps) {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ArchitectureScene | null>(null)
  const visible = useRef(true)
  const [renderer, setRenderer] = useState<'svg' | 'webgl'>('svg')
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(paused)
  const focusRef = useRef(focus)
  const framedRef = useRef(framed)
  const text = copy[locale]
  const webgl = renderer === 'webgl'

  useEffect(() => {
    const element = stage.current
    const target = canvas.current
    if (!element || !target) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let cancelled = false
    let idle = 0

    const sync = () => scene.current?.setRunning(visible.current && !document.hidden && !pausedRef.current)
    const stop = () => {
      scene.current?.dispose()
      scene.current = null
      setRenderer('svg')
    }
    const start = async () => {
      if (scene.current || prefersStill()) return
      try {
        const { createArchitectureScene } = await import('./scene')
        if (cancelled || scene.current || prefersStill()) return
        scene.current = createArchitectureScene(target, () => { if (!cancelled) setRenderer('webgl') })
        scene.current.setFocus(focusRef.current, framedRef.current)
        sync()
      } catch {
        // No WebGL, or only a software renderer: the drawing already says everything.
        stop()
      }
    }
    // The text and the drawing come first. The scene loads once the main thread is free.
    const schedule = () => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(() => void start(), { timeout: 2500 })
      else idle = globalThis.setTimeout(() => void start(), 600) as unknown as number
    }
    const onMotionChange = () => (motion.matches ? stop() : schedule())
    const onContextLost = (event: Event) => { event.preventDefault(); stop() }

    const intersection = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting
      if (entry.isIntersecting && !scene.current) schedule()
      sync()
    }, { rootMargin: '80px' })
    const resize = new ResizeObserver(() => scene.current?.resize())

    intersection.observe(element)
    resize.observe(element)
    motion.addEventListener('change', onMotionChange)
    document.addEventListener('visibilitychange', sync)
    target.addEventListener('webglcontextlost', onContextLost)
    target.addEventListener('webglcontextrestored', schedule)
    return () => {
      cancelled = true
      if ('cancelIdleCallback' in window) window.cancelIdleCallback(idle)
      else globalThis.clearTimeout(idle)
      intersection.disconnect()
      resize.disconnect()
      motion.removeEventListener('change', onMotionChange)
      document.removeEventListener('visibilitychange', sync)
      target.removeEventListener('webglcontextlost', onContextLost)
      target.removeEventListener('webglcontextrestored', schedule)
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  useEffect(() => {
    focusRef.current = focus
    framedRef.current = framed
    scene.current?.setFocus(focus, framed)
  }, [focus, framed])

  useEffect(() => {
    pausedRef.current = paused
    scene.current?.setRunning(visible.current && !document.hidden && !paused)
  }, [paused])

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    scene.current?.setPointer(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      ((event.clientY - bounds.top) / bounds.height) * 2 - 1,
    )
  }

  return (
    <div className={styles.stageFrame}>
      <div
        ref={stage}
        className={styles.stage}
        data-architecture-stage
        data-renderer={renderer}
        data-focus={focus ?? 'overview'}
        data-framed={framed && framed !== 'reliability' ? framed : undefined}
        onPointerMove={onPointerMove}
        onPointerLeave={() => { scene.current?.setPointer(0, 0); onHover(null) }}
      >
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        <ArchitectureDrawing focus={focus} framed={framed} opened={webgl} onHover={onHover} onSelect={onSelect} />

        {/* Callouts repeat the ledger for pointer users, so they stay out of the tab order. */}
        <div className={styles.callouts} aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {STRUCTURES.map((structure) => {
              const [x, y] = project(structure.anchor).map((value) => (value / VIEW.size) * 100)
              const callout = CALLOUTS[structure.id]
              const elbow = callout.align === 'end' ? Math.max(x, callout.x - (callout.elbow ?? 6)) : Math.min(x, callout.x + (callout.elbow ?? 6))
              return (
                <g key={structure.id} data-active={structure.id === focus} style={liftStyle(structure, focus, webgl)}>
                  <polyline points={`${x},${y} ${elbow},${callout.y + 1.6} ${callout.x},${callout.y + 1.6}`} />
                </g>
              )
            })}
          </svg>
          {DOMAINS.map(({ id }) => {
            const structure = STRUCTURES.find((item) => item.id === id)!
            const { x, y, align } = CALLOUTS[id]
            return (
              <div key={id} className={styles.calloutLayer} style={liftStyle(structure, focus, webgl)}>
                <a
                  href={`#domain-${id}`}
                  tabIndex={-1}
                  className={styles.callout}
                  data-align={align}
                  data-active={id === focus}
                  style={{ top: `${y}%`, [align === 'end' ? 'right' : 'left']: `${align === 'end' ? 100 - x : x}%` }}
                  onPointerEnter={() => onHover(id)}
                  onPointerLeave={() => onHover(null)}
                  onClick={(event) => { event.preventDefault(); onSelect(id) }}
                >
                  {getDomain(id).name[locale]}
                </a>
              </div>
            )
          })}
        </div>
      </div>
      <div className={styles.stageNote}>
        <p>{text.note}</p>
        {webgl && (
          <button type="button" className={styles.motionToggle} onClick={() => setPaused((value) => !value)}>
            {paused ? text.play : text.pause}
          </button>
        )}
      </div>
    </div>
  )
}
