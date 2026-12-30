'use client'

import { type PointerEvent, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DOMAINS, getDomain } from '@/data/living-architecture'
import { type DomainId, type Structure, type Vec3, STRUCTURES, VIEW, framingFor, getStructure, project } from '@/lib/architecture/geometry'
import type { Hit, View } from '@/lib/architecture/view'
import type { Locale } from '@/lib/i18n'
import ArchitectureDrawing from './ArchitectureDrawing'
import type { ArchitectureScene } from './scene'
import styles from './Architecture.module.css'

const copy = {
  en: {
    pause: 'Pause motion', play: 'Resume motion',
    note: 'Illustrative model, not live metrics. Grey is raw, blue is in progress, green is checked or approved, copper was stopped.',
  },
  es: {
    pause: 'Pausar movimiento', play: 'Reanudar movimiento',
    note: 'Modelo ilustrativo, sin métricas en vivo. Gris: sin procesar. Azul: en curso. Verde: comprobado o aprobado. Cobre: detenido.',
  },
} as const

/** Where each callout sits, in per cent of the square stage. */
const CALLOUTS: Record<DomainId, { x: number; y: number; align: 'start' | 'end'; elbow?: number }> = {
  decision: { x: 101, y: 11, align: 'end' },
  automation: { x: 102, y: 40, align: 'end' },
  infrastructure: { x: 102, y: 80, align: 'end' },
  agents: { x: -4.5, y: 32, align: 'start' },
  data: { x: -4.5, y: 53, align: 'start' },
  reliability: { x: -4.5, y: 88, align: 'start', elbow: 15 },
}

type StageProps = {
  locale: Locale
  view: View
  onHover: (id: DomainId | null) => void
  onSelect: (hit: Hit) => void
  /** Where the visitor is, and the way back. */
  position?: ReactNode
  /** What the current choice means, when no panel next to the stage says it. */
  card?: ReactNode
}

type Locate = (point: Vec3, structure: Structure) => readonly [number, number]

const prefersStill = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)

/** Leader from the structure to its callout. Coordinates are per cent of the stage. */
function leader(id: DomainId, x: number, y: number) {
  const { x: end, y: height, align, elbow = 6 } = CALLOUTS[id]
  const bend = align === 'end' ? Math.max(x, end - elbow) : Math.min(x, end + elbow)
  return `${x.toFixed(2)},${y.toFixed(2)} ${bend.toFixed(2)},${height + 1.6} ${end},${height + 1.6}`
}

const DRAG_START = 6

