'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { opsSimulationCopy } from '@/data/ops-simulation'
import {
  OPS_BASELINE,
  OPS_BOUNDS,
  OPS_PRESETS,
  type OpsParams,
  simulateOperations,
} from '@/lib/journeys/ops-simulation'
import { type Locale, localizePath } from '@/lib/i18n'
import { trackPortfolioEvent } from '@/lib/analytics'
import { Proof } from './JourneyShell'
import styles from './OpsSimulation.module.css'

const BASELINE_OUTCOME = simulateOperations(OPS_BASELINE)

function formatDelta(delta: number, suffix = '', invertGood = false) {
  if (Math.abs(delta) < 0.05) return null
  const rounded = Number.isInteger(delta) ? delta : Math.round(delta * 10) / 10
  const sign = rounded > 0 ? '+' : ''
  const favorable = invertGood ? rounded < 0 : rounded > 0
  return { text: `${sign}${rounded}${suffix}`, tone: favorable ? 'signal' : 'fault' }
}

type OpsSimulationProps = {
  locale: Locale
  /** Hide the internal link to the OpsTwin case study when already embedded inside it. */
  embedded?: boolean
}

export default function OpsSimulation({ locale, embedded = false }: OpsSimulationProps) {
  const c = opsSimulationCopy[locale]
  const [params, setParams] = useState<OpsParams>(OPS_BASELINE)

  const outcome = useMemo(() => simulateOperations(params), [params])
  const maxBar = useMemo(
    () => Math.max(30, ...outcome.hours.map((h) => Math.max(h.arrivals, h.capacity, h.backlog))),
    [outcome.hours],
  )

  const isBaseline =
    params.demandPerDay === OPS_BASELINE.demandPerDay &&
    params.lanes === OPS_BASELINE.lanes &&
    params.minutesPerCase === OPS_BASELINE.minutesPerCase &&
    params.staff === OPS_BASELINE.staff

  const update = <K extends keyof OpsParams>(key: K, value: number) => {
    setParams((current) => ({ ...current, [key]: value }))
    trackPortfolioEvent('simulation_interact', { target: key, locale })
  }

  const metricRows = [
    {
      label: c.metrics.completed,
      value: `${outcome.totalCompleted} / ${outcome.totalArrivals}`,
      delta: formatDelta(outcome.totalCompleted - BASELINE_OUTCOME.totalCompleted),
    },
    {
      label: c.metrics.avgWait,
      value: `${outcome.avgWaitMinutes} ${c.minutesUnit}`,
      delta: formatDelta(outcome.avgWaitMinutes - BASELINE_OUTCOME.avgWaitMinutes, ` ${c.minutesUnit}`, true),
    },
    {
      label: c.metrics.sla,
      value: `${outcome.slaCompliancePct}%`,
      delta: formatDelta(outcome.slaCompliancePct - BASELINE_OUTCOME.slaCompliancePct, '%'),
    },
    {
      label: c.metrics.endBacklog,
      value: `${outcome.endBacklog}`,
      delta: formatDelta(outcome.endBacklog - BASELINE_OUTCOME.endBacklog, '', true),
    },
    {
      label: c.metrics.utilization,
      value: `${outcome.utilizationPct}%`,
      delta: null,
    },
  ]

  return (
    <article id="ops-simulation" className={styles.simulation} aria-labelledby="ops-simulation-title" data-ops-simulation>
      <header className={styles.header}>
        <div>
          <h3 id="ops-simulation-title">{c.title}</h3>
          <p className={styles.question}>{c.question}</p>
          <p className={styles.premise}>{c.premise}</p>
        </div>
        <div className={styles.presets} role="group" aria-label={c.presetsLabel}>
          {(['baseline', 'spike', 'streamlined'] as const).map((key) => {
            const preset = OPS_PRESETS[key]
            const active =
              params.demandPerDay === preset.demandPerDay &&
              params.lanes === preset.lanes &&
              params.minutesPerCase === preset.minutesPerCase &&
              params.staff === preset.staff
            return (
              <button
                key={key}
                type="button"
                className={styles.presetButton}
                aria-pressed={active}
                onClick={() => setParams(preset)}
              >
                {c.presets[key]}
              </button>
            )
          })}
        </div>
      </header>

      <div className={styles.grid}>
        <div className={styles.controlsPanel}>
          <div className={styles.panelTop}>
            <h4>{c.controlsTitle}</h4>
            <button
              type="button"
              className={styles.resetButton}
              disabled={isBaseline}
              onClick={() => setParams(OPS_BASELINE)}
            >
              {c.reset}
            </button>
          </div>

          <div className={styles.sliders}>
            {(['demandPerDay', 'lanes', 'minutesPerCase', 'staff'] as const).map((key) => {
              const bound = OPS_BOUNDS[key]
              const field = c.controls[key]
              const inputId = `ops-control-${key}`
              return (
                <div key={key} className={styles.sliderField}>
                  <div className={styles.sliderLabelRow}>
                    <label htmlFor={inputId}>{field.label}</label>
                    <output htmlFor={inputId} className={styles.sliderValue}>
                      {params[key]} <span>{field.unit}</span>
                    </output>
                  </div>
                  <input
                    id={inputId}
                    type="range"
                    min={bound.min}
                    max={bound.max}
                    step={bound.step}
                    value={params[key]}
                    onChange={(event) => update(key, Number(event.target.value))}
                  />
                </div>
              )
            })}
          </div>

          <p className={styles.bottleneck} data-state={outcome.bottleneck === 'balanced' ? 'signal' : 'fault'}>
            {c.bottlenecks[outcome.bottleneck]}
          </p>
        </div>

        <div className={styles.resultsPanel}>
          <h4>{c.metricsTitle}</h4>
          <dl className={styles.metrics}>
            {metricRows.map((row) => (
              <div key={row.label} className={styles.metricCell}>
                <dt>{row.label}</dt>
                <dd>
                  <span className={styles.metricValue}>{row.value}</span>
                  {row.delta && (
                    <span className={styles.metricDelta} data-tone={row.delta.tone}>
                      {row.delta.text}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <div className={styles.chartBlock}>
            <div className={styles.chartHeader}>
              <h4>{c.chartTitle}</h4>
              <ul className={styles.legend}>
                <li><span className={styles.swatch} data-kind="arrivals" />{c.legend.arrivals}</li>
                <li><span className={styles.swatch} data-kind="capacity" />{c.legend.capacity}</li>
                <li><span className={styles.swatch} data-kind="backlog" />{c.legend.backlog}</li>
              </ul>
            </div>

            <div className={styles.bars} role="img" aria-label={c.chartTitle}>
              {outcome.hours.map((point) => {
                const arrivalsH = Math.max(4, Math.round((point.arrivals / maxBar) * 100))
                const capH = Math.max(4, Math.round((point.capacity / maxBar) * 100))
                const backlogH = point.backlog > 0 ? Math.max(4, Math.round((point.backlog / maxBar) * 100)) : 0
                return (
                  <div key={point.hour} className={styles.barColumn} data-status={point.status}>
                    <div className={styles.barTrack}>
                      <span className={styles.barArrivals} style={{ height: `${arrivalsH}%` }} title={`${c.legend.arrivals}: ${point.arrivals}`} />
                      <span className={styles.barCapacity} style={{ height: `${capH}%` }} title={`${c.legend.capacity}: ${point.capacity}`} />
                      {backlogH > 0 && (
                        <span className={styles.barBacklog} style={{ height: `${backlogH}%` }} title={`${c.legend.backlog}: ${point.backlog}`} />
                      )}
                    </div>
                    <span className={styles.barHour}>{point.hour}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <p className="visually-hidden" aria-live="polite">
            {c.liveAnnouncement(outcome.avgWaitMinutes, outcome.slaCompliancePct, outcome.endBacklog)}
          </p>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.assumptions}>
          <h4>{c.assumptionsTitle}</h4>
          <ul>
            {c.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        {!embedded && (
          <div className={styles.proofWrap}>
            <Proof locale={locale} items={[{ system: 'opstwin', text: c.proofText, limit: c.proofLimit }]} />
            <p className={styles.caseLinkRow}>
              <Link className="ui-button" href={localizePath('/case-studies/opstwin', locale)}>
                {c.caseStudyLink}
              </Link>
            </p>
          </div>
        )}
      </div>
    </article>
  )
}
