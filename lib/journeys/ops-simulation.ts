/**
 * Deterministic 8-hour operational queue simulation inspired by OpsTwin.
 * Same inputs always produce identical outputs: no clock, no randomness, no network.
 * Illustrative synthetic model only; never presented as verified commercial results.
 */

export type OpsParams = {
  /** Incoming customer requests across an 8-hour shift (80..320). */
  demandPerDay: number
  /** Active service channels / processing lanes (1..6). */
  lanes: number
  /** Average handling time per request in minutes (4..24). */
  minutesPerCase: number
  /** Staff members available on shift (2..10). */
  staff: number
}

export type HourlyPoint = {
  hour: string
  arrivals: number
  capacity: number
  completed: number
  backlog: number
  avgWaitMinutes: number
  status: 'healthy' | 'strained' | 'breached'
}

export type OpsOutcome = {
  params: OpsParams
  effectiveServers: number
  hourlyCapacity: number
  shiftCapacity: number
  totalArrivals: number
  totalCompleted: number
  endBacklog: number
  peakBacklog: number
  utilizationPct: number
  avgWaitMinutes: number
  slaCompliancePct: number
  bottleneck: 'balanced' | 'staffing' | 'lanes' | 'handle-time'
  hours: readonly HourlyPoint[]
}

export const OPS_BASELINE: OpsParams = {
  demandPerDay: 180,
  lanes: 3,
  minutesPerCase: 11,
  staff: 5,
}

export const OPS_PRESETS: Record<'baseline' | 'spike' | 'streamlined', OpsParams> = {
  baseline: OPS_BASELINE,
  spike: { demandPerDay: 255, lanes: 3, minutesPerCase: 11, staff: 5 },
  streamlined: { demandPerDay: 255, lanes: 4, minutesPerCase: 8, staff: 6 },
}

export const OPS_BOUNDS = {
  demandPerDay: { min: 80, max: 320, step: 5 },
  lanes: { min: 1, max: 6, step: 1 },
  minutesPerCase: { min: 4, max: 24, step: 1 },
  staff: { min: 2, max: 10, step: 1 },
} as const

/** Fixed deterministic arrival weights across an 8-hour service shift (sum = 1.00). */
const SHIFT_HOURS = [
  { label: '09:00', weight: 0.09 },
  { label: '10:00', weight: 0.14 },
  { label: '11:00', weight: 0.17 },
  { label: '12:00', weight: 0.16 },
  { label: '13:00', weight: 0.11 },
  { label: '14:00', weight: 0.13 },
  { label: '15:00', weight: 0.12 },
  { label: '16:00', weight: 0.08 },
] as const

const SLA_TARGET_MINUTES = 20

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function simulateOperations(raw: OpsParams): OpsOutcome {
  const params: OpsParams = {
    demandPerDay: Math.round(clamp(raw.demandPerDay, OPS_BOUNDS.demandPerDay.min, OPS_BOUNDS.demandPerDay.max)),
    lanes: Math.round(clamp(raw.lanes, OPS_BOUNDS.lanes.min, OPS_BOUNDS.lanes.max)),
    minutesPerCase: Math.round(clamp(raw.minutesPerCase, OPS_BOUNDS.minutesPerCase.min, OPS_BOUNDS.minutesPerCase.max)),
    staff: Math.round(clamp(raw.staff, OPS_BOUNDS.staff.min, OPS_BOUNDS.staff.max)),
  }

  // Each active lane can host up to 2 staff concurrently; effective parallel capacity is the tighter constraint.
  const laneServerCap = params.lanes * 2
  const effectiveServers = Math.max(1, Math.min(params.staff, laneServerCap))
  const hourlyCapacity = (effectiveServers * 60) / params.minutesPerCase
  const shiftCapacity = hourlyCapacity * SHIFT_HOURS.length

  let backlog = 0
  let totalArrivals = 0
  let totalCompleted = 0
  let peakBacklog = 0
  let weightedWaitSum = 0
  let slaMetCases = 0

  const hours: HourlyPoint[] = SHIFT_HOURS.map(({ label, weight }) => {
    const arrivals = Math.round(params.demandPerDay * weight)
    const availableWork = backlog + arrivals
    const completed = Math.min(availableWork, hourlyCapacity)
    const nextBacklog = Math.max(0, availableWork - completed)
    const avgQueue = (backlog + nextBacklog) / 2
    // Little's Law approximation for average waiting time plus handling overhead when approaching saturation.
    const rawWait = hourlyCapacity > 0 ? (avgQueue / hourlyCapacity) * 60 : 60
    const loadRatio = arrivals / Math.max(1, hourlyCapacity)
    const congestionPenalty = loadRatio > 0.85 ? (loadRatio - 0.85) * params.minutesPerCase * 1.4 : 0
    const avgWaitMinutes = Math.round((rawWait + congestionPenalty) * 10) / 10

    const slaRatio = avgWaitMinutes <= SLA_TARGET_MINUTES
      ? clamp(1 - (avgWaitMinutes / SLA_TARGET_MINUTES) * 0.12, 0.85, 1)
      : clamp(SLA_TARGET_MINUTES / Math.max(SLA_TARGET_MINUTES + 1, avgWaitMinutes * 1.15), 0.15, 0.84)

    totalArrivals += arrivals
    totalCompleted += completed
    peakBacklog = Math.max(peakBacklog, nextBacklog)
    weightedWaitSum += avgWaitMinutes * arrivals
    slaMetCases += arrivals * slaRatio
    backlog = nextBacklog

    const status: HourlyPoint['status'] =
      avgWaitMinutes > SLA_TARGET_MINUTES || nextBacklog >= Math.max(8, hourlyCapacity * 0.45)
        ? 'breached'
        : avgWaitMinutes > SLA_TARGET_MINUTES * 0.6 || loadRatio > 0.88
          ? 'strained'
          : 'healthy'

    return {
      hour: label,
      arrivals,
      capacity: Math.round(hourlyCapacity * 10) / 10,
      completed: Math.round(completed * 10) / 10,
      backlog: Math.round(nextBacklog * 10) / 10,
      avgWaitMinutes,
      status,
    }
  })

  const utilizationPct = Math.round(clamp((totalCompleted / Math.max(1, shiftCapacity)) * 100, 0, 100))
  const avgWaitMinutes = totalArrivals > 0 ? Math.round((weightedWaitSum / totalArrivals) * 10) / 10 : 0
  const slaCompliancePct = totalArrivals > 0 ? Math.round(clamp((slaMetCases / totalArrivals) * 100, 0, 100)) : 100

  let bottleneck: OpsOutcome['bottleneck'] = 'balanced'
  if (backlog > 2 || avgWaitMinutes > SLA_TARGET_MINUTES * 0.75) {
    if (params.staff > laneServerCap) bottleneck = 'lanes'
    else if (params.minutesPerCase >= 14) bottleneck = 'handle-time'
    else bottleneck = 'staffing'
  }

  return {
    params,
    effectiveServers,
    hourlyCapacity: Math.round(hourlyCapacity * 10) / 10,
    shiftCapacity: Math.round(shiftCapacity),
    totalArrivals,
    totalCompleted: Math.round(totalCompleted),
    endBacklog: Math.round(backlog),
    peakBacklog: Math.round(peakBacklog),
    utilizationPct,
    avgWaitMinutes,
    slaCompliancePct,
    bottleneck,
    hours,
  }
}
