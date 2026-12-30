'use client'

import { type CSSProperties, useMemo, useState } from 'react'
import { journeys } from '@/data/journeys'
import { DATA_STAGES, RULES, type DataStage, type ProcessedRecord, process, report } from '@/lib/journeys/data-journey'
import { type Locale, localizePath } from '@/lib/i18n'
import { Proof, StepControls } from './JourneyShell'
import styles from './Journeys.module.css'

const RECORDS = process()
const SOURCES = ['shop', 'till', 'sheet'] as const

/** The part of the structure that does this work. */
const PART: Record<DataStage, string> = {
  sources: 'part-data-sources', ingestion: 'part-data-sources', transformation: 'part-data-transformation',
  checks: 'part-data-checks', storage: 'part-data-storage', use: 'part-decision-metrics',
}

type Box = { x: number; y: number; w: number; h: number; faded?: boolean }
type Label = { x: number; y: number; w: number; text: string }

const ROW = 8.6
const euros = (locale: Locale) => {
  const format = new Intl.NumberFormat(locale === 'es' ? 'es-ES' : 'en-GB', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, useGrouping: 'always' })
  return (value: number) => format.format(value)
}

/** Where each sale stands on the board, in per cent. The same nine blocks form every picture. */
function layout(stage: DataStage, checked: boolean): Map<string, Box> {
  const place = new Map<string, Box>()
  const used = (record: ProcessedRecord) => !checked || record.verdict === 'accepted'
  const aside = RECORDS.filter((record) => !used(record))
  RECORDS.forEach((record, index) => {
    const column = SOURCES.indexOf(record.source)
    if (stage === 'sources') place.set(record.key, { x: 2 + column * 33, y: 16 + (index % 3) * 26 + column * 3, w: 29, h: 17 })
    else if (stage === 'ingestion') place.set(record.key, { x: 2 + index * 10.75, y: 26 + (index % 2) * 5, w: 9.9, h: 46 })
    else if (stage === 'transformation') place.set(record.key, { x: 6, y: 13 + index * (ROW + 0.8), w: 88, h: ROW })
  })
  if (place.size) return place

  // From here on, what failed a rule stands on the right.
  aside.forEach((record, index) => place.set(record.key, { x: 72, y: 14 + index * 13, w: 26, h: 11 }))
  if (stage === 'checks') {
    RECORDS.filter(used).forEach((record, index) => place.set(record.key, { x: 2, y: 13 + index * (ROW + 0.8), w: aside.length ? 64 : 96, h: ROW }))
    return place
  }
  const { totals } = report(RECORDS, checked)
  const highest = Math.max(...totals.map(({ amount }) => amount))
  totals.forEach(({ records }, column) => {
    let floor = 88
    records.forEach((key, index) => {
      if (stage === 'storage') {
        place.set(key, { x: 2 + column * (totals.length > 2 ? 33 : 34), y: 14 + index * 13, w: 30, h: 11 })
        return
      }
      const { sale } = RECORDS.find((record) => record.key === key)!
      const h = Math.max((sale.amount / highest) * 74, 0.6)
      floor -= h
      place.set(key, { x: 8 + column * (totals.length > 2 ? 30 : 31), y: floor, w: 22, h: Math.max(h - 0.5, 0.4) })
    })
  })
  return place
}

