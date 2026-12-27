import { ENGAGEMENTS, SYSTEMS, domainsOf, getSystem } from '@/data/living-architecture'
import { DOMAIN_IDS, PARTS, type DomainId, type PartId } from '@/lib/architecture/geometry'
import type { Selection } from '@/lib/architecture/view'

/** Which part of the page the visitor is reading. The structure answers to it. */
export type Zone = 'hero' | 'architecture' | 'services'

export type ExplorerState = {
  zone: Zone
  open: DomainId | null
  part: PartId | null
  mission: string | null
  system: string | null
  /** A domain opened on the stage itself, where the panels are out of sight. */
  inspected: DomainId | null
}

export const INITIAL: ExplorerState = {
  zone: 'hero', open: 'data', part: null, mission: ENGAGEMENTS[0].id, system: null, inspected: null,
}

export function selectionOf({ zone, open, part, mission, system, inspected }: ExplorerState): Selection {
  if (system) return { kind: 'route', id: system, domains: domainsOf(getSystem(system)) }
  if (inspected) return { kind: 'domain', id: inspected, part }
  if (zone === 'architecture' && open) return { kind: 'domain', id: open, part }
  const engagement = zone === 'services' && ENGAGEMENTS.find(({ id }) => id === mission)
  if (engagement) return { kind: 'route', id: engagement.id, domains: engagement.route.map(({ domain }) => domain) }
  return { kind: 'overview' }
}

/** Every state of the architecture that has an address. */
export type Address =
  | { kind: 'domain'; domain: DomainId; part: PartId | null }
  | { kind: 'mission'; mission: string }
  | { kind: 'system'; system: string }

export function parseAddress(hash: string): Address | null {
  const [, kind, rest] = /^#(domain|part|mission|system)-(.+)$/.exec(hash) ?? []
  if (kind === 'mission') return ENGAGEMENTS.some(({ id }) => id === rest) ? { kind, mission: rest } : null
  if (kind === 'system') return SYSTEMS.some(({ id }) => id === rest) ? { kind, system: rest } : null
  const domain = DOMAIN_IDS.find((id) => rest === id || rest?.startsWith(`${id}-`))
  if (!domain) return null
  if (kind === 'domain') return rest === domain ? { kind, domain, part: null } : null
  const part = (PARTS[domain] as readonly PartId[]).find((id) => rest === `${domain}-${id}`)
  return part ? { kind: 'domain', domain, part } : null
}

export function formatAddress(address: Address): string {
  if (address.kind === 'mission') return `#mission-${address.mission}`
  if (address.kind === 'system') return `#system-${address.system}`
  return address.part ? `#part-${address.domain}-${address.part}` : `#domain-${address.domain}`
}
