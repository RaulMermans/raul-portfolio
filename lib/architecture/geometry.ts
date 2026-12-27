/**
 * Geometry of the Living Architecture.
 *
 * One model feeds both renderers: the server-rendered SVG drawing and the
 * WebGL scene. Change the structure here, never in a renderer.
 *
 * Axes: x to the lower right, z to the lower left, y up. Levels follow the
 * dependency order of the systems they stand for: infrastructure carries data,
 * data feeds agents and decisions, reliability is the frame around all of it.
 *
 * Each domain has its own form because each does something different. A form is
 * made of parts, and every part is explained in data/living-architecture.ts.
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

/** The parts a visitor can inspect, in the order in which information meets them. */
export const PARTS = {
  data: ['sources', 'transformation', 'checks', 'storage'],
  agents: ['coordinator', 'specialists', 'tools', 'boundary'],
  infrastructure: ['hardware', 'inference', 'runtime'],
  reliability: ['capture', 'trace', 'replay', 'evaluation'],
  automation: ['trigger', 'steps', 'approval', 'action'],
  decision: ['metrics', 'model', 'scenarios', 'choice'],
} as const satisfies Record<DomainId, readonly string[]>

export type PartId = (typeof PARTS)[DomainId][number]

/** `raw` arrives from outside, `intelligence` is information in motion, `signal` has been checked or approved, `fault` was stopped. */
export type Tone = 'raw' | 'intelligence' | 'signal' | 'fault'
/** `accent` takes the tone of its structure. `signal` and `fault` keep their meaning everywhere. */
export type Role = 'core' | 'metal' | 'accent' | 'signal' | 'fault'

/** A prism standing on its base. Four sides make a box, 24 make a drum. */
export type Solid = { at: Vec3; size: Vec3; role: Role; sides: number; part?: PartId }
export type Line = readonly [Vec3, Vec3]

export type Structure = {
  id: DomainId
  tone: Tone
  /** Vertical order used to open the structure around the selected domain. */
  level: number
  plate: Solid | null
  solids: readonly Solid[]
  lines: readonly Line[]
  /** Point on the structure that the callout refers to. */
  anchor: Vec3
  /** Where the name of each part is attached. */
  partAnchors: Partial<Record<PartId, Vec3>>
}

export type Flow = {
  id: string
  from: DomainId
  to: DomainId
  tone: Tone
  /** Each point belongs to a structure, so a conduit stretches when levels open. */
  path: readonly { at: Vec3; on: DomainId }[]
  /** From this point on the information has another state. `wait` holds it there, in seconds. */
  turn?: { at: number; tone: Tone; wait?: number }
}

const Y = { infrastructure: 0, data: 3, automation: 5.6, agents: 6, decision: 9 } as const
export const FRAME = { half: 5.3, bottom: -0.5, top: 10.8 } as const

type Options = { role?: Role; sides?: number; part?: PartId }
/** Solids are described by the surface they stand on, not by their centre. */
const standing = (x: number, z: number, floor: number, size: Vec3, { role = 'core', sides = 4, part }: Options = {}): Solid =>
  ({ at: [x, floor + size[1] / 2, z], size, role, sides, part })
const plate = (at: Vec3, size: Vec3, sides = 4): Solid => ({ at, size, role: 'core', sides })

