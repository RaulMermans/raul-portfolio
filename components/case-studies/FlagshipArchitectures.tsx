'use client'

import { useState } from 'react'
import DataJourney from '@/components/journeys/DataJourney'
import OpsSimulation from '@/components/journeys/OpsSimulation'
import type { FlagshipEvidenceId } from '@/data/project-evidence'
import type { Locale } from '@/lib/i18n'
import styles from './FlagshipCaseStudy.module.css'

/** 1. Reeprov: Capture -> Replay -> Branch -> Diff -> Release Gate */
function ReeprovArchitecture({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const [branch, setBranch] = useState<'baseline' | 'candidate'>('baseline')

  const steps = branch === 'baseline'
    ? [
        { step: '01', title: es ? 'Captura en frontera' : 'Boundary capture', body: es ? 'Graba llamadas a modelo, herramientas y recuperación de INC-2041.' : 'Records model, tool and retrieval calls for INC-2041.', tone: 'intelligence' },
        { step: '02', title: es ? 'Repetición determinista' : 'Deterministic replay', body: es ? 'Reproduce el fallo exacto contra respuestas grabadas sin efectos en vivo.' : 'Replays the exact failure against recorded responses without live side effects.', tone: 'intelligence' },
        { step: '03', title: es ? 'Divergencia detectada' : 'Failure step', body: es ? 'La política base omite la comprobación previa y dispara la herramienta errónea.' : 'Baseline policy skips the precondition check and fires the wrong tool call.', tone: 'fault' },
        { step: '04', title: es ? 'Evaluación: 1/5' : 'Evaluation: 1/5', body: es ? 'Solo 1 de 5 comprobaciones de aceptación supera el control.' : 'Only 1 of 5 acceptance checks passes.', tone: 'fault' },
        { step: '05', title: es ? 'Decisión: bloqueado' : 'Release gate: blocked', body: es ? 'La publicación se detiene con la traza reproducible adjunta.' : 'Release is held with the reproducible trace attached.', tone: 'fault' },
      ]
    : [
        { step: '01', title: es ? 'Captura reutilizada' : 'Reused prefix capture', body: es ? 'Reutiliza los pasos iniciales verificados de INC-2041.' : 'Reuses verified prefix steps recorded from INC-2041.', tone: 'intelligence' },
        { step: '02', title: es ? 'Bifurcación controlada' : 'Checkpoint branch', body: es ? 'Bifurca desde el paso previo al fallo con un único cambio de política.' : 'Branches at the checkpoint before failure with one policy change.', tone: 'intelligence' },
        { step: '03', title: es ? 'Primera divergencia' : 'First divergence diff', body: es ? 'La rama candidata verifica el estado antes de invocar la herramienta.' : 'Candidate branch verifies state before invoking the tool.', tone: 'signal' },
        { step: '04', title: es ? 'Evaluación: 5/5' : 'Evaluation: 5/5', body: es ? 'Las 5 comprobaciones de aceptación pasan en la prueba sintética.' : 'All 5 acceptance checks pass in the synthetic test.', tone: 'signal' },
        { step: '05', title: es ? 'Decisión: aprobada' : 'Release gate: cleared', body: es ? 'El caso queda guardado como prueba de regresión local.' : 'Case is promoted into the local regression suite.', tone: 'signal' },
      ]

  return (
    <div className={styles.archBox}>
      <div className={styles.archHeader}>
        <div>
          <h3>{es ? 'Bucle de captura, bifurcación y decisión de publicación' : 'Capture, branch and release-decision loop'}</h3>
          <p className={styles.archNote}>
            {es
              ? 'Ilustración interactiva basada en el incidente sintético documentado INC-2041 (docs/testing/S13-acceptance.md).'
              : 'Interactive illustration grounded in documented synthetic incident INC-2041 (docs/testing/S13-acceptance.md).'}
          </p>
        </div>
        <div className={styles.tabRow} role="group" aria-label={es ? 'Seleccionar rama' : 'Select branch'}>
          <button type="button" className={styles.tabButton} aria-pressed={branch === 'baseline'} onClick={() => setBranch('baseline')}>
            {es ? 'Ejecución base (1/5)' : 'Baseline run (1/5)'}
          </button>
          <button type="button" className={styles.tabButton} aria-pressed={branch === 'candidate'} onClick={() => setBranch('candidate')}>
            {es ? 'Rama candidata (5/5)' : 'Candidate branch (5/5)'}
          </button>
        </div>
      </div>

      <div className={styles.flowStrip}>
        {steps.map((item) => (
          <div key={item.step} className={styles.flowNode} data-tone={item.tone}>
            <span className={styles.flowStep}>{item.step}</span>
            <strong>{item.title}</strong>
            <p>{item.body}</p>
          </div>
        ))}
      </div>

      <p className={styles.statusReadout} data-tone={branch === 'candidate' ? 'signal' : 'fault'}>
        {branch === 'baseline'
          ? (es ? 'INC-2041 base: 1/5 comprobaciones. Sin bifurcación reproducible, el equipo tendría que depurar re-ejecutando el agente en vivo.' : 'INC-2041 baseline: 1/5 checks passed. Without deterministic branching, teams would debug by re-running the live agent.')
          : (es ? 'INC-2041 candidato: 5/5 comprobaciones en el test acotado. El resultado demuestra la mecánica de regresión, no una tasa de producción.' : 'INC-2041 candidate: 5/5 checks passed in the bounded test. This verifies the regression loop, not a production success rate.')}
      </p>
    </div>
  )
}

/** 2. Cortex Aion: Lakehouse -> Quarantine -> Semantic Metrics -> Evidence-Only AI + DataJourney */
function CortexAionArchitecture({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const stages = [
    { step: '01', title: es ? 'Fuentes dispersas' : 'Fragmented sources', body: es ? 'Adaptadores de solo lectura para Databricks SQL y Azure Data Factory.' : 'Read-only adapters for Databricks SQL and Azure Data Factory.', tone: 'intelligence' },
    { step: '02', title: es ? 'Cuarentena y conciliación' : 'Quarantine & reconciliation', body: es ? 'Registros duplicados o rotos se apartan; los totales siempre cuadran con el bruto.' : 'Duplicate or broken records are isolated; totals always reconcile to raw counts.', tone: 'signal' },
    { step: '03', title: es ? 'Métricas gobernadas' : 'Governed metrics', body: es ? 'Cada KPI tiene una definición única y linaje hacia sus tablas.' : 'Each KPI has one definition and traceable lineage to source tables.', tone: 'signal' },
    { step: '04', title: es ? 'Explicación con IA acotada' : 'Evidence-only AI analyst', body: es ? 'El agente explica anomalías citando solo registros recuperados por la app.' : 'Agent explains anomalies citing only records retrieved by the application.', tone: 'intelligence' },
    { step: '05', title: es ? 'Aprobación humana' : 'Human approval', body: es ? 'Las acciones operativas propuestas esperan revisión explícita.' : 'Proposed operational actions wait for explicit human review.', tone: 'signal' },
  ]

  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <div className={styles.archBox}>
        <div className={styles.archHeader}>
          <div>
            <h3>{es ? 'De datos fragmentados a salidas analíticas verificadas' : 'From fragmented business data to verified analytical outputs'}</h3>
            <p className={styles.archNote}>
              {es
                ? 'Arquitectura de Cortex Aion junto con la demostración interactiva de datos sintéticos.'
                : 'Cortex Aion architecture paired with the interactive synthetic Data Journey demonstration below.'}
            </p>
          </div>
        </div>
        <div className={styles.flowStrip}>
          {stages.map((item) => (
            <div key={item.step} className={styles.flowNode} data-tone={item.tone}>
              <span className={styles.flowStep}>{item.step}</span>
              <strong>{item.title}</strong>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </div>

      <DataJourney locale={locale} embedded />
    </div>
  )
}

/** 3. Applied AI Operations: Governed workflow + Approval Gate Explorer */
function AppliedAiOpsArchitecture({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const [scenario, setScenario] = useState<'normal' | 'injection'>('injection')

  const nodes = scenario === 'injection'
    ? [
        { step: '01', title: es ? 'Expediente acotado' : 'Scoped case files', body: es ? 'El documento del caso contiene una instrucción maliciosa incrustada.' : 'Case attachment contains an injected instruction.', tone: 'intelligence' },
        { step: '02', title: es ? 'Borrador del modelo' : 'Model draft', body: es ? 'El modelo local pequeño obedece la inyección dentro del borrador.' : 'Small local model obeys the injected instruction in its draft.', tone: 'fault' },
        { step: '03', title: es ? 'Control de aprobación' : 'Approval gate', body: es ? 'El flujo se detiene antes de escribir y muestra evidencia junto al borrador.' : 'Workflow pauses before writing and displays source files next to the draft.', tone: 'signal' },
        { step: '04', title: es ? 'Escritura bloqueada' : 'Zero unauthorized writes', body: es ? 'El revisor rechaza el borrador; no se ejecuta ninguna escritura externa.' : 'Reviewer rejects the draft; nothing is written to external software.', tone: 'signal' },
        { step: '05', title: es ? 'Evidencia y regresión' : 'Audit & regression', body: es ? 'El evento queda auditado y guardado como prueba de regresión.' : 'Event is logged in the audit trail and saved as a regression case.', tone: 'intelligence' },
      ]
    : [
        { step: '01', title: es ? 'Expediente acotado' : 'Scoped case files', body: es ? 'Solo los documentos del ticket activo entran en el contexto.' : 'Only documents belonging to the active ticket enter context.', tone: 'intelligence' },
        { step: '02', title: es ? 'Borrador del modelo' : 'Model draft', body: es ? 'El modelo redacta la propuesta de respuesta y actualización.' : 'Model drafts the response and proposed record update.', tone: 'intelligence' },
        { step: '03', title: es ? 'Aprobación vinculada' : 'Content-bound approval', body: es ? 'La aprobación queda ligada al contenido exacto revisado por una persona.' : 'Human approval is bound to the exact normalized payload.', tone: 'signal' },
        { step: '04', title: es ? 'Ejecución única' : 'Single idempotent write', body: es ? 'Solo el contenido aprobado se escribe una vez en el sistema conectado.' : 'Only the approved payload is written once to the connected system.', tone: 'signal' },
        { step: '05', title: es ? 'Registro de auditoría' : 'Audit evidence', body: es ? 'Cada decisión y edición del revisor queda trazada.' : 'Every approval and reviewer edit is recorded.', tone: 'intelligence' },
      ]

  return (
    <div className={styles.archBox}>
      <div className={styles.archHeader}>
        <div>
          <h3>{es ? 'Flujo gobernado, aprobación y escritura controlada' : 'Governed workflow, approval gate and controlled writes'}</h3>
          <p className={styles.archNote}>
            {es
              ? 'Basado en la prueba documentada de instrucción inyectada (docs/capabilities.md).'
              : 'Grounded in the documented injected-instruction test (docs/capabilities.md).'}
          </p>
        </div>
        <div className={styles.tabRow} role="group" aria-label={es ? 'Escenario de flujo' : 'Workflow scenario'}>
          <button type="button" className={styles.tabButton} aria-pressed={scenario === 'injection'} onClick={() => setScenario('injection')}>
            {es ? 'Intento de inyección' : 'Injected instruction test'}
          </button>
          <button type="button" className={styles.tabButton} aria-pressed={scenario === 'normal'} onClick={() => setScenario('normal')}>
            {es ? 'Aprobación estándar' : 'Standard approval flow'}
          </button>
        </div>
      </div>

      <div className={styles.flowStrip}>
        {nodes.map((item) => (
          <div key={item.step} className={styles.flowNode} data-tone={item.tone}>
            <span className={styles.flowStep}>{item.step}</span>
            <strong>{item.title}</strong>
            <p>{item.body}</p>
          </div>
        ))}
      </div>

      <p className={styles.statusReadout} data-tone="signal">
        {scenario === 'injection'
          ? (es ? 'Resultado verificado en prueba sintética: aunque el modelo falló ante la inyección, la frontera determinista retuvo el borrador y evitó cualquier escritura.' : 'Verified in synthetic test: even when the model obeyed the injected instruction, the deterministic gate held the draft and prevented any write.')
          : (es ? 'Resultado estándar: la autorización se vincula al contenido exacto y la acción se ejecuta como máximo una vez.' : 'Standard path: authorization binds to the exact payload and executes at most once.')}
      </p>
    </div>
  )
}

/** 4. IRIS: Attention Queue, Specialists & Implemented vs Planned Autonomy */
function IrisArchitecture({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const [band, setBand] = useState<'P0' | 'P1' | 'P2'>('P0')

  const bandInfo = {
    P0: {
      tone: 'fault',
      text: es
        ? 'P0 (Inmediato): señales con fecha límite crítica o aprobación pendiente. Ningún especialista ejecuta sin autorización explícita.'
        : 'P0 (Immediate): deadline-critical signals or pending approvals. No specialist executes without explicit authorization.',
    },
    P1: {
      tone: 'intelligence',
      text: es
        ? 'P1 (Trabajo activo): investigación, análisis o preparación de código delegada a un especialista con contexto acotado.'
        : 'P1 (Active work): research, analysis or code preparation delegated to a specialist with bounded workspace context.',
    },
    P2: {
      tone: 'signal',
      text: es
        ? 'P2 (Seguimiento): resúmenes y propuestas de memoria duradera en cola para revisión humana.'
        : 'P2 (Follow-up): syntheses and durable-memory proposals queued for human review.',
    },
  }[band]

  const rows = [
    {
      capability: es ? 'Pipeline de atención y cola P0–P3' : 'Attention pipeline & P0–P3 queue',
      state: es ? 'Documentado / Arquitectura pública' : 'Documented / Public architecture',
      tone: 'signal',
      detail: es ? 'Contratos TypeScript ilustrativos y recorridos sintéticos en IRIS-OS.' : 'Illustrative TypeScript contracts and synthetic walkthroughs in IRIS-OS.',
    },
    {
      capability: es ? 'Propuesta separada de autorización' : 'Proposal separated from authorization',
      state: es ? 'Implementado en diseño privado' : 'Implemented in private design',
      tone: 'signal',
      detail: es ? 'Un único router de acciones impide auto-autorización por parte de los especialistas.' : 'Single action router prevents specialists from self-authorizing writes.',
    },
    {
      capability: es ? 'Autonomía multiagente sin supervisión' : 'Unattended multi-agent autonomy',
      state: es ? 'Experimental / Planificado' : 'Experimental / Planned',
      tone: 'fault',
      detail: es ? 'No se afirma operación autónoma en producción ni tasa de éxito externa.' : 'No autonomous production operation or external pass rate is claimed.',
    },
  ]

  return (
    <div className={styles.archBox}>
      <div className={styles.archHeader}>
        <div>
          <h3>{es ? 'Coordinación de especialistas y frontera de autonomía' : 'Specialist coordination and bounded autonomy'}</h3>
          <p className={styles.archNote}>
            {es
              ? 'Distingue explícitamente la arquitectura pública implementada de la autonomía experimental o planificada.'
              : 'Explicitly separates implemented public architecture from experimental or planned autonomy.'}
          </p>
        </div>
        <div className={styles.tabRow} role="group" aria-label={es ? 'Bandas de prioridad' : 'Priority bands'}>
          {(['P0', 'P1', 'P2'] as const).map((level) => (
            <button key={level} type="button" className={styles.tabButton} aria-pressed={band === level} onClick={() => setBand(level)}>
              {level}
            </button>
          ))}
        </div>
      </div>

      <p className={styles.statusReadout} data-tone={bandInfo.tone}>{bandInfo.text}</p>

      <table className={styles.matrixTable}>
        <thead>
          <tr>
            <th>{es ? 'Capacidad' : 'Capability'}</th>
            <th>{es ? 'Estado' : 'Boundary'}</th>
            <th>{es ? 'Evidencia / límite' : 'Evidence / limit'}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.capability}>
              <td>{row.capability}</td>
              <td><span className={styles.pillTag} data-tone={row.tone}>{row.state}</span></td>
              <td>{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** 5. HALO Control: Capability Routing & Telemetry Evidence Classes */
function HaloControlArchitecture({ locale }: { locale: Locale }) {
  const es = locale === 'es'
  const [request, setRequest] = useState<'coding' | 'vision' | 'unregistered'>('coding')

  const outcome = {
    coding: {
      tone: 'signal',
      route: 'coding-agent → capability: coding → local-4b-coder (registered)',
      evidence: es ? 'Clase de telemetría: hardware-real en piloto supervisado (21–22 nov 2026); fixtures sintéticos en Control Room pública.' : 'Telemetry class: hardware-real during supervised pilot (21–22 Nov 2026); synthetic fixtures in public Control Room.',
    },
    vision: {
      tone: 'intelligence',
      route: 'media-workflow → capability: vision → governed-14b-runtime (lifecycle managed)',
      evidence: es ? 'Ciclo de vida de runtime clase 14B ejercitado bajo supervisión en una sola estación AMD Halo.' : '14B-class runtime lifecycle exercised under operator supervision on a single AMD Halo host.',
    },
    unregistered: {
      tone: 'fault',
      route: 'unknown-client → capability: audio → REJECTED (explicit unroutable error)',
      evidence: es ? 'Sin autorización ni ruta declarada no hay respaldo silencioso hacia otro modelo.' : 'Without workload authorization or a declared route, there is no silent fallback to another model.',
    },
  }[request]

  return (
    <div className={styles.archBox}>
      <div className={styles.archHeader}>
        <div>
          <h3>{es ? 'Enrutamiento por capacidad y clases de telemetría' : 'Capability routing and telemetry evidence classes'}</h3>
          <p className={styles.archNote}>
            {es
              ? 'Modelo ilustrativo del plano de control en una sola estación. No muestra lecturas reales en vivo.'
              : 'Illustrative single-host control-plane model. Does not display live hardware readings.'}
          </p>
        </div>
        <div className={styles.tabRow} role="group" aria-label={es ? 'Probar petición de carga' : 'Test workload request'}>
          <button type="button" className={styles.tabButton} aria-pressed={request === 'coding'} onClick={() => setRequest('coding')}>
            {es ? 'Carga: coding (4B)' : 'Workload: coding (4B)'}
          </button>
          <button type="button" className={styles.tabButton} aria-pressed={request === 'vision'} onClick={() => setRequest('vision')}>
            {es ? 'Ciclo de vida (14B)' : 'Lifecycle (14B)'}
          </button>
          <button type="button" className={styles.tabButton} aria-pressed={request === 'unregistered'} onClick={() => setRequest('unregistered')}>
            {es ? 'Carga sin ruta' : 'Unroutable request'}
          </button>
        </div>
      </div>

      <p className={styles.statusReadout} data-tone={outcome.tone}>
        <strong style={{ display: 'block', fontFamily: 'var(--font-code)', marginBottom: '0.35rem' }}>{outcome.route}</strong>
        {outcome.evidence}
      </p>
    </div>
  )
}

/** 6. OpsTwin: Embedded interactive Business Operations Simulation */
function OpsTwinArchitecture({ locale }: { locale: Locale }) {
  return <OpsSimulation locale={locale} embedded />
}

export default function FlagshipArchitectureVisual({ id, locale }: { id: FlagshipEvidenceId; locale: Locale }) {
  switch (id) {
    case 'reeprov':
      return <ReeprovArchitecture locale={locale} />
    case 'cortex-aion':
      return <CortexAionArchitecture locale={locale} />
    case 'applied-ai-operations':
      return <AppliedAiOpsArchitecture locale={locale} />
    case 'iris':
      return <IrisArchitecture locale={locale} />
    case 'halo-control':
      return <HaloControlArchitecture locale={locale} />
    case 'opstwin':
      return <OpsTwinArchitecture locale={locale} />
  }
}