export default function ArchitectureStage({ locale, view, onHover, onSelect, position, card }: StageProps) {
  const frame = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const leaders = useRef(new Map<DomainId, SVGPolylineElement>())
  const names = useRef<HTMLDivElement>(null)
  const plateWidths = useRef(new Map<HTMLElement, number>())
  const stageWidth = useRef(0)
  const scene = useRef<ArchitectureScene | null>(null)
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)
  const visible = useRef(true)
  const [renderer, setRenderer] = useState<'svg' | 'webgl'>('svg')
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(paused)
  const viewRef = useRef(view)
  const text = copy[locale]
  const webgl = renderer === 'webgl'

  const measureLabelWidths = useCallback(() => {
    stageWidth.current = stage.current?.clientWidth ?? 0
    plateWidths.current.clear()
    for (const label of names.current?.querySelectorAll<HTMLElement>('[data-part-label]') ?? []) {
      const plate = label.firstElementChild as HTMLElement | null
      if (plate) plateWidths.current.set(plate, plate.offsetWidth)
    }
  }, [])

  /** Labels follow the structure, whichever renderer draws it. Zero layout reads per frame. */
  const placeLabels = useCallback((locate: Locate) => {
    const size = stageWidth.current || stage.current?.clientWidth || 0
    if (!size) return
    const { framed } = viewRef.current
    if (!framed) {
      for (const [id, line] of leaders.current) {
        const structure = getStructure(id)
        const [x, y] = locate(structure.anchor, structure)
        line.setAttribute('points', leader(id, (x / size) * 100, (y / size) * 100))
      }
      return
    }
    const structure = getStructure(framed)
    for (const label of names.current?.querySelectorAll<HTMLElement>('[data-part-label]') ?? []) {
      const anchor = structure.partAnchors[label.dataset.partLabel as keyof Structure['partAnchors']]
      if (!anchor) continue
      const [x, y] = locate(anchor, structure)
      const plate = label.firstElementChild as HTMLElement
      const width = plateWidths.current.get(plate) ?? 0
      plate.style.translate = `${Math.min(0, size - x - width).toFixed(1)}px`
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    }
  }, [])

  const placeOnDrawing = useCallback(() => {
    const size = stage.current?.clientWidth ?? 0
    const { zoom, x, y } = framingFor(viewRef.current.framed)
    placeLabels((point) => {
      const [px, py] = project(point)
      return [((px - x) * zoom + VIEW.size / 2) * (size / VIEW.size), ((py - y) * zoom + VIEW.size / 2) * (size / VIEW.size)]
    })
  }, [placeLabels])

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
    const measure = () => {
      const [inner, outer] = [element.getBoundingClientRect(), target.getBoundingClientRect()]
      return { x: inner.left - outer.left, y: inner.top - outer.top, size: inner.width }
    }
    const start = async () => {
      if (scene.current || prefersStill()) return
      try {
        const { createArchitectureScene } = await import('./scene')
        if (cancelled || scene.current || prefersStill()) return
        scene.current = createArchitectureScene(target, {
          measure,
          onFirstFrame: () => { if (!cancelled) setRenderer('webgl') },
          onFrame: placeLabels,
        })
        scene.current.setView(viewRef.current)
        sync()
      } catch {
        // No WebGL, or only a software renderer: the drawing already says everything.
        stop()
      }
    }
    // The text and the drawing come first. The scene loads once the main thread is free.
    const schedule = () => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(() => void start(), { timeout: 3000 })
      else idle = globalThis.setTimeout(() => void start(), 800) as unknown as number
    }
    const onMotionChange = () => (motion.matches ? stop() : schedule())
    const onContextLost = (event: Event) => { event.preventDefault(); stop() }

    const intersection = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting
      if (entry.isIntersecting && !scene.current) schedule()
      sync()
    }, { rootMargin: '80px' })
    const resize = new ResizeObserver(() => {
      measureLabelWidths()
      if (scene.current) scene.current.resize()
      else placeOnDrawing()
    })

    intersection.observe(element)
    resize.observe(element)
    resize.observe(target)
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
  }, [placeLabels, placeOnDrawing, measureLabelWidths])

  useLayoutEffect(() => {
    viewRef.current = view
    measureLabelWidths()
    scene.current?.setView(view)
    if (!webgl) placeOnDrawing()
  }, [view, webgl, placeOnDrawing, measureLabelWidths])

  useEffect(() => {
    pausedRef.current = paused
    scene.current?.setRunning(visible.current && !document.hidden && !paused)
  }, [paused])

  const pickAt = (event: PointerEvent) => {
    const bounds = canvas.current!.getBoundingClientRect()
    return scene.current?.pick(event.clientX - bounds.left, event.clientY - bounds.top) ?? null
  }

  // The scene can turn, so with WebGL the pointer is resolved against the solids and not against the drawing.
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!scene.current || !webgl) return
    const held = drag.current
    if (held && held.id === event.pointerId) {
      const [dx, dy] = [event.clientX - held.x, event.clientY - held.y]
      if (!held.moved && Math.hypot(dx, dy) < DRAG_START) return
      if (!held.moved) { held.moved = true; event.currentTarget.setPointerCapture(event.pointerId); onHover(null) }
      scene.current.orbit(dx, event.pointerType === 'mouse' ? dy : 0)
      held.x = event.clientX
      held.y = event.clientY
      return
    }
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    scene.current.setPointer(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      ((event.clientY - bounds.top) / bounds.height) * 2 - 1,
    )
    if ((event.target as Element).closest('a, button')) return
    const hit = pickAt(event)
    event.currentTarget.dataset.over = hit ? 'solid' : 'space'
    onHover(hit?.domain ?? null)
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const held = drag.current
    drag.current = null
    if (!held || held.id !== event.pointerId || held.moved || !webgl) return
    const hit = pickAt(event)
    if (hit) onSelect(hit)
  }

  return (
    <div className={styles.stageLayer}>
      <div
        ref={frame}
        className={styles.stageFrame}
        data-architecture-stage
        data-renderer={renderer}
        data-focus={view.key}
        data-framed={view.framed ?? undefined}
        data-part={view.part ?? undefined}
        onPointerDown={(event) => {
          if (event.button !== 0 || (event.target as Element).closest('a, button, [data-stage-card]')) return
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
        }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { drag.current = null }}
        onPointerLeave={() => { scene.current?.setPointer(0, 0); onHover(null) }}
      >
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        <div ref={stage} className={styles.stage}>
          <ArchitectureDrawing view={view} onHover={(hit) => onHover(hit?.domain ?? null)} onSelect={onSelect} />

          {/* Labels repeat the panels for pointer users, so they stay out of the tab order. */}
          <div className={styles.callouts} aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {STRUCTURES.map(({ id, anchor }) => {
                const [x, y] = project(anchor).map((value) => (value / VIEW.size) * 100)
                return (
                  <polyline
                    key={id}
                    ref={(line) => { if (line) leaders.current.set(id, line) }}
                    data-state={view.domains[id]}
                    points={leader(id, x, y)}
                  />
                )
              })}
            </svg>
            {DOMAINS.map(({ id }) => {
              const { x, y, align } = CALLOUTS[id]
              const step = view.route.indexOf(id) + 1
              return (
                <a
                  key={id}
                  href={`#domain-${id}`}
                  tabIndex={-1}
                  className={styles.callout}
                  data-align={align}
                  data-state={view.domains[id]}
                  style={{ top: `${y}%`, [align === 'end' ? 'right' : 'left']: `${align === 'end' ? 100 - x : x}%` }}
                  onPointerEnter={() => onHover(id)}
                  onPointerLeave={() => onHover(null)}
                  onClick={(event) => { event.preventDefault(); onSelect({ domain: id, part: null }) }}
                >
                  {step > 0 && view.route.length > 1 && <span className={styles.step}>{step}</span>}
                  {getDomain(id).name[locale]}
                </a>
              )
            })}
          </div>
          {view.framed && (
            <div key={view.framed} ref={names} className={styles.partLabels} aria-hidden="true">
              {getDomain(view.framed).parts.map(({ id, name }) => (
                <a
                  key={id}
                  href={`#part-${view.framed}-${id}`}
                  tabIndex={-1}
                  data-part-label={id}
                  data-active={view.part === id}
                  onClick={(event) => { event.preventDefault(); onSelect({ domain: view.framed!, part: id }) }}
                ><span>{name[locale]}</span></a>
              ))}
            </div>
          )}
        </div>
        {position}
        {card}
        <div className={styles.stageNote}>
          <p>{text.note}</p>
          {/* Its place is kept, so that the note does not move when the scene arrives. */}
          <button type="button" className={styles.motionToggle} data-idle={!webgl} onClick={() => setPaused((value) => !value)}>
            {paused ? text.play : text.pause}
          </button>
        </div>
      </div>
    </div>
  )
}
