import { fingerprint } from './data-journey'

/**
 * Agent Execution Journey: one synthetic refund request, handled twice.
 *
 * There is no model here. The agent's choices are a written plan and the tools
 * answer from recordings, so the failure repeats exactly. That is the point:
 * a failure that can be repeated can be fixed and tested.
 */
export const AGENT_STEPS = ['objective', 'context', 'order', 'refunds', 'draft', 'validation', 'approval', 'action'] as const
export type AgentStep = (typeof AGENT_STEPS)[number]
export type Lane = 'recorded' | 'corrected'

export const REQUEST = { order: 'O-2188', customer: 'C-31' } as const

/** Recorded answers. Both runs read the same ones. */
export const RECORDINGS = {
  getOrder: { order: 'O-2188', status: 'delivered', paid: 84, currency: 'EUR' },
  getRefunds: { order: 'O-2188', refunds: [{ id: 'R-501', amount: 30 }] },
} as const

export const APPROVAL_FROM = 50

/** The only difference between the runs. */
export const PLANS: Record<Lane, readonly AgentStep[]> = {
  recorded: ['objective', 'context', 'order', 'draft', 'validation'],
  corrected: ['objective', 'context', 'order', 'refunds', 'draft', 'validation', 'approval', 'action'],
}

export const CHECKS = ['delivered', 'currency', 'evidence', 'remaining'] as const
export type Check = (typeof CHECKS)[number]

export type AgentRun = {
  lane: Lane
  steps: readonly AgentStep[]
  draft: { order: string; amount: number; currency: string; evidence: readonly string[] }
  checks: Record<Check, boolean>
  passed: number
  valid: boolean
  needsApproval: boolean
  /** Same plan and same recordings give the same mark. */
  mark: string
}

export function runAgent(lane: Lane): AgentRun {
  const steps = PLANS[lane]
  const { getOrder, getRefunds } = RECORDINGS
  const refunded = getRefunds.refunds.reduce((sum, { amount }) => sum + amount, 0)
  const knowsRefunds = steps.includes('refunds')
  // The agent can only subtract what it has looked up.
  const draft = {
    order: getOrder.order, amount: getOrder.paid - (knowsRefunds ? refunded : 0), currency: getOrder.currency,
    evidence: knowsRefunds ? ['getOrder', 'getRefunds'] : ['getOrder'],
  }
  // The checks do not trust the draft. They read the records again.
  const checks = {
    delivered: getOrder.status === 'delivered',
    currency: draft.currency === getOrder.currency,
    evidence: ['getOrder', 'getRefunds'].every((source) => draft.evidence.includes(source)),
    remaining: draft.amount <= getOrder.paid - refunded,
  }
  const passed = CHECKS.filter((check) => checks[check]).length
  return {
    lane, steps, draft, checks, passed, valid: passed === CHECKS.length,
    needsApproval: draft.amount >= APPROVAL_FROM,
    mark: fingerprint(JSON.stringify({ steps, draft, checks })),
  }
}

/** First step where the two plans differ. */
export function firstDivergence(a: readonly AgentStep[], b: readonly AgentStep[]): number {
  const index = a.findIndex((step, position) => step !== b[position])
  return index < 0 ? Math.min(a.length, b.length) : index
}

export type Ledger = ReadonlyMap<string, number>

/** Writes a refund once. The key comes from the approved content, so a repeated request changes nothing. */
export function writeRefund(ledger: Ledger, { order, amount }: { order: string; amount: number }) {
  const key = fingerprint(`${order}:${amount}`)
  if (ledger.has(key)) return { key, ledger, written: false }
  return { key, ledger: new Map([...ledger, [key, amount]]), written: true }
}
