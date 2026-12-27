import {
  CONDUITS,
  DOMAIN_IDS,
  EXCHANGES,
  RELATIONS,
  STRUCTURES,
  type DomainId,
  type PartId,
  type Pose,
  type Vec3,
  getStructure,
  liftFor,
  relatedDomains,
  viewBasis,
} from './geometry'

/**
 * The one interaction model. A visitor chooses something, `resolveView` says
 * what the structure shows for it, and both renderers read the result.
 */
export type Selection =
  | { kind: 'overview' }
  | { kind: 'domain'; id: DomainId; part: PartId | null }
  /** A business problem or a system: several domains and the way through them. */
  | { kind: 'route'; id: string; domains: readonly DomainId[] }

/** `covered` stands above the domain that the view has moved in on. */
export type Emphasis = 'idle' | 'focus' | 'related' | 'dim' | 'covered'

export type View = {
  /** Stable name of the state, used in the DOM and in tests. */
  key: string
  /** The domain the camera moves in on. Hovering highlights without moving. */
  framed: DomainId | null
  part: PartId | null
  /** Order of the domains along a route. Empty outside routes. */
  route: readonly DomainId[]
  domains: Record<DomainId, Emphasis>
  /** Conduits that carry information in this state. */
  flows: ReadonlySet<string>
}

const emphasise = (of: (id: DomainId) => Emphasis) =>
  Object.fromEntries(DOMAIN_IDS.map((id) => [id, of(id)])) as Record<DomainId, Emphasis>

export const OVERVIEW: View = {
  key: 'overview', framed: null, part: null, route: [], domains: emphasise(() => 'idle'),
  flows: new Set(CONDUITS.map(({ id }) => id)),
}

/** Conduits a route uses: every relation inside it and the exchanges at its ends. */
export function routeFlows(domains: readonly DomainId[]): readonly string[] {
  const includes = (id: DomainId) => domains.includes(id)
  return [
    ...RELATIONS.filter(({ from, to }) => includes(from) && includes(to)),
    ...EXCHANGES.filter(({ from }) => includes(from)),
  ].map(({ id }) => id)
}

function domainView(id: DomainId, framed: DomainId | null, part: PartId | null): View {
  const related = relatedDomains(id)
  const above = (other: DomainId) =>
    framed !== null && framed !== 'reliability' && other !== 'reliability' && getStructure(other).level > getStructure(framed).level
  return {
    key: id, framed, part, route: [],
    domains: emphasise((other) => {
      if (other === id) return 'focus'
      if (above(other)) return 'covered'
      // The frame touches everything, so what it holds steps back to let the recorded run be seen.
      return related.includes(other) && framed !== 'reliability' ? 'related' : 'dim'
    }),
    flows: new Set(CONDUITS.filter(({ from, to }) => from === id || to === id).map((flow) => flow.id)),
  }
}

export function resolveView(selection: Selection, hover: DomainId | null): View {
  // Once the view has moved in, only choices change it. A preview there would hide what is being read.
  if (selection.kind === 'domain') return domainView(selection.id, selection.id, selection.part)
  if (hover) return domainView(hover, null, null)
  if (selection.kind === 'overview') return OVERVIEW
  return {
    key: selection.id, framed: null, part: null, route: selection.domains,
    domains: emphasise((id) => (selection.domains.includes(id) ? 'focus' : 'dim')),
    flows: new Set(routeFlows(selection.domains)),
  }
}

/** Position on the plane of the view, in world units from the centre: x to the right, y up. */
export function onViewPlane(point: Vec3, { yaw, pitch, target }: Pose): readonly [number, number] {
  const { right, up } = viewBasis(yaw, pitch)
  const offset = point.map((value, axis) => value - target[axis])
  const along = (axis: Vec3) => offset[0] * axis[0] + offset[1] * axis[1] + offset[2] * axis[2]
  return [along(right), along(up)]
}

export type Hit = { domain: DomainId; part: PartId | null }

/**
 * What stands at a point of the view plane, for any camera angle. All rays of an
 * orthographic view are parallel, so a slab test per solid is enough.
 */
export function pick(x: number, y: number, pose: Pose, framed: DomainId | null): Hit | null {
  const { right, up, toward } = viewBasis(pose.yaw, pose.pitch)
  const origin = [0, 1, 2].map((axis) => pose.target[axis] + right[axis] * x + up[axis] * y + toward[axis] * 60)
  let nearest = Infinity
  let hit: Hit | null = null
  for (const structure of STRUCTURES) {
    // While a domain is open, what floats above it does not catch the pointer.
    if (framed && structure.id !== framed) continue
    const lift = liftFor(structure, framed)
    const solids = structure.plate ? [structure.plate, ...structure.solids] : structure.solids
    for (const solid of solids) {
      let near = -Infinity
      let far = Infinity
      for (let axis = 0; axis < 3; axis += 1) {
        const centre = solid.at[axis] + (axis === 1 ? lift : 0)
        // Small solids get a little more room under the pointer.
        const half = Math.max(solid.size[axis], solid.part ? 0.5 : 0) / 2
        const a = (centre - half - origin[axis]) / -toward[axis]
        const b = (centre + half - origin[axis]) / -toward[axis]
        near = Math.max(near, Math.min(a, b))
        far = Math.min(far, Math.max(a, b))
      }
      if (near <= far && near < nearest) {
        nearest = near
        hit = { domain: structure.id, part: solid.part ?? null }
      }
    }
  }
  return hit
}

/** Between two poses: slow at both ends, with a small step back on long moves so the way stays readable. */
export function blendPose(from: Pose, to: Pose, progress: number): Pose {
  const t = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
  const mix = (a: number, b: number) => a + (b - a) * t
  const distance = Math.hypot(...to.target.map((value, axis) => value - from.target[axis]))
  const both = Math.min(from.zoom, to.zoom)
  const retreat = both > 1 ? Math.sin(Math.PI * t) * Math.min(0.3, distance * 0.05) * both : 0
  return {
    yaw: mix(from.yaw, to.yaw), pitch: mix(from.pitch, to.pitch), zoom: mix(from.zoom, to.zoom) - retreat,
    target: from.target.map((value, axis) => mix(value, to.target[axis])) as unknown as Vec3,
  }
}