/** Racks, one accelerator with cooling fins, and the runtime layers stacked behind them. */
function infrastructure(): Structure {
  const top = Y.infrastructure + 0.18
  const racks = [-3.8, -2.3, -0.8, 0.7]
  return {
    id: 'infrastructure', tone: 'intelligence', level: 0,
    plate: plate([0, Y.infrastructure, 0], [9.6, 0.36, 9.6]),
    solids: [
      ...racks.map((x) => standing(x, 2.6, top, [1.15, 1.45, 2.6], { part: 'hardware', role: 'core' })),
      standing(3, 2.6, top, [2.7, 0.26, 2.7], { part: 'inference', role: 'metal' }),
      ...[-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05].map((x) =>
        standing(3 + x, 2.6, top + 0.26, [0.13, 0.82, 2.3], { part: 'inference', role: x === 0 ? 'accent' : 'core' })),
      ...[[7.8, 3], [6, 2.3], [4.2, 1.6]].map(([w, d], tier) =>
        standing(-0.4, -2.3, top + tier * 0.4, [w, 0.3, d], { part: 'runtime', role: tier === 2 ? 'accent' : 'core' })),
    ],
    lines: racks.flatMap((x) => [0.35, 0.65, 0.95, 1.2].map((h): Line => [[x - 0.42, top + h, 3.91], [x + 0.42, top + h, 3.91]])),
    anchor: [4.8, Y.infrastructure, 1.4],
    partAnchors: { hardware: [-3.8, 1.63, 2.6], inference: [3, 1.26, 2.6], runtime: [-0.4, 1.28, -2.3] },
  }
}

/** Unlike sources on the left, three transformations, a wall of checks, ordered storage on the right. */
function data(): Structure {
  const top = Y.data + 0.1
  const sources: readonly [number, number, Vec3][] = [
    [-2.9, 24, [0.8, 0.55, 0.8]], [-1.75, 4, [1.3, 0.3, 0.6]], [-0.6, 6, [0.8, 0.42, 0.8]],
    [0.6, 4, [0.9, 0.62, 0.6]], [1.75, 24, [0.8, 0.36, 0.8]], [2.9, 4, [1.4, 0.24, 0.6]],
  ]
  const portals = [-3.7, -3, -2.3].flatMap((x) => [
    standing(x, -3.4, top, [0.13, 1.05, 0.13], { part: 'transformation', role: 'metal' }),
    standing(x, 3.4, top, [0.13, 1.05, 0.13], { part: 'transformation', role: 'metal' }),
    standing(x, 0, top + 1.05, [0.13, 0.13, 6.93], { part: 'transformation', role: 'metal' }),
  ])
  const drums = [-2.4, 0, 2.4].flatMap((z) => [0, 1, 2].map((tier) =>
    standing(2.4, z, top + tier * 0.36, [2, 0.28, 2], { part: 'storage', sides: 24, role: tier === 2 && z === 0 ? 'accent' : 'core' })))
  return {
    id: 'data', tone: 'intelligence', level: 1,
    plate: plate([-1.1, Y.data, 0], [10.6, 0.2, 7.8]),
    solids: [
      ...sources.map(([z, sides, size]) => standing(-5.4, z, top, size, { part: 'sources', role: 'metal', sides })),
      ...portals,
      ...[-3, -2, -1, 0, 1, 2, 3].map((i) => standing(-1.1, i * 0.98, top, [0.3, 0.85, 0.66], { part: 'checks', role: i === 0 ? 'signal' : 'core' })),
      // What fails a check is held beside the line, not deleted.
      standing(0.25, 3.35, top, [1.1, 0.1, 0.7], { part: 'checks', role: 'metal' }),
      standing(0.25, 3.35, top + 0.1, [0.34, 0.24, 0.34], { part: 'checks', role: 'fault' }),
    ].concat(drums),
    lines: [
      ...sources.map(([z, , size]): Line => [[-5.4 + size[0] / 2, top + 0.04, z], [-1.25, top + 0.04, z]]),
      ...[-2.4, 0, 2.4].map((z): Line => [[-0.95, top + 0.04, z], [1.4, top + 0.04, z]]),
    ],
    anchor: [-6.4, Y.data, 1.6],
    partAnchors: { sources: [-5.4, 3.65, -2.9], transformation: [-3, 4.3, -3.4], checks: [-1.1, 3.95, 2.94], storage: [2.4, 4.1, -2.4] },
  }
}

const AGENT_X = -2
const around = (degrees: number, radius: number): readonly [number, number] => {
  const angle = (degrees * Math.PI) / 180
  const round = (value: number) => Math.round(value * 1000) / 1000
  return [round(AGENT_X + Math.cos(angle) * radius), round(Math.sin(angle) * radius)]
}
const SPECIALISTS = [60, 120, 180, 240, 300] as const

