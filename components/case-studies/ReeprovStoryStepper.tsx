'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { MOTION_DURATION, MOTION_EASE } from '@/components/motion/motion-tokens'
import type { Locale } from '@/lib/i18n'
import styles from './ReeprovStoryStepper.module.css'

const STEPS = {
  en: {
    heading: 'How a failure becomes a verified fix',
    caption: 'Illustrative walkthrough based on Reeprov’s documented capture, replay, branch, and regression workflow.',
    items: [
      {
        index: '01',
        label: 'Agent execution',
        title: 'Capture every model call, tool input, and state transition',
        detail: 'Reeprov records a deterministic execution trace while the agent runs, preserving prompts, tool arguments, and latency without altering agent code.',
        state: 'RECORDING · TRACE #1796929',
        tone: 'neutral' as const,
      },
      {
        index: '02',
        label: 'Captured failure',
        title: 'Pinpoint the exact step where behavior diverged',
        detail: 'Instead of guessing from logs, inspect the failing tool call, malformed payload, or policy breach at the exact node where it happened.',
        state: 'DIVERGENCE AT NODE 03 · ASSERTION FAILED',
        tone: 'fault' as const,
      },
      {
        index: '03',
        label: 'Deterministic replay',
        title: 'Rewind execution without re-hitting live external APIs',
        detail: 'Replay the captured trace from any checkpoint using recorded responses so failures are 100% reproducible across local runs and CI.',
        state: 'REPLAY READY · CHECKPOINT #02',
        tone: 'neutral' as const,
      },
      {
        index: '04',
        label: 'Controlled branching',
        title: 'Fork a corrected branch and compare side by side',
        detail: 'Modify the prompt, guardrail, or tool schema on a forked branch and diff outputs, cost, and latency directly against the failing baseline.',
        state: 'BRANCH FORKED · POLICY GATE APPLIED',
        tone: 'neutral' as const,
      },
      {
        index: '05',
        label: 'Regression verification',
        title: 'Lock the fix into an automated CI regression check',
        detail: 'Promote the passing trace into the regression center so future prompt or model updates cannot silently reintroduce the same bug.',
        state: 'VERIFIED · 5/5 ASSERTIONS PASSED',
        tone: 'signal' as const,
      },
    ],
  },
  es: {
    heading: 'Cómo un fallo se convierte en una corrección verificada',
    caption: 'Recorrido ilustrativo basado en el flujo documentado de captura, replay, bifurcación y regresión de Reeprov.',
    items: [
      {
        index: '01',
        label: 'Ejecución del agente',
        title: 'Captura cada llamada al modelo, herramienta y transición de estado',
        detail: 'Reeprov registra una traza determinista mientras el agente ejecuta, conservando prompts, argumentos y latencia sin modificar la lógica del agente.',
        state: 'GRABANDO · TRAZA #1796929',
        tone: 'neutral' as const,
      },
      {
        index: '02',
        label: 'Fallo capturado',
        title: 'Localiza el nodo exacto donde se rompió el comportamiento',
        detail: 'En lugar de adivinar en logs planos, inspeccionas la llamada a herramienta, payload o regla incumplida en el punto exacto del fallo.',
        state: 'DIVERGENCIA EN NODO 03 · COMPROBACIÓN FALLIDA',
        tone: 'fault' as const,
      },
      {
        index: '03',
        label: 'Replay determinista',
        title: 'Rebobina la ejecución sin volver a golpear APIs externas',
        detail: 'Reproduce la traza desde cualquier checkpoint con las respuestas grabadas para que el error sea 100 % reproducible en local y CI.',
        state: 'REPLAY LISTO · CHECKPOINT #02',
        tone: 'neutral' as const,
      },
      {
        index: '04',
        label: 'Bifurcación controlada',
        title: 'Crea una rama corregida y compara resultados en paralelo',
        detail: 'Ajusta el prompt, la puerta de política o el esquema de herramienta en una rama y compara salida, coste y latencia frente a la línea base.',
        state: 'RAMA BIFURCADA · PUERTA DE POLÍTICA APLICADA',
        tone: 'neutral' as const,
      },
      {
        index: '05',
        label: 'Verificación de regresión',
        title: 'Convierte la corrección en una prueba automática de CI',
        detail: 'Promueve la traza aprobada al centro de regresiones para evitar que futuros cambios de modelo o prompt reintroduzcan el mismo fallo.',
        state: 'VERIFICADO · 5/5 COMPROBACIONES SUPERADAS',
        tone: 'signal' as const,
      },
    ],
  },
} as const

export default function ReeprovStoryStepper({ locale }: { locale: Locale }) {
  const c = STEPS[locale]
  const prefersReduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const step = c.items[active]

  return (
    <div className={styles.wrap} aria-label={c.heading}>
      <div className={styles.header}>
        <h3>{c.heading}</h3>
        <p>{c.caption}</p>
      </div>

      {/* Animated SVG Execution Track */}
      <div className={styles.trackWrap} role="tablist" aria-label={c.heading}>
        <svg className={styles.trackSvg} viewBox="0 0 1000 12" preserveAspectRatio="none" aria-hidden="true">
          <line x1="20" y1="6" x2="980" y2="6" stroke="rgba(17,17,17,0.14)" strokeWidth="2" />
          <motion.line
            x1="20"
            y1="6"
            x2="980"
            y2="6"
            stroke="#111111"
            strokeWidth="2"
            initial={false}
            animate={{ pathLength: (active + 1) / c.items.length }}
            transition={prefersReduced ? { duration: 0 } : { duration: MOTION_DURATION.reveal, ease: MOTION_EASE.expoOut }}
          />
        </svg>

        <div className={styles.stepButtons}>
          {c.items.map((item, idx) => (
            <button
              key={item.index}
              type="button"
              role="tab"
              aria-selected={active === idx}
              className={active === idx ? `${styles.stepBtn} ${styles.stepBtnActive}` : styles.stepBtn}
              onClick={() => setActive(idx)}
            >
              <span className={styles.stepIdx}>{item.index}</span>
              <span className={styles.stepLabel}>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Step Narrative Card */}
      <motion.div
        key={step.index}
        className={styles.stage}
        data-tone={step.tone}
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: MOTION_DURATION.state, ease: MOTION_EASE.craft }}
      >
        <span className={styles.stageBadge} data-tone={step.tone}>{step.state}</span>
        <h4>{step.title}</h4>
        <p>{step.detail}</p>
      </motion.div>
    </div>
  )
}
