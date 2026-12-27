import { type CSSProperties, Fragment } from 'react'
import {
  type Box,
  type DomainId,
  type Structure,
  type Vec3,
  CONDUITS,
  STRUCTURES,
  VIEW,
  depthOf,
  framingFor,
  liftFor,
  project,
  relatedDomains,
} from '@/lib/architecture/geometry'
import styles from './Architecture.module.css'

type DrawingProps = {
  focus: DomainId | null
  /** The domain that the view moves in on. Hovering highlights without moving the view. */
  framed?: DomainId | null
  /** Levels open only when the WebGL scene is visible, because conduits cannot stretch here. */
  opened: boolean
  className?: string
  onHover?: (id: DomainId | null) => void
  onSelect?: (id: DomainId) => void
}

const points = (list: readonly Vec3[]) => list.map((point) => project(point).join(',')).join(' ')

/** The three faces that the fixed camera can see. */
function faces({ at: [x, y, z], size: [w, h, d] }: { at: Vec3; size: Vec3 }) {
  const [x0, x1, y0, y1, z0, z1] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2]
  return {
    left: points([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]),
    right: points([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]]),
    top: points([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]),
  }
}

function Solid({ box, className }: { box: { at: Vec3; size: Vec3 }; className: string }) {
  const { left, right, top } = faces(box)
  return (
    <g className={className}>
      <polygon data-face="left" points={left} />
      <polygon data-face="right" points={right} />
      <polygon data-face="top" points={top} />
    </g>
  )
}

const byDepth = (a: Box, b: Box) => depthOf(a.at) - depthOf(b.at)
const isBack = ([x, , z]: Vec3) => x + z < 0

/** Level offset in SVG units. The projection shortens vertical movement by cos(pitch). */
export const liftStyle = (structure: Structure, focus: DomainId | null, opened: boolean): CSSProperties | undefined => {
  const lift = opened ? liftFor(structure, focus) * Math.cos(VIEW.pitch) : 0
  return lift ? { transform: `translateY(${(-lift / VIEW.size) * 100}%)` } : undefined
}

export default function ArchitectureDrawing({ focus, framed = null, opened, className = styles.drawing, onHover, onSelect }: DrawingProps) {
  const framing = framingFor(framed, opened)
  const shift = (value: number) => `${VIEW.size / 2 - framing.zoom * value}px`
  const related = focus ? relatedDomains(focus) : []
  const stateOf = (id: DomainId) => (!focus ? 'idle' : id === focus ? 'focus' : related.includes(id) ? 'related' : 'dim')
  const frame = STRUCTURES.find((structure) => structure.id === 'reliability')!
  const levels = STRUCTURES.filter((structure) => structure.plate)

  const frameHalf = (back: boolean) => (
    <g className={styles.structure} data-tone={frame.tone} data-state={stateOf('reliability')}>
      {frame.lines.filter(([a, b]) => isBack([(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]) === back).map((line, index) => (
        <polyline key={index} className={styles.line} points={points(line)} />
      ))}
      {frame.boxes.filter((item) => isBack(item.at) === back).map((item) => (
        <Solid key={item.at.join()} box={item} className={styles[item.role]} />
      ))}
    </g>
  )

  return (
    <svg
      className={className}
      viewBox={`0 0 ${VIEW.size} ${VIEW.size}`}
      aria-hidden="true"
      focusable="false"
      onPointerLeave={() => onHover?.(null)}
    >
      <g className={styles.view} style={framing.zoom === 1 ? undefined : { transform: `translate(${shift(framing.x)}, ${shift(framing.y)}) scale(${framing.zoom})` }}>
      {frameHalf(true)}
      {levels.map((structure) => (
        <Fragment key={structure.id}>
          <g
            className={styles.structure}
            data-domain={structure.id}
            data-tone={structure.tone}
            data-state={stateOf(structure.id)}
            style={liftStyle(structure, focus, opened)}
            onPointerEnter={() => onHover?.(structure.id)}
            onClick={() => onSelect?.(structure.id)}
          >
            {structure.plate && <Solid box={structure.plate} className={styles.plate} />}
            {structure.lines.map((line, index) => <polyline key={index} className={styles.line} points={points(line)} />)}
            {[...structure.boxes].sort(byDepth).map((item) => (
              <Solid key={item.at.join()} box={item} className={styles[item.role]} />
            ))}
          </g>
          {CONDUITS.filter((relation) => relation.from === structure.id).map((relation) => (
            <polyline
              key={relation.id}
              className={styles.conduit}
              data-tone={relation.tone}
              data-state={!focus ? 'idle' : relation.from === focus || relation.to === focus ? 'focus' : 'dim'}
              points={points(relation.path.map((point) => point.at))}
            />
          ))}
        </Fragment>
      ))}
      {frameHalf(false)}
      </g>
    </svg>
  )
}
