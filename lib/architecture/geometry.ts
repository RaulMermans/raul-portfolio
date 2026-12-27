/**
 * Geometry of the Living Architecture.
 *
 * One model feeds both renderers: the server-rendered SVG drawing and the
 * WebGL scene. Change the structure here, never in a renderer.
 *
 * Axes: x to the lower right, z to the lower left, y up. Levels follow the
 * dependency order of the systems they stand for: infrastructure carries data,
 * data feeds agents and decisions, reliability is the frame around all of it.
 */
export const DOMAIN_IDS = [
  'data',
  'agents',
  'infrastructure',
  'reliability',
  'automation',
  'decision',
] as const

export type DomainId = (typeof DOMAIN_IDS)[number]
export type Vec3 = readonly [number, number, number]

/** `raw` arrives from outside, `intelligence` is information in motion, `signal` has been checked or approved. */
export type Tone = 'raw' | 'intelligence' | 'signal'
export type BoxRole = 'core' | 'metal' | 'accent'

export type Box = { at: Vec3; size: Vec3; role: BoxRole }
export type Line = readonly [Vec3, Vec3]

export type Structure = {
  id: DomainId
  tone: Tone
  /** Vertical order used to open the structure around the selected domain. */
  level: number
  plate: { at: Vec3; size: Vec3 } | null
  boxes: readonly Box[]
  lines: readonly Line[]
  /** Point on the structure that the callout refers to. */
  anchor: Vec3
}

export type Relation = {
  id: string
  from: DomainId
  to: DomainId
  tone: Tone
  /** Each point belongs to a structure, so a conduit stretches when levels open. */
  path: readonly { at: Vec3; on: DomainId }[]
  /** Segment index at whose start a proposal waits for approval. */
  gateAt?: number
}

const Y = { infrastructure: 0, data: 2.9, automation: 5.3, agents: 5.8, decision: 8.7 } as const

const box = (at: Vec3, size: Vec3, role: BoxRole = 'core'): Box => ({ at, size, role })

/** Boxes are described by the surface they stand on, not by their centre. */
const standing = (x: number, z: number, floor: number, size: Vec3, role: BoxRole = 'core') =>
  box([x, floor + size[1] / 2, z], size, role)

function infrastructure(): Structure {
  const top = Y.infrastructure + 0.18
  const racks = [-3.3, -1.1, 1.1, 3.3].flatMap((x) =>
    [-2.1, 2.1].map((z) => standing(x, z, top, [1, 1.05, 2.9], x === 1.1 && z === 2.1 ? 'accent' : 'core')),
  )
  const seams = [-3.3, -1.1, 1.1, 3.3].flatMap((x) =>
    [0.28, 0.52, 0.76].map((h): Line => [[x - 0.38, top + h, 3.56], [x + 0.38, top + h, 3.56]]),
  )
  return {
    id: 'infrastructure', tone: 'intelligence', level: 0,
    plate: { at: [0, Y.infrastructure, 0], size: [9.6, 0.36, 9.6] },
    boxes: racks, lines: seams, anchor: [4.8, Y.infrastructure, 1.4],
  }
}

function data(): Structure {
  const top = Y.data + 0.1
  // Uneven sources on the left, one validation wall, ordered tables on the right.
  const sources: readonly [number, number][] = [[-3.1, 1.5], [-1.9, 0.9], [-0.7, 1.8], [0.5, 1.1], [1.7, 1.6], [2.9, 0.8]]
  const inputs = sources.map(([z, length]) => standing(-3.9 + length / 2, z, top, [length, 0.16, 0.34], 'metal'))
  const tables = [-2.5, 0, 2.5].flatMap((z) =>
    [0, 1, 2].map((tier) => standing(2.1, z, top + tier * 0.27, [2.5, 0.19, 1.7], tier === 2 && z === 2.5 ? 'accent' : 'core')),
  )
  const feeds = sources.map(([z, length]): Line => [[-3.9 + length, top + 0.08, z], [-1.1, top + 0.08, z]])
  const outs = [-2.5, 0, 2.5].map((z): Line => [[-0.7, top + 0.08, z], [0.85, top + 0.08, z]])
  return {
    id: 'data', tone: 'intelligence', level: 1,
    plate: { at: [0, Y.data, 0], size: [8, 0.2, 8] },
    boxes: [...inputs, standing(-0.9, 0, top, [0.3, 0.78, 7], 'metal'), ...tables],
    lines: [...feeds, ...outs], anchor: [-4, Y.data, 2.6],
  }
}

function agents(): Structure {
  const top = Y.agents + 0.1
  const workers: readonly [number, number][] = [[-3.1, -2.7], [-0.7, -2.7], [-3.1, 2.7], [-0.7, 2.7]]
  return {
    id: 'agents', tone: 'intelligence', level: 2,
    plate: { at: [-1.9, Y.agents, 0], size: [4.2, 0.2, 8] },
    boxes: [
      standing(-1.9, 0, top, [1.7, 0.2, 1.7], 'metal'),
      standing(-1.9, 0, top + 0.2, [1.1, 1.1, 1.1], 'accent'),
      ...workers.map(([x, z]) => standing(x, z, top, [0.78, 0.72, 0.78])),
    ],
    lines: workers.flatMap(([x, z]): Line[] => [
      [[-1.9, top + 0.02, Math.sign(z) * 0.85], [-1.9, top + 0.02, z]],
      [[-1.9, top + 0.02, z], [x + Math.sign(-1.9 - x) * 0.39, top + 0.02, z]],
    ]),
    anchor: [-4, Y.agents, 1.6],
  }
}