export default function DataJourney({ locale, embedded = false }: { locale: Locale; embedded?: boolean }) {
  const c = journeys[locale]
  const t = c.data
  const money = euros(locale)
  const [step, setStep] = useState(0)
  const [followed, setFollowed] = useState('H-14')
  const [skip, setSkip] = useState(false)
  const stage = DATA_STAGES[step]
  const judged = step >= DATA_STAGES.indexOf('checks')
  const checked = !(skip && judged)
  const boxes = useMemo(() => layout(stage, checked), [stage, checked])
  const summary = report(RECORDS, checked)
  const record = RECORDS.find(({ key }) => key === followed)!
  const text = t.stages[stage]

  const labels: Label[] = []
  if (stage === 'sources') SOURCES.forEach((source, index) => labels.push({ x: 2 + index * 33, y: 4 + index * 3, w: 30, text: t.sources[source] }))
  if (stage === 'transformation') labels.push({ x: 6, y: 4, w: 88, text: '' })
  if (judged && checked) labels.push({ x: 72, y: 5, w: 27, text: `${t.held} / ${t.duplicates}` })
  if (stage === 'storage') summary.totals.forEach(({ store }, index) => labels.push({ x: 2 + index * (summary.totals.length > 2 ? 33 : 34), y: 5, w: 30, text: store ?? t.withoutStore }))
  if (stage === 'use') summary.totals.forEach(({ store, amount }, index) => labels.push({ x: 8 + index * (summary.totals.length > 2 ? 30 : 31), y: 90, w: 28, text: `${store ?? t.withoutStore}, ${money(amount)}` }))

  const rows = stage === 'transformation' || stage === 'checks'
  const { sale } = record
  const store = sale.store ?? t.missing

  return (
    <section id="data-journey" className={styles.journey} aria-labelledby="data-journey-title" data-stage={stage}>
      <header>
        <h3 id="data-journey-title">{t.title}</h3>
        <p>{t.question}</p>
      </header>

      <ol className={styles.steps}>
        {DATA_STAGES.map((id, index) => (
          <li key={id}>
            <button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}>{t.stages[id].name}</button>
          </li>
        ))}
      </ol>

      <div className={styles.bench}>
        <div className={styles.board} role="group" aria-label={t.board} data-stage={stage} data-unchecked={!checked}>
          {labels.map((label, index) => label.text
            ? <span key={`${stage}-${index}`} className={styles.boardLabel} style={{ '--x': label.x, '--y': label.y, '--w': label.w } as CSSProperties}>{label.text}</span>
            : <span key="columns" className={`${styles.boardLabel} ${styles.columns}`} style={{ '--x': label.x, '--y': label.y, '--w': label.w } as CSSProperties}><span>{t.fields.id}</span><span>{t.fields.date}</span><span>{t.fields.store}</span><span>{t.fields.amount}</span></span>)}
          {RECORDS.map((item) => {
            const box = boxes.get(item.key)!
            const aside = judged && checked && item.verdict !== 'accepted'
            const bad = judged && !checked && item.verdict !== 'accepted'
            return (
              <button
                key={item.key}
                type="button"
                className={styles.tile}
                data-source={item.source}
                data-verdict={aside || bad ? item.verdict : judged ? 'accepted' : undefined}
                data-form={stage === 'sources' ? 'raw' : stage === 'ingestion' ? 'stored' : stage === 'use' && !aside ? 'bar' : rows && !aside ? 'row' : 'cell'}
                aria-pressed={item.key === followed}
                aria-label={`${t.record} ${item.key}, ${t.sources[item.source]}${judged ? `, ${t.verdicts[item.verdict]}` : ''}`}
                onClick={() => setFollowed(item.key)}
                style={{ '--x': box.x, '--y': box.y, '--w': box.w, '--h': box.h } as CSSProperties}
              >
                {stage === 'sources' ? <span className={styles.rawText}>{item.raw}</span>
                  : stage === 'ingestion' ? <><span>{item.sale.id}</span><span className={styles.mark}>{item.fingerprint}</span></>
                    : rows && !aside ? <><span>{item.sale.id}</span><span>{item.sale.date}</span><span data-missing={!item.sale.store}>{item.sale.store ?? t.missing}</span><span>{money(item.sale.amount)}</span></>
                      : stage === 'use' && !aside && box.h < 5 ? null
                        : <><span>{item.sale.id}</span><span>{money(item.sale.amount)}</span></>}
              </button>
            )
          })}
        </div>

        <div className={styles.inspector} aria-live="polite">
          <h4>{text.title}</h4>
          <p>{text.body}</p>
          <dl className={styles.fields}>
            <div><dt>{t.follow}</dt><dd>{record.key}, {t.sources[record.source]}</dd></div>
            {step <= 2 && <div><dt>{t.raw}</dt><dd className={styles.code}>{record.raw}</dd></div>}
            {step === 1 && <div><dt>{t.fields.fingerprint}</dt><dd className={styles.code}>{record.fingerprint}</dd></div>}
            {step === 2 && (['date', 'store', 'amount'] as const).map((field) => (
              <div key={field}><dt>{t.fields[field]}</dt><dd>{field === 'date' ? sale.date : field === 'store' ? store : money(sale.amount)}</dd></div>
            ))}
            {step >= 3 && RULES.map((rule) => stage === 'checks' && (
              <div key={rule} data-result={record.rules[rule] ? 'pass' : 'fail'}><dt>{t.rules[rule]}</dt><dd>{record.rules[rule] ? t.pass : t.fail}</dd></div>
            ))}
            {step >= 3 && <div data-result={record.verdict === 'accepted' ? 'pass' : 'fail'}><dt>{t.verdicts[record.verdict]}</dt><dd>{checked || record.verdict === 'accepted' ? t.verdictNotes[record.verdict] : t.skipped}</dd></div>}
          </dl>
          {stage === 'use' && (
            <blockquote data-unchecked={!checked}>
              <p>{checked ? t.reading(money(summary.gap), summary.held, money(summary.heldAmount)) : t.readingUnchecked(money(summary.gap))}</p>
              <footer>{t.readingNote}</footer>
            </blockquote>
          )}
          {judged && (
            <>
              <p className={styles.accounting}>{t.accounting(summary)}</p>
              <label className={styles.toggle}>
                <input type="checkbox" checked={skip} onChange={(event) => setSkip(event.target.checked)} />
                <span>{t.skip}. {t.skipNote}</span>
              </label>
            </>
          )}
          <StepControls locale={locale} onPrevious={step > 0 ? () => setStep(step - 1) : undefined} onNext={step < DATA_STAGES.length - 1 ? () => setStep(step + 1) : undefined}>
            <a href={embedded ? `${localizePath('/', locale)}#${PART[stage]}` : `#${PART[stage]}`}>{c.inStructure}</a>
          </StepControls>
        </div>
      </div>

      <div className={styles.after}>
        <details className={styles.transcript}>
          <summary>{c.asText}</summary>
          <ol>{DATA_STAGES.map((id) => <li key={id}><strong>{t.stages[id].title}.</strong> {t.stages[id].body}</li>)}</ol>
          <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={t.board}>
            <table>
              <thead><tr><th scope="col">{t.fields.id}</th><th scope="col">{t.fields.source}</th><th scope="col">{t.fields.date}</th><th scope="col">{t.fields.store}</th><th scope="col">{t.fields.amount}</th><th scope="col">{t.stages.checks.name}</th></tr></thead>
              <tbody>
                {RECORDS.map((item) => (
                  <tr key={item.key}><th scope="row">{item.key}</th><td>{t.sources[item.source]}</td><td>{item.sale.date}</td><td>{item.sale.store ?? t.missing}</td><td>{money(item.sale.amount)}</td><td>{t.verdicts[item.verdict]}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>{t.accounting(report(RECORDS, true))}. {t.reading(money(report(RECORDS, true).gap), report(RECORDS, true).held, money(report(RECORDS, true).heldAmount))}</p>
        </details>
        {!embedded && <Proof locale={locale} items={[{ system: 'cortex-aion', text: t.proof, limit: t.limit }]} />}
      </div>
    </section>
  )
}