/** A coordinator in the middle, specialists around it, tools at the rim and a boundary that closes the plate. */
function agents(): Structure {
  const top = Y.agents + 0.1
  const rim = Array.from({ length: 8 }, (_, index) => around(22.5 + index * 45, 2.95))
  return {
    id: 'agents', tone: 'intelligence', level: 2,
    plate: plate([AGENT_X, Y.agents, 0], [6, 0.2, 6], 8),
    solids: [
      standing(AGENT_X, 0, top, [1.7, 0.2, 1.7], { part: 'coordinator', role: 'metal', sides: 8 }),
      standing(AGENT_X, 0, top + 0.2, [1.1, 1.1, 1.1], { part: 'coordinator', role: 'accent', sides: 8 }),
      standing(AGENT_X, 0, top + 1.3, [0.62, 0.14, 0.62], { part: 'coordinator', role: 'metal', sides: 8 }),
      ...SPECIALISTS.map((angle, index) => {
        const [x, z] = around(angle, 1.7)
        return standing(x, z, top, [0.8, [0.75, 0.5, 0.9, 0.6, 0.7][index], 0.8], { part: 'specialists', sides: 6 })
      }),
      ...SPECIALISTS.slice(0, 4).map((angle) => {
        const [x, z] = around(angle, 2.5)
        return standing(x, z, top, [0.32, 0.2, 0.32], { part: 'tools', role: 'metal' })
      }),
    ],
    lines: [
      ...SPECIALISTS.map((angle): Line => {
        const [x0, z0] = around(angle, 0.86)
        const [x1, z1] = around(angle, 2.4)
        return [[x0, top + 0.03, z0], [x1, top + 0.03, z1]]
      }),
      ...rim.map(([x, z], index): Line => {
        const [nextX, nextZ] = rim[(index + 1) % 8]
        return [[x, top + 0.34, z], [nextX, top + 0.34, nextZ]]
      }),
      ...rim.map(([x, z]): Line => [[x, top, z], [x, top + 0.34, z]]),
    ],
    anchor: [-4.8, Y.agents, 1.1],
    partAnchors: { coordinator: [AGENT_X, 7.54, 0], specialists: [-1.15, 6.85, 1.47], tools: [-3.25, 6.3, 2.17], boundary: [0.72, 6.44, -1.13] },
  }
}

/** A line that runs through the building and out of it, because it connects software on both sides. */
function automation(): Structure {
  const top = Y.automation + 0.12
  return {
    id: 'automation', tone: 'signal', level: 2,
    plate: plate([3.1, Y.automation, 0], [2.6, 0.24, 11.6]),
    solids: [
      standing(2.72, 0, top, [0.09, 0.09, 11.2], { role: 'metal' }),
      standing(3.48, 0, top, [0.09, 0.09, 11.2], { role: 'metal' }),
      standing(3.1, -4.6, top + 0.09, [1.1, 0.42, 1.1], { part: 'trigger', role: 'metal', sides: 24 }),
      standing(3.1, -3.1, top + 0.09, [1.25, 0.4, 0.95], { part: 'steps' }),
      standing(3.1, -1.7, top + 0.09, [1.25, 0.62, 0.95], { part: 'steps' }),
      // The approval gate: a proposal arrives on one side, an action leaves on the other.
      standing(2.05, -0.62, top, [0.15, 1.6, 0.15], { part: 'approval', role: 'accent' }),
      standing(2.05, 0.62, top, [0.15, 1.6, 0.15], { part: 'approval', role: 'accent' }),
      standing(2.05, 0, top + 1.6, [0.15, 0.15, 1.39], { part: 'approval', role: 'accent' }),
      standing(3.1, 0, top + 0.09, [1.25, 0.16, 1.1], { part: 'approval', role: 'metal' }),
      standing(3.1, 1.9, top + 0.09, [1.25, 0.4, 0.95], { part: 'steps' }),
      standing(3.1, 4.4, top + 0.09, [1.3, 0.62, 1.3], { part: 'action', role: 'accent', sides: 6 }),
    ],
    lines: [], anchor: [4.4, Y.automation, -1.2],
    partAnchors: { trigger: [3.1, 6.23, -4.6], steps: [3.1, 6.43, -1.7], approval: [2.05, 7.47, 0], action: [3.1, 6.43, 4.4] },
  }
}

