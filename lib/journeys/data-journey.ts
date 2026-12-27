/**
 * Data Journey: nine synthetic sales pass through a real, deterministic
 * pipeline. Nothing here is animation data. Every figure on the page is
 * calculated by these functions, and tests/playwright/journeys.spec.ts checks them.
 */
export const DATA_STAGES = ['sources', 'ingestion', 'transformation', 'checks', 'storage', 'use'] as const
export type DataStage = (typeof DATA_STAGES)[number]

export type Source = 'shop' | 'till' | 'sheet'
export type RawRecord = { key: string; source: Source; raw: string }
export type Store = 'Madrid' | 'Valencia'

/** Exactly what each source would hand over, with its own format for dates, names and money. */
export const RAW_RECORDS: readonly RawRecord[] = [
  { key: 'A-101', source: 'shop', raw: 'A-101,2026-11-03,Madrid,120.00' },
  { key: 'A-102', source: 'shop', raw: 'A-102,2026-11-03,Valencia,80.00' },
  { key: 'A-103', source: 'shop', raw: 'A-103,2026-11-04,Madrid,60.00' },
  { key: 'T-07', source: 'till', raw: '{"ticket":"T-07","day":"03/11/2026","shop":"MADRID ","cents":9000}' },
  { key: 'T-08', source: 'till', raw: '{"ticket":"T-08","day":"04/11/2026","shop":"valencia","cents":4500}' },
  { key: 'T-08b', source: 'till', raw: '{"ticket":"T-08","day":"04/11/2026","shop":"valencia","cents":4500}' },
  { key: 'H-12', source: 'sheet', raw: 'H-12; 4 nov 2026; Valencia; 70,00 €' },
  { key: 'H-13', source: 'sheet', raw: 'H-13; 4 nov 2026; ; 55,00 €' },
  { key: 'H-14', source: 'sheet', raw: 'H-14; 5 nov 2026; Madrid; 7000,00 €' },
]

export type Sale = { id: string; date: string; store: string | null; amount: number }

const MONTHS: Record<string, string> = { nov: '11' }
const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()

/** One agreed form: ISO dates, trimmed store names, euros as numbers. A missing store stays missing. */
export function transform({ source, raw }: RawRecord): Sale {
  if (source === 'shop') {
    const [id, date, store, amount] = raw.split(',')
    return { id, date, store, amount: Number(amount) }
  }
  if (source === 'till') {
    const { ticket, day, shop, cents } = JSON.parse(raw) as { ticket: string; day: string; shop: string; cents: number }
    const [d, m, y] = day.split('/')
    return { id: ticket, date: `${y}-${m}-${d}`, store: titleCase(shop.trim()), amount: cents / 100 }
  }
  const [id, day, store, amount] = raw.split(';').map((value) => value.trim())
  const [d, m, y] = day.split(' ')
  return { id, date: `${y}-${MONTHS[m]}-${d.padStart(2, '0')}`, store: store || null, amount: Number(amount.replace(' €', '').replace(',', '.')) }
}

/** FNV-1a. Two identical deliveries have the same fingerprint, whatever they are called. */
export function fingerprint(text: string): string {
  let hash = 0x811c9dc5
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193) >>> 0
  return hash.toString(16).padStart(8, '0')
}

export const AMOUNT_LIMIT = 2000
export const RULES = ['unique', 'store', 'amount'] as const
export type Rule = (typeof RULES)[number]
export type Verdict = 'accepted' | 'duplicate' | 'held'

export type ProcessedRecord = RawRecord & {
  fingerprint: string
  sale: Sale
  rules: Record<Rule, boolean>
  verdict: Verdict
}

export function process(records: readonly RawRecord[] = RAW_RECORDS): readonly ProcessedRecord[] {
  const seen = new Set<string>()
  return records.map((record) => {
    const mark = fingerprint(record.raw)
    const sale = transform(record)
    const rules = { unique: !seen.has(mark), store: sale.store !== null, amount: sale.amount > 0 && sale.amount <= AMOUNT_LIMIT }
    seen.add(mark)
    const verdict: Verdict = !rules.unique ? 'duplicate' : rules.store && rules.amount ? 'accepted' : 'held'
    return { ...record, fingerprint: mark, sale, rules, verdict }
  })
}

export type Report = {
  /** Sum per store, and `null` for sales without one. */
  totals: { store: string | null; amount: number; records: readonly string[] }[]
  total: number
  /** Every delivery is accounted for: received = accepted + duplicate + held. */
  received: number
  accepted: number
  duplicate: number
  held: number
  heldAmount: number
  /** Difference between the first store and the second. */
  gap: number
}

/** `checked: false` shows what the same report says when nobody looks at the records first. */
export function report(records: readonly ProcessedRecord[], checked: boolean): Report {
  const used = checked ? records.filter(({ verdict }) => verdict === 'accepted') : records
  const sum = (list: readonly ProcessedRecord[]) => list.reduce((total, { sale }) => total + sale.amount, 0)
  const totals = (['Madrid', 'Valencia', null] as const)
    .map((store) => {
      const list = used.filter(({ sale }) => sale.store === store)
      return { store, amount: sum(list), records: list.map(({ key }) => key) }
    })
    .filter(({ records: list }) => list.length > 0)
  const count = (verdict: Verdict) => records.filter((record) => record.verdict === verdict).length
  return {
    totals, total: sum(used), received: records.length,
    accepted: count('accepted'), duplicate: count('duplicate'), held: count('held'),
    heldAmount: sum(records.filter(({ verdict }) => verdict === 'held')),
    gap: totals[0].amount - totals[1].amount,
  }
}
