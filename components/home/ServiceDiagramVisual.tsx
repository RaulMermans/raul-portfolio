'use client'

import { motion, useReducedMotion } from 'framer-motion'
import type { Locale } from '@/lib/i18n'
import styles from './ServiceDiagramVisual.module.css'

/**
 * Rich, descriptive, interactive-feeling dark editorial UI scenes for Services 01–03.
 * Visually communicates each capability at a glance without duplicating flagship dashboards.
 */
export function ServiceDiagramVisual({ index, locale }: { index: number; locale: Locale }) {
  const es = locale === 'es'
  const prefersReduced = useReducedMotion()
  const t = prefersReduced ? { duration: 0 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const }

  if (index === 0) {
    // 01 — Applied AI Solutions: Live Bounded Agent Console & Verification Scene
    const steps = es
      ? [
          { code: '01', name: 'Recuperar contexto interno', meta: '0.14s · 3 fuentes', ok: true },
          { code: '02', name: 'Comprobar reglas y límites', meta: 'Política ✓', ok: true },
          { code: '03', name: 'Validar salida antes de enviar', meta: '5/5 pruebas', ok: true },
        ]
      : [
          { code: '01', name: 'Retrieve internal context', meta: '0.14s · 3 sources', ok: true },
          { code: '02', name: 'Check policy & guardrails', meta: 'Policy ✓', ok: true },
          { code: '03', name: 'Verify output before release', meta: '5/5 checks', ok: true },
        ]

    return (
      <div className={styles.scene} role="img" aria-label={es ? 'Escena de agente de IA acotado con verificación' : 'Bounded AI agent scene with verification'}>
        <div className={styles.windowChrome}>
          <span className={styles.chromeDot} />
          <span className={styles.chromeDot} />
          <span className={styles.chromeDot} />
          <span className={styles.chromeTitle}>{es ? 'AGENTE ACOTADO · EJECUCIÓN VERIFICADA' : 'BOUNDED AGENT · VERIFIED RUN'}</span>
        </div>

        <div className={styles.promptBar}>
          <span className={styles.promptTag}>{es ? 'SOLICITUD' : 'REQUEST'}</span>
          <span className={styles.promptText}>
            {es ? '“Resume incidencias de la semana y prepara plan de acción.”' : '“Summarize weekly incidents and draft an action plan.”'}
          </span>
        </div>

        <div className={styles.traceList}>
          {steps.map((s, i) => (
            <motion.div
              key={s.code}
              className={styles.traceRow}
              initial={prefersReduced ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...t, delay: i * 0.08 }}
            >
              <span className={styles.traceIdx}>{s.code}</span>
              <span className={styles.traceName}>{s.name}</span>
              <span className={styles.traceBadge}>{s.meta}</span>
            </motion.div>
          ))}
        </div>

        <div className={styles.outputFooter}>
          <span className={styles.pulseDot} />
          <span>{es ? 'Resultado listo con trazabilidad completa' : 'Verified output ready with full audit trace'}</span>
        </div>
      </div>
    )
  }

  if (index === 1) {
    // 02 — Data & BI: Reconciled KPI + Live Area Sparkline + Quarantine Gate
    return (
      <div className={styles.scene} role="img" aria-label={es ? 'Escena de reconciliación de datos y métricas fiables' : 'Data reconciliation and trusted metrics scene'}>
        <div className={styles.windowChrome}>
          <span className={styles.chromeDot} />
          <span className={styles.chromeDot} />
          <span className={styles.chromeDot} />
          <span className={styles.chromeTitle}>{es ? 'INTELIGENCIA DE NEGOCIO · MÉTRICA CONCILIADA' : 'DECISION INTELLIGENCE · RECONCILED KPI'}</span>
        </div>

        <div className={styles.kpiTop}>
          <div>
            <span className={styles.kpiLabel}>{es ? 'INGRESOS NETOS CONCILIADOS' : 'RECONCILED NET REVENUE'}</span>
            <div className={styles.kpiValueRow}>
              <strong className={styles.kpiNumber}>€1,48M</strong>
              <span className={styles.kpiDelta}>+14,2%</span>
            </div>
          </div>
          <div className={styles.sourcePills}>
            <span>CRM ✓</span>
            <span>ERP ✓</span>
            <span>POS ✓</span>
          </div>
        </div>

        <div className={styles.chartWrap}>
          <svg viewBox="0 0 460 110" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="kpi-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(110, 231, 183, 0.28)" />
                <stop offset="100%" stopColor="rgba(110, 231, 183, 0)" />
              </linearGradient>
            </defs>
            <path d="M 0 92 C 55 86, 95 72, 150 68 C 210 64, 255 44, 315 36 C 370 28, 415 18, 460 12 L 460 110 L 0 110 Z" fill="url(#kpi-fill)" />
            <motion.path
              d="M 0 92 C 55 86, 95 72, 150 68 C 210 64, 255 44, 315 36 C 370 28, 415 18, 460 12"
              fill="none"
              stroke="#6ee7b7"
              strokeWidth="2.5"
              initial={prefersReduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
        </div>

        <div className={styles.outputFooter}>
          <span className={styles.pulseDot} />
          <span>{es ? '2 duplicados apartados en cuarentena · 100% trazable al bruto' : '2 duplicates quarantined · 100% traceable to raw records'}</span>
        </div>
      </div>
    )
  }

  // 03 — Process Automation & Integration: Human Approval Gate & Multi-System Sync
  return (
    <div className={styles.scene} role="img" aria-label={es ? 'Escena de automatización con aprobación humana' : 'Process automation with human approval scene'}>
      <div className={styles.windowChrome}>
        <span className={styles.chromeDot} />
        <span className={styles.chromeDot} />
        <span className={styles.chromeDot} />
        <span className={styles.chromeTitle}>{es ? 'AUTOMATIZACIÓN · SUPERVISIÓN HUMANA' : 'AUTOMATION · HUMAN SIGN-OFF'}</span>
      </div>

      <div className={styles.approvalCard}>
        <div className={styles.approvalHead}>
          <span className={styles.approvalId}>RUN #4821</span>
          <span className={styles.approvalStatus}>{es ? 'APROBADO POR OPERACIONES' : 'APPROVED BY OPS'}</span>
        </div>
        <div className={styles.diffRow}>
          <span className={styles.diffOld}>{es ? 'Manual · 4 hojas' : 'Manual · 4 sheets'}</span>
          <span className={styles.diffArrow}>→</span>
          <span className={styles.diffNew}>{es ? 'Sincronizado en 1 clic' : 'Synced in 1 click'}</span>
        </div>
      </div>

      <div className={styles.syncTargets}>
        {[
          { name: 'CRM', state: es ? 'Actualizado' : 'Updated' },
          { name: 'ERP', state: es ? 'Conciliado' : 'Reconciled' },
          { name: 'Slack', state: es ? 'Notificado' : 'Notified' },
        ].map((sys, i) => (
          <motion.div
            key={sys.name}
            className={styles.syncNode}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...t, delay: i * 0.09 }}
          >
            <strong>{sys.name}</strong>
            <span>✓ {sys.state}</span>
          </motion.div>
        ))}
      </div>

      <div className={styles.outputFooter}>
        <span className={styles.pulseDot} />
        <span>{es ? 'Cero escrituras sin aprobación · Registro de auditoría completo' : 'Zero unapproved writes · Full audit log'}</span>
      </div>
    </div>
  )
}
