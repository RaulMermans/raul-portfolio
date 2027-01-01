'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { MOTION_DURATION, MOTION_EASE } from '@/components/motion/motion-tokens'
import type { Locale } from '@/lib/i18n'
import styles from './ReeprovStoryStepper.module.css'

const STEPS = {
  en: {
    heading: 'How a failure becomes a verified fix',
    caption: 'Interactive visual walkthrough grounded in documented synthetic incident INC-2041 (docs/testing/S13-acceptance.md).',
    items: [
      {
        index: '01',
        label: 'Agent execution',
        title: 'Capture every model call, tool input, and state transition',
        detail: 'Reeprov records a deterministic execution trace at the boundary while the agent runs, preserving prompts, tool arguments, and latency without modifying agent code.',
        state: 'RECORDING · INC-2041 TRACE',
        tone: 'neutral' as const,
      },
      {
        index: '02',
        label: 'Tool failure',
        title: 'Pinpoint the exact node where behavior diverged',
        detail: 'Baseline policy skips the precondition check at Node 03 and fires the wrong tool call. Acceptance drops to 1/5 checks and release is blocked with the exact trace attached.',
        state: 'FAULT AT NODE 03 · 1/5 CHECKS PASSED',
        tone: 'fault' as const,
      },
      {
        index: '03',
        label: 'Deterministic replay',
        title: 'Rewind to Checkpoint 02 without re-hitting live APIs',
        detail: 'Reeprov replays the captured prefix against recorded tool responses so the exact failure is 100% reproducible locally and in CI with zero live side effects.',
        state: 'REWOUND TO CHECKPOINT #02 · ZERO LIVE CALLS',
        tone: 'neutral' as const,
      },
      {
        index: '04',
        label: 'Controlled branching',
        title: 'Fork a candidate branch and diff against baseline',
        detail: 'Introduce one policy gate on a forked branch from Checkpoint 02 and compare outputs, tool calls, cost, and latency directly beside the failing baseline.',
        state: 'CANDIDATE FORK · POLICY GATE ACTIVE',
        tone: 'neutral' as const,
      },
      {
        index: '05',
        label: 'Regression verification',
        title: 'Verify 5/5 checks and lock into CI regression suite',
        detail: 'All 5 synthetic acceptance checks pass on the candidate branch (1/5 → 5/5). The trace is promoted to the local regression center so future changes cannot silently reintroduce the bug.',
        state: 'RELEASE CLEARED · 5/5 CHECKS PASSED',
        tone: 'signal' as const,
      },
    ],
  },
  es: {
    heading: 'Cómo un fallo se convierte en una corrección verificada',
    caption: 'Escena visual interactiva basada en el incidente sintético documentado INC-2041 (docs/testing/S13-acceptance.md).',
    items: [
      {
        index: '01',
        label: 'Ejecución del agente',
        title: 'Captura cada llamada al modelo, herramienta y transición de estado',
        detail: 'Reeprov registra una traza determinista en la frontera mientras el agente ejecuta, conservando prompts, argumentos y latencia sin modificar la lógica del agente.',
        state: 'GRABANDO · TRAZA INC-2041',
        tone: 'neutral' as const,
      },
      {
        index: '02',
        label: 'Fallo en herramienta',
        title: 'Localiza el nodo exacto donde se rompió el comportamiento',
        detail: 'La política base omite la comprobación previa en el Nodo 03 y dispara la herramienta errónea. Solo pasa 1/5 comprobaciones y la publicación queda bloqueada con la traza adjunta.',
        state: 'FALLO EN NODO 03 · 1/5 COMPROBACIONES',
        tone: 'fault' as const,
      },
      {
        index: '03',
        label: 'Replay determinista',
        title: 'Rebobina al Checkpoint 02 sin volver a golpear APIs en vivo',
        detail: 'Reeprov reproduce el prefijo grabado con respuestas deterministas para que el fallo sea 100 % reproducible en local y CI sin efectos secundarios.',
        state: 'REBOBINADO A CHECKPOINT #02 · CERO LLAMADAS EN VIVO',
        tone: 'neutral' as const,
      },
      {
        index: '04',
        label: 'Bifurcación controlada',
        title: 'Crea una rama candidata y compárala frente a la base',
        detail: 'Introduce una única puerta de política desde el Checkpoint 02 y compara salidas, llamadas a herramientas, coste y latencia en paralelo frente a la ejecución fallida.',
        state: 'RAMA CANDIDATA · PUERTA DE POLÍTICA ACTIVA',
        tone: 'neutral' as const,
      },
      {
        index: '05',
        label: 'Verificación de regresión',
        title: 'Verifica 5/5 comprobaciones y bloquea regresiones en CI',
        detail: 'Las 5 comprobaciones sintéticas pasan en la rama candidata (1/5 → 5/5). La traza pasa a la suite de regresión para evitar que futuros cambios reintroduzcan el fallo.',
        state: 'PUBLICACIÓN APROBADA · 5/5 COMPROBACIONES',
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
  const es = locale === 'es'

  const showFault = active >= 1
  const showRewind = active === 2
  const showFork = active >= 3
  const showVerified = active === 4
  const animT = prefersReduced ? { duration: 0 } : { duration: MOTION_DURATION.reveal, ease: MOTION_EASE.expoOut }

  return (
    <div className={styles.wrap} aria-label={c.heading}>
      <div className={styles.header}>
        <h3>{c.heading}</h3>
        <p>{c.caption}</p>
      </div>

      {/* Single Coherent Evolving Execution-Graph Visual Scene */}
      <div className={styles.canvasBox}>
        <svg viewBox="0 0 880 280" width="100%" height="100%" role="img" aria-label={step.title}>
          <defs>
            <pattern id="reeprov-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="880" height="280" rx="12" fill="#0d1016" />
          <rect width="880" height="280" rx="12" fill="url(#reeprov-grid)" />

          {/* Baseline execution spine (y = 185) */}
          <line x1="120" y1="185" x2="760" y2="185" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
          <motion.line
            x1="120"
            y1="185"
            x2={active === 0 ? 760 : 540}
            y2="185"
            stroke={showFault && !showVerified ? '#f87171' : 'rgba(255,255,255,0.55)'}
            strokeWidth="2.5"
            initial={false}
            animate={{ opacity: showVerified ? 0.25 : 0.9 }}
            transition={animT}
          />

          {/* Deterministic Rewind Arc (Stage 03) */}
          <motion.path
            d="M 540 162 C 480 112, 390 112, 330 162"
            fill="none"
            stroke="#93c5fd"
            strokeWidth="2"
            strokeDasharray="6 6"
            initial={false}
            animate={{ opacity: showRewind ? 1 : 0 }}
            transition={animT}
          />

          {/* Forked Candidate Branch (Stages 04 & 05: y = 86) */}
          <motion.path
            d="M 330 185 C 390 185, 405 86, 470 86 L 760 86"
            fill="none"
            stroke={showVerified ? '#34d399' : '#ffffff'}
            strokeWidth="2.5"
            initial={false}
            animate={{ pathLength: showFork ? 1 : 0, opacity: showFork ? 1 : 0 }}
            transition={animT}
          />

          {/* Node 01: Prompt / Input */}
          <g transform="translate(120, 185)">
            <circle r="18" fill="#161b24" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <text y="4" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="var(--font-code)">01</text>
            <text y="38" textAnchor="middle" fill="rgba(248,248,246,0.75)" fontSize="11" fontFamily="var(--font-ui)">{es ? 'Entrada' : 'Prompt'}</text>
          </g>

          {/* Node 02: Checkpoint #02 */}
          <g transform="translate(330, 185)">
            <circle r="20" fill="#161b24" stroke={showRewind || showFork ? '#93c5fd' : 'rgba(255,255,255,0.55)'} strokeWidth={showRewind || showFork ? 2.5 : 1.5} />
            <text y="4" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="var(--font-code)">02</text>
            <text y="38" textAnchor="middle" fill={showRewind || showFork ? '#93c5fd' : 'rgba(248,248,246,0.75)'} fontSize="11" fontFamily="var(--font-ui)">Checkpoint #02</text>
          </g>

          {/* Node 03 (Baseline): Failing Tool Call */}
          <motion.g transform="translate(540, 185)" initial={false} animate={{ opacity: showVerified ? 0.32 : 1 }} transition={animT}>
            <circle r="20" fill={showFault ? '#2a1216' : '#161b24'} stroke={showFault ? '#f87171' : 'rgba(255,255,255,0.45)'} strokeWidth={showFault ? 2.5 : 1.5} />
            <text y="4" textAnchor="middle" fill={showFault ? '#fecaca' : '#ffffff'} fontSize="10" fontFamily="var(--font-code)">{showFault ? '✕' : '03'}</text>
            <text y="38" textAnchor="middle" fill={showFault ? '#fca5a5' : 'rgba(248,248,246,0.75)'} fontSize="11" fontFamily="var(--font-ui)">
              {showFault ? (es ? 'Fallo política (1/5)' : 'Policy breach (1/5)') : (es ? 'Herramienta' : 'Tool call')}
            </text>
          </motion.g>

          {/* Node 04 (Baseline): Blocked Release */}
          <motion.g transform="translate(760, 185)" initial={false} animate={{ opacity: showVerified ? 0.25 : 0.85 }} transition={animT}>
            <rect x="-46" y="-17" width="92" height="34" rx="8" fill="#161b24" stroke={showFault ? 'rgba(248,113,113,0.5)' : 'rgba(255,255,255,0.22)'} />
            <text y="4" textAnchor="middle" fill={showFault ? '#fca5a5' : 'rgba(255,255,255,0.7)'} fontSize="10.5" fontFamily="var(--font-code)">
              {showFault ? 'BLOCKED' : 'OUTPUT'}
            </text>
          </motion.g>

          {/* Candidate Branch Node A: Policy Gate (Stages 04 & 05) */}
          <g transform="translate(540, 86)">
            <motion.g initial={false} animate={{ opacity: showFork ? 1 : 0 }} transition={animT}>
              <rect x="-68" y="-22" width="136" height="44" rx="10" fill="#16212c" stroke={showVerified ? '#34d399' : '#ffffff'} strokeWidth="1.5" />
              <text y="-2" textAnchor="middle" fill={showVerified ? '#6ee7b7' : 'rgba(255,255,255,0.65)'} fontSize="9.5" fontFamily="var(--font-code)">FORK · NODE 03&apos;</text>
              <text y="13" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="500" fontFamily="var(--font-ui)">{es ? 'Puerta de política' : 'Policy gate'}</text>
            </motion.g>
          </g>

          {/* Candidate Branch Node B: Verified 5/5 (Stages 04 & 05) */}
          <g transform="translate(760, 86)">
            <motion.g initial={false} animate={{ opacity: showFork ? 1 : 0 }} transition={animT}>
              <rect x="-54" y="-22" width="108" height="44" rx="10" fill={showVerified ? '#0f2922' : '#161b24'} stroke={showVerified ? '#34d399' : 'rgba(255,255,255,0.4)'} strokeWidth="1.5" />
              <text y="-2" textAnchor="middle" fill={showVerified ? '#6ee7b7' : 'rgba(255,255,255,0.6)'} fontSize="9.5" fontFamily="var(--font-code)">
                {showVerified ? 'VERIFIED' : 'DIFFING'}
              </text>
              <text y="13" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="500" fontFamily="var(--font-code)">
                {showVerified ? '5/5 PASS ✓' : '1/5 → 5/5'}
              </text>
            </motion.g>
          </g>
        </svg>
      </div>

      {/* Stage Selector Controls */}
      <div className={styles.stepButtons} role="tablist" aria-label={c.heading}>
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

      {/* Active Step Narrative */}
      <motion.div
        key={step.index}
        className={styles.stage}
        data-tone={step.tone}
        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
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