function automation(): Structure {
  const top = Y.automation + 0.1
  const stations = [-3, -1, 1, 3]
  return {
    id: 'automation', tone: 'signal', level: 2,
    plate: { at: [2.6, Y.automation, 0], size: [2.8, 0.2, 8] },
    boxes: [
      standing(2.25, 0, top, [0.1, 0.1, 7.6], 'metal'),
      standing(2.95, 0, top, [0.1, 0.1, 7.6], 'metal'),
      ...stations.map((z) => standing(2.6, z, top + 0.1, [1.15, 0.3, 0.95], z === 1 ? 'accent' : 'core')),
      // The approval gate: agents propose on one side, workflows run on the other.
      standing(0.62, -0.62, top, [0.14, 1.5, 0.14], 'accent'),
      standing(0.62, 0.62, top, [0.14, 1.5, 0.14], 'accent'),
      standing(0.62, 0, top + 1.5, [0.14, 0.14, 1.38], 'accent'),
    ],
    lines: [], anchor: [4, Y.automation, -0.4],
  }
}

function decision(): Structure {
  const top = Y.decision + 0.09
  // Three options compared under the same conditions; one is chosen.
  const options: readonly [number, readonly number[]][] = [[-1.5, [0.3, 0.55, 0.7]], [0, [0.45, 0.95, 1.5]], [1.5, [0.25, 0.4, 0.95]]]
  return {
    id: 'decision', tone: 'intelligence', level: 3,
    plate: { at: [0, Y.decision, 0], size: [5.2, 0.18, 5.2] },
    boxes: options.flatMap(([z, heights]) =>
      heights.map((height, index) => standing(-1.4 + index * 1.4, z, top, [1, height, 0.82], z === 0 && index === 2 ? 'accent' : 'core')),
    ),
    lines: [], anchor: [2.6, Y.decision, -1.4],
  }
}

export const FRAME = { half: 5.3, bottom: -0.5, top: 10.6 } as const

function reliability(): Structure {
  const { half, bottom, top } = FRAME
  const corners: readonly [number, number][] = [[-half, -half], [half, -half], [half, half], [-half, half]]
  const rings = [bottom, top].flatMap((y) =>
    corners.map(([x, z], index): Line => {
      const [nextX, nextZ] = corners[(index + 1) % 4]
      return [[x, y, z], [nextX, y, nextZ]]
    }),
  )
  // Every level is observed: a probe runs from the frame to each plate.
  const probes: Line[] = [
    [[half, Y.infrastructure, 0], [4.8, Y.infrastructure, 0]],
    [[0, Y.data, half], [0, Y.data, 4]],
    [[-1.9, Y.agents, half], [-1.9, Y.agents, 4]],
    [[half, Y.automation, 1], [4, Y.automation, 1]],
    [[half, Y.decision, 0], [2.6, Y.decision, 0]],
  ]
  const rails: Line[] = [
    [[half, Y.infrastructure, -half], [half, Y.infrastructure, half]],
    [[-half, Y.data, half], [half, Y.data, half]],
    [[-half, Y.agents, half], [half, Y.agents, half]],
    [[half, Y.automation, -half], [half, Y.automation, half]],
    [[half, Y.decision, -half], [half, Y.decision, half]],
  ]
  return {
    id: 'reliability', tone: 'signal', level: 1.5, plate: null,
    boxes: [
      ...corners.map(([x, z]) => box([x, (top + bottom) / 2, z], [0.12, top - bottom, 0.12], 'metal')),
      ...probes.map(([[x, y, z]]) => box([x, y, z], [0.26, 0.26, 0.26], 'accent')),
    ],
    lines: [...rings, ...rails, ...probes], anchor: [-half, 0.6, half],
  }
}

export const STRUCTURES: readonly Structure[] = [
  infrastructure(), data(), automation(), agents(), decision(), reliability(),
]

