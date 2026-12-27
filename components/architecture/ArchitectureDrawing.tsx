import {
  type Flow,
  type Solid,
  type Structure,
  type Vec3,
  CONDUITS,
  INNER_FLOWS,
  STRUCTURES,
  VIEW,
  depthOf,
  footprint,
  framingFor,
  project,
  viewBasis,
} from '@/lib/architecture/geometry'
import type { Hit, View } from '@/lib/architecture/view'
import styles from './Architecture.module.css'

/**
 * The architecture as a server-rendered drawing. It is the first image of the
 * page, and the whole experience wherever WebGL or motion is unavailable: the
 * same choices highlight, move in and show the direction of each flow.
 */
type DrawingProps = {
  view: View
  className?: string
  onHover?: (hit: Hit | null) => void
  onSelect?: (hit: Hit) => void
}

const { toward } = viewBasis()
const points = (list: readonly Vec3[]) => list.map((point) => project(point).join(',')).join(' ')
const byDepth = (a: Solid, b: Solid) => depthOf(a.at) - depthOf(b.at)
const isBack = ([x, , z]: Vec3) => x + z < 0

/** The faces that the fixed angle can see. A round wall is one outline, which keeps the document small. */
function Prism({ solid, className }: { solid: Solid; className: string }) {
  const { at: [x, y, z], size, sides } = solid
  const ring = footprint(solid)
  const [low, high] = [y - size[1] / 2, y + size[1] / 2]
  const wall = ring.flatMap(([ax, az], index) => {
    const [bx, bz] = ring[(index + 1) % sides]
    const [nx, nz] = [(ax + bx) / 2 / size[0], (az + bz) / 2 / size[2]]
    if (nx * toward[0] + nz * toward[2] <= 0.001) return []
    return [{ side: nz >= nx ? 'left' : 'right', a: [x + ax, z + az] as const, b: [x + bx, z + bz] as const }]
  })
  const round = sides > 8
  // The visible part of a round wall may wrap past the start of the outline.
  const start = wall.findIndex((face, index) => wall[(index + wall.length - 1) % wall.length].b[0] !== face.a[0])
  const arc = [...wall.slice(Math.max(start, 0)), ...wall.slice(0, Math.max(start, 0))]
  const outline = [arc[0].a, ...arc.map((face) => face.b)]
  return (
    <g className={className}>
      {round
        ? <polygon data-face="left" points={points([...outline.map(([px, pz]): Vec3 => [px, low, pz]), ...outline.reverse().map(([px, pz]): Vec3 => [px, high, pz])])} />
        : wall.map(({ side, a, b }, index) => (
          <polygon key={index} data-face={side} points={points([[a[0], low, a[1]], [b[0], low, b[1]], [b[0], high, b[1]], [a[0], high, a[1]]])} />
        ))}
      <polygon data-face="top" points={points(ring.map(([px, pz]): Vec3 => [x + px, high, z + pz]))} />
    </g>
  )
}

/** A line with one arrowhead: the direction of a flow must not depend on motion. */
function Conduit({ flow, state, inner = false }: { flow: Flow; state: 'on' | 'off'; inner?: boolean }) {
  const path = flow.path.map(({ at }) => project(at))
  const [from, to] = path.slice(-2)
  const angle = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI
  const at = [from[0] + (to[0] - from[0]) * 0.72, from[1] + (to[1] - from[1]) * 0.72]
  return (
    <g className={inner ? styles.innerFlow : styles.conduit} data-tone={flow.turn?.tone ?? flow.tone} data-state={state}>
      <polyline points={path.map((point) => point.join(',')).join(' ')} />
      <path d={inner ? 'M-.13-.09 .05 0-.13 .09Z' : 'M-.22-.15 .08 0-.22 .15Z'} transform={`translate(${at[0].toFixed(2)} ${at[1].toFixed(2)}) rotate(${angle.toFixed(0)})`} />
    </g>
  )
}

export default function ArchitectureDrawing({ view, className = styles.drawing, onHover, onSelect }: DrawingProps) {
  const { zoom, x, y } = framingFor(view.framed)
  const shift = (value: number) => `${VIEW.size / 2 - zoom * value}px`
  const levels = STRUCTURES.filter((structure) => structure.plate)
  const frame = STRUCTURES.find((structure) => structure.id === 'reliability')!

  const solidsOf = (structure: Structure, solids: readonly Solid[]) => [...solids].sort(byDepth).map((solid) => (
    <g
      key={solid.at.join()}
      data-part={solid.part && view.part && view.framed === structure.id ? (solid.part === view.part ? 'on' : 'off') : undefined}
      onPointerEnter={() => onHover?.({ domain: structure.id, part: solid.part ?? null })}
      onClick={(event) => { event.stopPropagation(); onSelect?.({ domain: structure.id, part: solid.part ?? null }) }}
    >
      <Prism solid={solid} className={styles[solid.role]} />
    </g>
  ))

  const frameHalf = (back: boolean) => (
    <g className={styles.structure} data-tone={frame.tone} data-state={view.domains.reliability}>
      {frame.lines.filter(([a, b]) => isBack([(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]) === back).map((line, index) => (
        <polyline key={index} className={styles.line} points={points(line)} />
      ))}
      {solidsOf(frame, frame.solids.filter((solid) => isBack(solid.at) === back))}
      {back && view.domains.reliability === 'focus' && INNER_FLOWS.filter(({ from }) => from === 'reliability').map((flow) => <Conduit key={flow.id} flow={flow} state="on" inner />)}
    </g>
  )

  return (
    <svg className={className} viewBox={`0 0 ${VIEW.size} ${VIEW.size}`} aria-hidden="true" focusable="false" onPointerLeave={() => onHover?.(null)}>
      <g className={styles.view} style={zoom === 1 ? undefined : { transform: `translate(${shift(x)}, ${shift(y)}) scale(${zoom})` }}>
        {frameHalf(true)}
        {levels.map((structure) => (
          <g key={structure.id} data-level={structure.id}>
            <g
              className={styles.structure}
              data-domain={structure.id}
              data-tone={structure.tone}
              data-state={view.domains[structure.id]}
              onPointerEnter={() => onHover?.({ domain: structure.id, part: null })}
              onClick={() => onSelect?.({ domain: structure.id, part: null })}
            >
              <Prism solid={structure.plate!} className={styles.plate} />
              {structure.lines.map((line, index) => <polyline key={index} className={styles.line} points={points(line)} />)}
              {solidsOf(structure, structure.solids)}
              {view.domains[structure.id] === 'focus' && INNER_FLOWS.filter(({ from }) => from === structure.id).map((flow) => <Conduit key={flow.id} flow={flow} state="on" inner />)}
            </g>
            {CONDUITS.filter(({ from }) => from === structure.id).map((flow) => (
              <Conduit key={flow.id} flow={flow} state={view.flows.has(flow.id) ? 'on' : 'off'} />
            ))}
          </g>
        ))}
        {frameHalf(false)}
      </g>
    </svg>
  )
}