const METRICS = [-1.8, -0.6, 0.6, 1.8] as const

/** Metrics converge on a model, the model opens into scenarios, one of them becomes the choice. */
function decision(): Structure {
  const top = Y.decision + 0.09
  const scenarios: readonly [number, readonly number[]][] = [[-1.75, [0.3, 0.45, 0.5]], [0, [0.45, 0.85, 1.25]], [1.75, [0.35, 0.3, 0.7]]]
  return {
    id: 'decision', tone: 'intelligence', level: 3,
    plate: plate([0, Y.decision, 0], [6.2, 0.18, 5.2]),
    solids: [
      ...METRICS.map((z) => standing(-2.5, z, top, [0.56, 0.2, 0.56], { part: 'metrics', role: 'metal', sides: 24 })),
      standing(-0.9, 0, top, [1.4, 0.44, 1.4], { part: 'model', sides: 6 }),
      ...scenarios.flatMap(([z, heights]) => heights.map((height, index) =>
        standing(0.55 + index * 0.36, z, top, [0.28, height, 0.95], { part: 'scenarios', role: z === 0 ? 'accent' : 'core' }))),
      standing(2.55, 0, top, [0.3, 1.6, 1.9], { part: 'choice', role: 'metal' }),
    ],
    lines: [
      ...METRICS.map((z): Line => [[-2.22, top + 0.03, z], [-1.45, top + 0.03, z * 0.22]]),
      ...scenarios.map(([z]): Line => [[-0.4, top + 0.03, z * 0.25], [0.4, top + 0.03, z]]),
      [[1.42, top + 0.03, 0], [2.4, top + 0.03, 0]],
    ],
    anchor: [3.1, Y.decision, -1.4],
    partAnchors: { metrics: [-2.5, 9.29, -1.8], model: [-0.9, 9.53, 0], scenarios: [0.91, 9.6, -1.75], choice: [2.55, 10.69, 0] },
  }
}

const TRACE = { main: 9.5, fixed: 10.25, z: -FRAME.half } as const

/** The frame observes every level. Along the top of its rear face runs one recorded execution, with the branch where it was corrected. */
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
    [[0, Y.data, half], [0, Y.data, 3.9]],
    [[AGENT_X, Y.agents, half], [AGENT_X, Y.agents, 3]],
    [[half, Y.automation, 1.4], [4.4, Y.automation, 1.4]],
    [[half, Y.decision, 0], [3.1, Y.decision, 0]],
  ]
  const rails: Line[] = [
    [[half, Y.infrastructure, -half], [half, Y.infrastructure, half]],
    [[-half, Y.data, half], [half, Y.data, half]],
    [[-half, Y.agents, half], [half, Y.agents, half]],
    [[half, Y.automation, -half], [half, Y.automation, half]],
    [[half, Y.decision, -half], [half, Y.decision, half]],
  ]
  const { main, fixed, z } = TRACE
  const node = (x: number, y: number, part: PartId, role: Role, size = 0.3): Solid => ({ at: [x, y, z], size: [size, size, size], role, sides: 4, part })
  return {
    id: 'reliability', tone: 'signal', level: 1.5, plate: null,
    solids: [
      ...corners.map(([x, cornerZ]): Solid => ({ at: [x, (top + bottom) / 2, cornerZ], size: [0.13, top - bottom, 0.13], role: 'metal', sides: 4 })),
      ...probes.map(([[x, y, probeZ]]): Solid => ({ at: [x, y, probeZ], size: [0.28, 0.28, 0.28], role: 'accent', sides: 4, part: 'capture' })),
      node(-4.2, main, 'trace', 'metal'), node(-2.7, main, 'trace', 'metal'), node(-1.2, main, 'trace', 'metal'),
      node(0.3, main, 'replay', 'accent', 0.38), node(2, main, 'replay', 'fault', 0.42),
      node(2, fixed, 'replay', 'accent'), node(4, fixed, 'evaluation', 'signal', 0.56),
    ],
    lines: [
      ...rings, ...rails, ...probes,
      [[-4.2, main, z], [2, main, z]], [[0.3, main, z], [0.3, fixed, z]], [[0.3, fixed, z], [4, fixed, z]],
    ],
    anchor: [-half, 0.6, half],
    partAnchors: { capture: [0, Y.data, half], trace: [-2.7, main + 0.15, z], replay: [2, main - 0.2, z], evaluation: [4, fixed + 0.28, z] },
  }
}

