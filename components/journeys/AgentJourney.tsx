'use client'

import { type ReactNode, useState } from 'react'
import { journeys } from '@/data/journeys'
import {
  AGENT_STEPS,
  CHECKS,
  RECORDINGS,
  type AgentStep,
  type Lane,
  type Ledger,
  firstDivergence,
  runAgent,
  writeRefund,
} from '@/lib/journeys/agent-journey'
import type { Locale } from '@/lib/i18n'
import { Proof, StepControls } from './JourneyShell'
import styles from './Journeys.module.css'

const RUNS = { recorded: runAgent('recorded'), corrected: runAgent('corrected') } as const
const LANES = ['recorded', 'corrected'] as const
const DIVERGENCE = firstDivergence(RUNS.recorded.steps, RUNS.corrected.steps)

const PART: Record<AgentStep, string> = {
  objective: 'part-agents-coordinator', context: 'part-agents-coordinator', order: 'part-agents-tools', refunds: 'part-agents-tools',
  draft: 'part-agents-specialists', validation: 'part-reliability-evaluation', approval: 'part-automation-approval', action: 'part-automation-action',
}

type Decision = 'pending' | 'approved' | 'rejected'

export default function AgentJourney({ locale }: { locale: Locale }) {
  const c = journeys[locale]
  const t = c.agent
  const money = (value: number) => new Intl.NumberFormat(locale === 'es' ? 'es-ES' : 'en-GB', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 }).format(value)
  const [lane, setLane] = useState<Lane>('recorded')
  const [index, setIndex] = useState(0)
  const [repeats, setRepeats] = useState(0)
  const [decision, setDecision] = useState<Decision>('pending')
  const [ledger, setLedger] = useState<Ledger>(new Map())
  const [attempt, setAttempt] = useState<{ key: string; written: boolean } | null>(null)
  /** The corrected run appears once the visitor has asked for it. */
  const [corrected, setCorrected] = useState(false)

  const run = RUNS[lane]
  const step = run.steps[index]
  const text = t.steps[step]
  const last = index === run.steps.length - 1

  const visit = (nextLane: Lane, nextStep: AgentStep) => {
    setLane(nextLane)
    setIndex(RUNS[nextLane].steps.indexOf(nextStep))
  }
  const correct = () => { setCorrected(true); visit('corrected', 'refunds') }
  const write = () => {
    const result = writeRefund(ledger, run.draft)
    setLedger(result.ledger)
    setAttempt({ key: result.key, written: result.written })
  }
  const approve = () => { setDecision('approved'); setIndex(index + 1); write() }
  const restart = () => {
    setLane('recorded'); setIndex(0); setRepeats(0); setDecision('pending'); setLedger(new Map()); setAttempt(null); setCorrected(false)
  }

  const content: Record<AgentStep, ReactNode> = {
    objective: <blockquote><p>{t.request}</p></blockquote>,
    context: <><blockquote><p>{t.request}</p></blockquote><p>{t.policy}</p></>,
    order: <dl className={styles.fields}><div><dt>{t.recorded}</dt><dd className={styles.code}>{JSON.stringify(RECORDINGS.getOrder)}</dd></div></dl>,
    refunds: <><p>{t.change}</p><dl className={styles.fields}><div><dt>{t.recorded}</dt><dd className={styles.code}>{JSON.stringify(RECORDINGS.getRefunds)}</dd></div></dl></>,
    draft: (
      <>
        <blockquote><p>{t.draft(money(run.draft.amount))}</p></blockquote>
        <dl className={styles.fields}><div><dt>{t.evidence}</dt><dd className={styles.code}>{run.draft.evidence.join(', ')}</dd></div></dl>
      </>
    ),
    validation: (
      <>
        <dl className={styles.fields}>
          {CHECKS.map((check) => (
            <div key={check} data-result={run.checks[check] ? 'pass' : 'fail'}><dt>{t.checks[check]}</dt><dd>{run.checks[check] ? c.data.pass : c.data.fail}</dd></div>
          ))}
        </dl>
        <p className={styles.accounting}>{t.score(run.passed, CHECKS.length)}</p>
        {!run.valid && (
          <>
            <p>{t.stopped}</p>
            <div className={styles.choices}>
              <button type="button" className="ui-button ui-button--primary" onClick={correct}>{t.correct}</button>
              <button type="button" className="ui-button" onClick={() => setRepeats((value) => value + 1)}>{t.repeat}</button>
            </div>
            {/* Runs again on every click. The mark is calculated from the result, not stored. */}
            {repeats > 0 && <p className={styles.accounting}>{t.repeated(repeats, runAgent('recorded').mark)}</p>}
          </>
        )}
      </>
    ),
    approval: (
      <>
        <p className={styles.accounting}>{decision === 'rejected' ? t.rejected : t.waiting(money(run.draft.amount))}</p>
        <div className={styles.choices}>
          <button type="button" className="ui-button ui-button--primary" onClick={approve}>{t.approve}</button>
          <button type="button" className="ui-button" onClick={() => setDecision('rejected')}>{t.reject}</button>
        </div>
      </>
    ),
    action: decision === 'approved' && attempt
      ? (
        <>
          <p className={styles.accounting}>{attempt.written ? t.written(attempt.key) : t.unchanged(attempt.key)}</p>
          <div className={styles.choices}>
            <button type="button" className="ui-button" onClick={write}>{t.again}</button>
            <button type="button" className="ui-button" onClick={restart}>{t.restart}</button>
          </div>
        </>
      )
      : <p className={styles.accounting}>{t.needsApproval}</p>,
  }

  const stateOf = (of: Lane, id: AgentStep) => {
    if (of === 'recorded' && id === 'validation') return 'fault'
    if (of === 'corrected' && (id === 'validation' || (id === 'approval' && decision === 'approved') || (id === 'action' && attempt))) return 'signal'
    return undefined
  }

  return (
    <section id="agent-journey" className={styles.journey} aria-labelledby="agent-journey-title" data-lane={lane} data-step={step}>
      <header>
        <h3 id="agent-journey-title">{t.title}</h3>
        <p>{t.question}</p>
      </header>

      <div className={styles.bench}>
        <div className={styles.traces} data-corrected={corrected}>
          {LANES.map((of) => (
            <div key={of} className={styles.trace} data-lane={of} aria-hidden={of === 'corrected' && !corrected ? true : undefined}>
              <h4 id={`lane-${of}`}>{t.lanes[of]}</h4>
              <ol aria-labelledby={`lane-${of}`}>
                {RUNS[of].steps.map((id, position) => (
                  <li key={id} style={{ gridRow: AGENT_STEPS.indexOf(id) + 1 }} data-state={stateOf(of, id)} data-shared={position < DIVERGENCE}>
                    <button type="button" disabled={of === 'corrected' && !corrected} aria-current={of === lane && id === step ? 'step' : undefined} onClick={() => visit(of, id)}>{t.steps[id].name}</button>
                    {of === 'corrected' && corrected && position === DIVERGENCE && <span className={styles.divergence}>{t.divergence}</span>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <div className={styles.inspector} aria-live="polite">
          <h4>{text.title}</h4>
          <p>{text.body}</p>
          {content[step]}
          <StepControls
            locale={locale}
            onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
            onNext={last || (step === 'approval' && decision !== 'approved') ? undefined : () => setIndex(index + 1)}
          >
            <a href={`#${PART[step]}`}>{c.inStructure}</a>
          </StepControls>
        </div>
      </div>

      <div className={styles.after}>
        <details className={styles.transcript}>
          <summary>{c.asText}</summary>
          <p>{t.request} {t.policy}</p>
          {LANES.map((of) => (
            <div key={of}>
              <h4>{t.lanes[of]}</h4>
              <ol>{RUNS[of].steps.map((id) => <li key={id}><strong>{t.steps[id].name}.</strong> {t.steps[id].body}{id === 'draft' && ` ${t.draft(money(RUNS[of].draft.amount))}.`}{id === 'validation' && ` ${t.score(RUNS[of].passed, CHECKS.length)}.`}</li>)}</ol>
            </div>
          ))}
          <p>{t.stopped} {t.change}</p>
        </details>
        <Proof locale={locale} items={t.proofs} />
      </div>
    </section>
  )
}