export const RELATIONS: readonly Relation[] = [
  { id: 'infrastructure-data', from: 'infrastructure', to: 'data', tone: 'intelligence', path: [
    { at: [3.3, 1.2, 2.1], on: 'infrastructure' }, { at: [3.3, 2.8, 2.1], on: 'data' }] },
  { id: 'infrastructure-agents', from: 'infrastructure', to: 'agents', tone: 'intelligence', path: [
    { at: [-4.5, 0.2, 0.6], on: 'infrastructure' }, { at: [-4.5, 5.8, 0.6], on: 'agents' }, { at: [-4, 5.8, 0.6], on: 'agents' }] },
  { id: 'data-agents', from: 'data', to: 'agents', tone: 'intelligence', path: [
    { at: [-0.2, 3.1, 2.5], on: 'data' }, { at: [-0.2, 5.7, 2.5], on: 'agents' }] },
  { id: 'data-decision', from: 'data', to: 'decision', tone: 'intelligence', path: [
    { at: [0.6, 3.1, -2.4], on: 'data' }, { at: [0.6, 8.6, -2.4], on: 'decision' }] },
  { id: 'agents-automation', from: 'agents', to: 'automation', tone: 'signal', gateAt: 1, path: [
    { at: [-1.3, 6.3, 0], on: 'agents' }, { at: [0.62, 6.3, 0], on: 'agents' }, { at: [2.6, 6.3, 0], on: 'automation' }, { at: [2.6, 5.5, 0], on: 'automation' }] },
  { id: 'agents-decision', from: 'agents', to: 'decision', tone: 'intelligence', path: [
    { at: [-1.9, 7.2, 0], on: 'agents' }, { at: [-1.9, 8.6, 0], on: 'decision' }] },
  { id: 'automation-data', from: 'automation', to: 'data', tone: 'signal', path: [
    { at: [4, 5.3, 2.8], on: 'automation' }, { at: [4.6, 5.3, 2.8], on: 'automation' }, { at: [4.6, 2.9, 2.8], on: 'data' }, { at: [4, 2.9, 2.8], on: 'data' }] },
]

/** What crosses the boundary: raw information arrives from the business, an approved decision goes back to it. */
const EXCHANGES: readonly Relation[] = [
  { id: 'intake-front', from: 'data', to: 'data', tone: 'raw', path: [
    { at: [-7.6, 3.08, 2.9], on: 'data' }, { at: [-3.9, 3.08, 2.9], on: 'data' }] },
  { id: 'intake-back', from: 'data', to: 'data', tone: 'raw', path: [
    { at: [-9, 3.08, 0.5], on: 'data' }, { at: [-3.9, 3.08, 0.5], on: 'data' }] },
  { id: 'outcome', from: 'decision', to: 'decision', tone: 'signal', path: [
    { at: [1.9, 8.85, 0], on: 'decision' }, { at: [8.6, 8.85, 0], on: 'decision' }] },
]

/** Everything that carries packets. Only RELATIONS connects one domain to another. */
export const CONDUITS: readonly Relation[] = [...RELATIONS, ...EXCHANGES]

/** Reliability is connected to every other domain through the frame. */
export function relatedDomains(id: DomainId): readonly DomainId[] {
  if (id === 'reliability') return DOMAIN_IDS.filter((other) => other !== id)
  return ['reliability', ...RELATIONS.flatMap(({ from, to }) => (from === id ? [to] : to === id ? [from] : []))]
}

export const VIEW = {
  yaw: (43 * Math.PI) / 180,
  pitch: (25 * Math.PI) / 180,
  target: [0, 4.75, 0] as Vec3,
  /** Side of the square viewport in world units. */
  size: 20,
} as const

export function viewBasis(yaw: number = VIEW.yaw, pitch: number = VIEW.pitch) {
  const [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)]
  return {
    right: [cy, 0, -sy] as Vec3,
    up: [-sy * sp, cp, -cy * sp] as Vec3,
    toward: [sy * cp, sp, cy * cp] as Vec3,
  }
}

const basis = viewBasis()
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Orthographic projection into a square of `VIEW.size` units with the origin at top left. */
export function project(point: Vec3): readonly [number, number] {
  const p: Vec3 = [point[0] - VIEW.target[0], point[1] - VIEW.target[1], point[2] - VIEW.target[2]]
  const round = (value: number) => Math.round(value * 1000) / 1000
  return [round(VIEW.size / 2 + dot(p, basis.right)), round(VIEW.size / 2 - dot(p, basis.up))]
}

export const depthOf = (point: Vec3) => dot(point, basis.toward)

/** How far each level moves when `focus` is open, in world units. */
export function liftFor(structure: Structure, focus: DomainId | null): number {
  if (!focus || focus === 'reliability' || structure.id === 'reliability') return 0
  const level = STRUCTURES.find((item) => item.id === focus)?.level ?? 0
  if (structure.level === level) return structure.id === focus ? 0.12 : 0
  return structure.level > level ? 0.75 : level === 0 ? 0 : -0.45
}

const FRAMING_ZOOM = 1.36

/**
 * The part of the square view that a chosen domain fills. Both renderers are
 * orthographic, so the same pan and zoom keeps the drawing and the scene aligned.
 * Reliability is the whole frame and keeps the whole view.
 */
export function framingFor(focus: DomainId | null, opened: boolean) {
  const middle = VIEW.size / 2
  const structure = STRUCTURES.find((item) => item.id === focus)
  if (!structure?.plate) return { zoom: 1, x: middle, y: middle }
  const [x, y, z] = structure.plate.at
  const [px, py] = project([x, y + (opened ? liftFor(structure, focus) : 0) + 0.5, z])
  return { zoom: FRAMING_ZOOM, x: middle + (px - middle) * 0.8, y: middle + (py - middle) * 0.8 }
}