export const STRUCTURES: readonly Structure[] = [
  infrastructure(), data(), automation(), agents(), decision(), reliability(),
]

/** Dependencies between domains. Their meaning is written in `connections` in data/living-architecture.ts. */
export const RELATIONS: readonly Flow[] = [
  { id: 'infrastructure-data', from: 'infrastructure', to: 'data', tone: 'intelligence', path: [
    { at: [3.9, 0.2, 0.8], on: 'infrastructure' }, { at: [3.9, 2.9, 0.8], on: 'data' }] },
  { id: 'infrastructure-agents', from: 'infrastructure', to: 'agents', tone: 'intelligence', path: [
    { at: [-4.6, 0.2, 0.9], on: 'infrastructure' }, { at: [-4.6, 5.9, 0.9], on: 'agents' }] },
  { id: 'data-agents', from: 'data', to: 'agents', tone: 'intelligence', path: [
    { at: [0.3, 3.1, 1.2], on: 'data' }, { at: [0.3, 5.9, 1.2], on: 'agents' }] },
  { id: 'data-decision', from: 'data', to: 'decision', tone: 'intelligence', path: [
    { at: [1.25, 3.1, -2.3], on: 'data' }, { at: [1.25, 8.9, -2.3], on: 'decision' }] },
  { id: 'agents-automation', from: 'agents', to: 'automation', tone: 'intelligence', turn: { at: 1, tone: 'signal', wait: 1.1 }, path: [
    { at: [-1.4, 6.75, 0], on: 'agents' }, { at: [2.05, 6.75, 0], on: 'automation' }, { at: [3.1, 6.75, 0], on: 'automation' }, { at: [3.1, 6, 0], on: 'automation' }] },
  { id: 'agents-decision', from: 'agents', to: 'decision', tone: 'intelligence', path: [
    { at: [AGENT_X, 7.6, 0], on: 'agents' }, { at: [AGENT_X, 8.9, 0], on: 'decision' }] },
  { id: 'automation-data', from: 'automation', to: 'data', tone: 'signal', path: [
    { at: [4.4, 5.6, 3], on: 'automation' }, { at: [4.9, 5.6, 3], on: 'automation' }, { at: [4.9, 3, 3], on: 'data' }, { at: [4.2, 3, 3], on: 'data' }] },
]

/** What crosses the boundary: raw information arrives from the business, decisions and approved actions go back to it. */
export const EXCHANGES: readonly Flow[] = [
  { id: 'intake-front', from: 'data', to: 'data', tone: 'raw', path: [
    { at: [-9.2, 3.25, 1.75], on: 'data' }, { at: [-5.8, 3.25, 1.75], on: 'data' }] },
  { id: 'intake-back', from: 'data', to: 'data', tone: 'raw', path: [
    { at: [-10.2, 3.25, -0.6], on: 'data' }, { at: [-5.8, 3.25, -0.6], on: 'data' }] },
  { id: 'outcome', from: 'decision', to: 'decision', tone: 'signal', path: [
    { at: [2.7, 9.5, 0], on: 'decision' }, { at: [8.8, 9.5, 0], on: 'decision' }] },
  { id: 'action-out', from: 'automation', to: 'automation', tone: 'signal', path: [
    { at: [3.1, 6, 5], on: 'automation' }, { at: [3.1, 6, 8.6], on: 'automation' }] },
]

/** Conduits between domains and across the boundary. */
export const CONDUITS: readonly Flow[] = [...RELATIONS, ...EXCHANGES]

const inside = (id: string, on: DomainId, tone: Tone, points: readonly Vec3[], turn?: Flow['turn']): Flow =>
  ({ id, from: on, to: on, tone, turn, path: points.map((at) => ({ at, on })) })
const topOf = { data: Y.data + 0.22, agents: Y.agents + 0.22, infrastructure: 0.3, decision: Y.decision + 0.2, automation: Y.automation + 0.34 }

/** What happens inside a domain. Drawn only by the WebGL scene: the SVG shows the same routes as lines. */
export const INNER_FLOWS: readonly Flow[] = [
  // Raw records become usable at the wall of checks.
  ...[-2.9, 0.6].map((z, index) => inside(`data-line-${index}`, 'data', 'raw',
    [[-4.9, topOf.data, z], [-1.1, topOf.data, z], [1.4, topOf.data, z < 0 ? -2.4 : 0]], { at: 1, tone: 'intelligence', wait: 0.3 })),
  // One of them fails and is held.
  inside('data-held', 'data', 'raw', [[-4.7, topOf.data, 2.9], [-1.1, topOf.data, 2.9], [0.25, topOf.data, 3.35]], { at: 1, tone: 'fault', wait: 0.3 }),
  ...SPECIALISTS.slice(0, 4).map((angle, index) => {
    const [x0, z0] = around(angle, 0.7)
    const [x1, z1] = around(angle, 2.4)
    // The request goes out, the result comes back.
    return inside(`agents-call-${index}`, 'agents', 'intelligence', [[x0, topOf.agents, z0], [x1, topOf.agents, z1], [x0, topOf.agents, z0]], { at: 1, tone: 'raw', wait: 0.4 })
  }),
  inside('infrastructure-request', 'infrastructure', 'raw', [[-3.8, topOf.infrastructure, 4.4], [3, topOf.infrastructure, 4.4], [3, topOf.infrastructure, 4]], { at: 2, tone: 'intelligence' }),
  inside('infrastructure-runtime', 'infrastructure', 'intelligence', [[3, topOf.infrastructure, 1.1], [3, topOf.infrastructure, 0.2], [-0.4, topOf.infrastructure, 0.2], [-0.4, topOf.infrastructure, -0.8]]),
  inside('automation-run', 'automation', 'intelligence', [[3.1, topOf.automation, -4], [3.1, topOf.automation, 0], [3.1, topOf.automation, 3.7]], { at: 1, tone: 'signal', wait: 1.1 }),
  ...METRICS.map((z, index) => inside(`decision-metric-${index}`, 'decision', 'intelligence', [[-2.22, topOf.decision, z], [-1.45, topOf.decision, z * 0.22]])),
  inside('decision-choice', 'decision', 'intelligence', [[-0.2, topOf.decision, 0], [0.4, topOf.decision, 0], [1.42, topOf.decision, 0], [2.4, topOf.decision, 0]], { at: 2, tone: 'signal' }),
  inside('trace-failed', 'reliability', 'intelligence', [[-4.2, TRACE.main, TRACE.z], [0.3, TRACE.main, TRACE.z], [2, TRACE.main, TRACE.z]], { at: 1, tone: 'fault' }),
  inside('trace-fixed', 'reliability', 'intelligence', [[-4.2, TRACE.main, TRACE.z], [0.3, TRACE.main, TRACE.z], [0.3, TRACE.fixed, TRACE.z], [4, TRACE.fixed, TRACE.z]], { at: 1, tone: 'signal' }),
]

/** Reliability is connected to every other domain through the frame. */
export function relatedDomains(id: DomainId): readonly DomainId[] {
  if (id === 'reliability') return DOMAIN_IDS.filter((other) => other !== id)
  return ['reliability', ...RELATIONS.flatMap(({ from, to }) => (from === id ? [to] : to === id ? [from] : []))]
}

const radians = (degrees: number) => (degrees * Math.PI) / 180

export const VIEW = {
  yaw: radians(43),
  pitch: radians(25),
  target: [0, 5, 0] as Vec3,
  /** Side of the square viewport in world units. */
  size: 18.4,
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

/** Outline of a prism seen from above. `size` is measured between opposite faces. */
export function footprint({ size, sides }: Pick<Solid, 'size' | 'sides'>): readonly (readonly [number, number])[] {
  const radius = 0.5 / Math.cos(Math.PI / sides)
  return Array.from({ length: sides }, (_, index) => {
    const angle = ((index + 0.5) * 2 * Math.PI) / sides
    return [Math.sin(angle) * radius * size[0], Math.cos(angle) * radius * size[2]] as const
  })
}

export const getStructure = (id: DomainId) => STRUCTURES.find((structure) => structure.id === id)!

/**
 * Moving in on a domain opens the building: what is above rises out of the way.
 * Only the scene lifts levels, because conduits cannot stretch in the drawing.
 */
export function liftFor(structure: Structure, framed: DomainId | null): number {
  if (!framed || framed === 'reliability' || structure.id === 'reliability') return 0
  const { level } = getStructure(framed)
  if (structure.level === level) return 0
  return structure.level > level ? 3.4 : -0.7
}

export type Pose = { yaw: number; pitch: number; zoom: number; target: Vec3 }

/**
 * Where the camera stands for each domain. Angles stay within 25 degrees of the
 * overview, so left stays left and a visitor never loses the building.
 */
const POSES: Record<DomainId, Pose> = {
  infrastructure: { yaw: radians(33), pitch: radians(33), zoom: 1.55, target: [0, 0.6, 0.2] },
  data: { yaw: radians(27), pitch: radians(35), zoom: 1.42, target: [-1.2, 3.4, 0] },
  agents: { yaw: radians(48), pitch: radians(38), zoom: 2.35, target: [-1.7, 6.5, 0] },
  automation: { yaw: radians(66), pitch: radians(31), zoom: 1.6, target: [2.9, 6.1, 0] },
  decision: { yaw: radians(31), pitch: radians(32), zoom: 2.35, target: [0.1, 9.5, 0] },
  reliability: { yaw: radians(20), pitch: radians(19), zoom: 1.12, target: [0, 5.6, 0] },
}

export const OVERVIEW_POSE: Pose = { yaw: VIEW.yaw, pitch: VIEW.pitch, zoom: 1, target: VIEW.target }

/** An inspected part pulls the view towards it without leaving the domain. */
export function poseFor(framed: DomainId | null, part: PartId | null): Pose {
  if (!framed) return OVERVIEW_POSE
  const pose = POSES[framed]
  const anchor = part && getStructure(framed).partAnchors[part]
  if (!anchor) return pose
  const pull = framed === 'reliability' ? 0.35 : 0.5
  const target = pose.target.map((value, axis) => value + (anchor[axis] - value) * pull) as unknown as Vec3
  return { ...pose, zoom: pose.zoom * 1.18, target }
}

/** The same choice for the drawing, which can pan and zoom but not turn. */
export function framingFor(framed: DomainId | null) {
  const middle = VIEW.size / 2
  const structure = framed ? getStructure(framed) : null
  if (!structure?.plate) return { zoom: 1, x: middle, y: middle }
  const [x, y, z] = structure.plate.at
  const [px, py] = project([x, y + 0.5, z])
  return { zoom: 1.42, x: middle + (px - middle) * 0.85, y: middle + (py - middle) * 0.85 }
}
