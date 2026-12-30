import type { DomainId } from '@/lib/architecture/geometry'
import type { Locale } from '@/lib/i18n'

export type Localized<T = string> = Record<Locale, T>

/** Maturity vocabulary. Never upgrade a stage without verified primary evidence in docs/PROJECT_EVIDENCE.md. */
export const STAGES = {
  'public-beta': { en: 'Public beta', es: 'Beta pública' },
  'release-candidate': { en: 'Release candidate', es: 'Versión candidata' },
  prototype: { en: 'Prototype', es: 'Prototipo' },
  experimental: { en: 'Experimental', es: 'Experimental' },
  private: { en: 'Private system', es: 'Sistema privado' },
} as const satisfies Record<string, Localized>

export type Stage = keyof typeof STAGES

export type VerifiedMetric = {
  label: Localized
  value: string
  condition: Localized
}

export type EngineeringDecision = {
  title: Localized
  decision: Localized
  tradeoff: Localized
}

export type ProjectEvidenceRecord = {
  id: string
  name: string
  stage: Stage
  version?: string
  license?: string
  flagship: boolean
  caseStudySlug?: string
  repositoryUrl?: string
  demoUrl?: string
  lastVerified: string
  summary: Localized
  businessProblem: Localized
  approach: Localized
  capabilities: Localized<readonly string[]>
  domains: readonly DomainId[]
  domainRoles: Partial<Record<DomainId, Localized>>
  technologies: readonly string[]
  evidence: {
    summary: Localized
    sourceLabel: Localized
    sourceUrl?: string
  }
  verifiedMetrics: readonly VerifiedMetric[]
  engineeringDecisions: readonly EngineeringDecision[]
  limitations: Localized<readonly string[]>
  limitSummary: Localized
  maturityNote: Localized
  releaseInfo: Localized
  image?: {
    src: string
    width: number
    height: number
    alt: Localized
    caption: Localized
  }
}

/**
 * Centralized source of truth for Living Architecture project evidence.
 * Consumed by the architecture explorer, homepage, flagship case studies,
 * Business Mission Explorer, search, and CV references.
 * Every claim is cross-checked against docs/PROJECT_EVIDENCE.md.
 */
export const PROJECT_EVIDENCE: readonly ProjectEvidenceRecord[] = [
  {
    id: 'reeprov',
    name: 'Reeprov',
    stage: 'public-beta',
    version: '0.2.0-beta.1',
    license: 'Apache-2.0',
    flagship: true,
    caseStudySlug: 'reeprov',
    repositoryUrl: 'https://github.com/RaulMermans/Reeprov',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Captures an agent run, replays the failure and tests the fix.',
      es: 'Captura la ejecución de un agente, reproduce el fallo y prueba la corrección.',
    },
    businessProblem: {
      en: 'An agent reports “done”, but a tool ran twice or the result is wrong. A trace shows what happened. It rarely gives a safe way to reproduce why or verify that a fix holds before release.',
      es: 'Un agente dice “hecho”, pero una herramienta se ejecutó dos veces o el resultado es incorrecto. Una traza muestra qué pasó. Rara vez permite reproducir el porqué con seguridad ni comprobar si la corrección aguanta antes de publicar.',
    },
    approach: {
      en: 'Reeprov records model, tool and retrieval calls, replays the run against those recordings, branches from the failing step with one controlled change, and compares both branches against explicit checks.',
      es: 'Reeprov graba las llamadas a modelos, herramientas y búsquedas, reproduce la ejecución con esas grabaciones, bifurca desde el paso fallido con un cambio controlado y compara ambas ramas con comprobaciones explícitas.',
    },
    capabilities: {
      en: [
        'Non-invasive capture of model, tool and retrieval calls from an external agent runtime.',
        'Deterministic replay against recorded external responses so incidents can be inspected without live side effects.',
        'Checkpoint branching from a specific step to test a prompt, policy or tool change in isolation.',
        'Side-by-side divergence diffing and explicit check suites for release gating.',
      ],
      es: [
        'Captura no invasiva de llamadas a modelos, herramientas y recuperación desde un runtime de agente externo.',
        'Repetición determinista contra respuestas grabadas para inspeccionar incidentes sin efectos secundarios en vivo.',
        'Bifurcación desde un paso concreto para probar un cambio de prompt, política o herramienta de forma aislada.',
        'Comparación lado a lado de la primera divergencia y suites de comprobación explícitas para decidir la publicación.',
      ],
    },
    domains: ['agents', 'reliability'],
    domainRoles: {
      agents: {
        en: 'Listens to the model and tool calls of an agent built elsewhere.',
        es: 'Escucha las llamadas a modelos y herramientas de un agente ajeno.',
      },
      reliability: {
        en: 'Replays the failed run, branches it and compares both results.',
        es: 'Repite la ejecución fallida, la bifurca y compara ambos resultados.',
      },
    },
    technologies: ['TypeScript', 'Python', 'SQLite', 'OpenTelemetry', 'React', 'Vitest'],
    evidence: {
      summary: {
        en: 'In documented synthetic incident INC-2041 (`docs/testing/S13-acceptance.md`), branching and changing the policy moved the run from 1 of 5 checks passed to 5 of 5.',
        es: 'En el incidente sintético documentado INC-2041 (`docs/testing/S13-acceptance.md`), bifurcar y cambiar la política llevó la ejecución de 1 de 5 comprobaciones superadas a 5 de 5.',
      },
      sourceLabel: {
        en: 'Repository: docs/CAPABILITIES.md and docs/testing/S13-acceptance.md',
        es: 'Repositorio: docs/CAPABILITIES.md y docs/testing/S13-acceptance.md',
      },
      sourceUrl: 'https://github.com/RaulMermans/Reeprov',
    },
    verifiedMetrics: [
      {
        label: { en: 'Synthetic incident INC-2041', es: 'Incidente sintético INC-2041' },
        value: '1/5 → 5/5',
        condition: {
          en: 'Bounded acceptance test after branching policy; not a production success rate.',
          es: 'Prueba de aceptación acotada tras bifurcar la política; no es una tasa de éxito en producción.',
        },
      },
      {
        label: { en: 'Public repository release', es: 'Versión pública en repositorio' },
        value: '0.2.0-beta.1',
        condition: {
          en: 'Apache-2.0. Published SDK packages remain at 0.1.0-beta.1.',
          es: 'Apache-2.0. Los paquetes SDK publicados siguen en 0.1.0-beta.1.',
        },
      },
    ],
    engineeringDecisions: [
      {
        title: { en: 'Record boundary calls instead of mocking everything', es: 'Grabar llamadas en la frontera en lugar de simular todo' },
        decision: {
          en: 'Capture inputs and outputs at tool, model and retrieval boundaries so the exact failure context can be replayed deterministically.',
          es: 'Capturar entradas y salidas en la frontera de herramientas, modelos y recuperación para repetir el contexto exacto del fallo de forma determinista.',
        },
        tradeoff: {
          en: 'Requires explicit redaction discipline before sharing traces outside a local environment.',
          es: 'Exige disciplina explícita de anonimización antes de compartir trazas fuera de un entorno local.',
        },
      },
      {
        title: { en: 'Branch at the first divergence', es: 'Bifurcar en la primera divergencia' },
        decision: {
          en: 'Allow replay to reuse verified prefix steps and execute only the changed branch forward.',
          es: 'Permitir que la repetición reutilice los pasos previos verificados y ejecute solo la rama modificada hacia delante.',
        },
        tradeoff: {
          en: 'Faster and cheaper diagnosis, but downstream checks must verify that no hidden state leaked across the boundary.',
          es: 'Diagnóstico más rápido y barato, pero las comprobaciones posteriores deben verificar que no haya estado oculto entre pasos.',
        },
      },
      {
        title: { en: 'Local-first storage before hosted telemetry', es: 'Almacenamiento local-first antes que telemetría alojada' },
        decision: {
          en: 'Keep run inspection, diffing and evaluation operable locally without a cloud dependency.',
          es: 'Mantener la inspección, comparación y evaluación operables en local sin depender de la nube.',
        },
        tradeoff: {
          en: 'No multi-tenant team server or hosted enterprise ingestion out of the box.',
          es: 'No incluye servidor multiusuario ni ingesta empresarial alojada de serie.',
        },
      },
    ],
    limitations: {
      en: [
        'Local-first public beta; interfaces and trace schemas may still change.',
        'The 1/5 to 5/5 result comes from a documented synthetic incident (INC-2041), not customer production telemetry.',
        'Published SDK packages remain at 0.1.0-beta.1 while the repository is at 0.2.0-beta.1.',
        'No external customer adoption or production SLA is claimed.',
      ],
      es: [
        'Beta pública local-first; las interfaces y los esquemas de traza aún pueden cambiar.',
        'El resultado de 1/5 a 5/5 procede de un incidente sintético documentado (INC-2041), no de telemetría de clientes en producción.',
        'Los paquetes SDK publicados siguen en 0.1.0-beta.1 mientras el repositorio está en 0.2.0-beta.1.',
        'No se afirma adopción externa de clientes ni SLA de producción.',
      ],
    },
    limitSummary: {
      en: 'Local-first beta. That result is a bounded test, not a production success rate.',
      es: 'Beta de uso local. Ese resultado es una prueba acotada, no una tasa de éxito en producción.',
    },
    maturityNote: {
      en: 'Public beta 0.2.0-beta.1 under Apache-2.0. Independent engineering project.',
      es: 'Beta pública 0.2.0-beta.1 bajo Apache-2.0. Proyecto de ingeniería independiente.',
    },
    releaseInfo: {
      en: 'Tag 0.2.0-beta.1 (Apache-2.0); SDK packages at 0.1.0-beta.1.',
      es: 'Etiqueta 0.2.0-beta.1 (Apache-2.0); paquetes SDK en 0.1.0-beta.1.',
    },
    image: {
      src: '/images/systems/reeprov-execution.webp',
      width: 1280,
      height: 720,
      alt: {
        en: 'Reeprov Studio with one recorded agent run open and its events in order.',
        es: 'Reeprov Studio con una ejecución de agente grabada y sus eventos en orden.',
      },
      caption: {
        en: 'Unmodified frame from the public Reeprov repository showing a recorded synthetic test run.',
        es: 'Captura sin modificar del repositorio público de Reeprov mostrando una ejecución de prueba sintética grabada.',
      },
    },
  },
  {
    id: 'cortex-aion',
    name: 'Cortex Aion',
    stage: 'release-candidate',
    version: '0.9.0-rc.1',
    flagship: true,
    caseStudySlug: 'cortex-aion',
    repositoryUrl: 'https://github.com/RaulMermans/cortex-aion',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Governed business intelligence, from a metric to an approved decision.',
      es: 'Inteligencia de negocio gobernada, de la métrica a la decisión aprobada.',
    },
    businessProblem: {
      en: 'A dashboard says revenue fell, but it does not tell you whether customers left, a pipeline failed, or someone changed a metric definition. AI summaries built on top of unchecked exports only hide the gap.',
      es: 'Un panel dice que bajaron los ingresos, pero no dice si se fueron clientes, falló un pipeline o alguien cambió la definición de una métrica. Los resúmenes de IA sobre exportaciones sin validar solo ocultan el problema.',
    },
    approach: {
      en: 'Cortex Aion defines each metric once, reconciles and quarantines bad records before they enter analytics, lets an AI analyst explain anomalies using only retrieved application evidence, and routes consequential actions through explicit human approval.',
      es: 'Cortex Aion define cada métrica una sola vez, concilia y pone en cuarentena los registros defectuosos antes de la analítica, permite a un analista de IA explicar anomalías citando solo evidencia recuperada por la aplicación y exige aprobación humana para las acciones relevantes.',
    },
    capabilities: {
      en: [
        'Governed metric definitions with traceable lineage back to source tables and quarantined exceptions.',
        'Read-only integration adapters for Databricks SQL and Azure Data Factory.',
        'Evidence-bound AI explanation layer that may cite only records retrieved by the application.',
        'Automated CI verification covering product workflows, statistical checks, backup and recovery.',
      ],
      es: [
        'Definiciones gobernadas de métricas con linaje trazable hasta tablas de origen y excepciones en cuarentena.',
        'Adaptadores de solo lectura para Databricks SQL y Azure Data Factory.',
        'Capa de explicación con IA ligada a evidencia que solo puede citar registros recuperados por la aplicación.',
        'Verificación automatizada en CI para flujos del producto, comprobaciones estadísticas, copia y recuperación.',
      ],
    },
    domains: ['data', 'agents', 'decision'],
    domainRoles: {
      data: {
        en: 'Lakehouse lab with quarantine and reconciled totals; read-only adapters for Databricks and Data Factory.',
        es: 'Laboratorio lakehouse con cuarentena y totales conciliados; adaptadores de solo lectura para Databricks y Data Factory.',
      },
      agents: {
        en: 'An agent explains a figure and may cite only evidence the application holds.',
        es: 'Un agente explica una cifra y solo puede citar evidencia que la aplicación conserva.',
      },
      decision: {
        en: 'Each metric has one definition, and a person approves what happens next.',
        es: 'Cada métrica tiene una definición y una persona aprueba el siguiente paso.',
      },
    },
    technologies: ['Python', 'FastAPI', 'PostgreSQL', 'Databricks SQL', 'Delta Lake', 'Azure Data Factory', 'Next.js', 'TypeScript'],
    evidence: {
      summary: {
        en: 'Repository CI tests product workflows, statistics, backup and recovery on every change. Historical lakehouse foundation (`docs/ACADEMIC_FOUNDATIONS.md`, October 2026) reconciled 105,275 records into 1,500 duplicates, 103,093 accepted and 682 quarantined.',
        es: 'La CI del repositorio prueba flujos del producto, estadística, copia y recuperación en cada cambio. La base académica lakehouse (`docs/ACADEMIC_FOUNDATIONS.md`, octubre de 2026) concilió 105.275 registros en 1.500 duplicados, 103.093 aceptados y 682 en cuarentena.',
      },
      sourceLabel: {
        en: 'Repository: docs/ARCHITECTURE.md, docs/SECURITY.md and docs/ACADEMIC_FOUNDATIONS.md',
        es: 'Repositorio: docs/ARCHITECTURE.md, docs/SECURITY.md y docs/ACADEMIC_FOUNDATIONS.md',
      },
      sourceUrl: 'https://github.com/RaulMermans/cortex-aion',
    },
    verifiedMetrics: [
      {
        label: { en: 'Historical lakehouse reconciliation', es: 'Conciliación histórica lakehouse' },
        value: '105,275 records',
        condition: {
          en: '1,500 duplicates + 103,093 accepted + 682 quarantined (October 2026 academic dataset, one execution, separate from current app).',
          es: '1.500 duplicados + 103.093 aceptados + 682 en cuarentena (conjunto académico de octubre de 2026, una ejecución, separado de la app actual).',
        },
      },
      {
        label: { en: 'Release candidate', es: 'Versión candidata' },
        value: '0.9.0-rc.1',
        condition: {
          en: 'No repository licence file yet; public demo is prepared, not deployed.',
          es: 'Sin archivo de licencia en el repositorio todavía; demo pública preparada, no desplegada.',
        },
      },
    ],
    engineeringDecisions: [
      {
        title: { en: 'Quarantine instead of silent dropping', es: 'Cuarentena en lugar de borrado silencioso' },
        decision: {
          en: 'Separate invalid and duplicate records into explicit quarantine tables so totals always reconcile to the raw count.',
          es: 'Separar registros inválidos y duplicados en tablas de cuarentena explícitas para que los totales siempre concilien con el bruto.',
        },
        tradeoff: {
          en: 'Adds storage and review overhead, but prevents silent revenue distortion in downstream dashboards.',
          es: 'Añade almacenamiento y revisión, pero evita distorsiones silenciosas en los cuadros de mando.',
        },
      },
      {
        title: { en: 'Read-only external adapters and evidence-only AI citations', es: 'Adaptadores externos de solo lectura y citas solo desde evidencia' },
        decision: {
          en: 'Restrict Databricks and Data Factory adapters to read-only inspection and constrain agent explanations to application-retrieved evidence.',
          es: 'Limitar los adaptadores de Databricks y Data Factory a solo lectura y restringir las explicaciones del agente a evidencia recuperada por la aplicación.',
        },
        tradeoff: {
          en: 'The agent cannot improvise answers outside governed metrics, which narrows scope in exchange for auditability.',
          es: 'El agente no puede improvisar respuestas fuera de las métricas gobernadas, lo que reduce alcance a cambio de auditabilidad.',
        },
      },
    ],
    limitations: {
      en: [
        'Screens and demonstrations use synthetic hospitality/business data, not real customer accounts.',
        'The private Azure instance supports a single owner; multi-tenant production use is not claimed.',
        'The public repository currently has no licence file, and the public demo is prepared rather than deployed.',
        'The 105,275-record reconciliation is a historical October 2026 academic dataset run, not live production traffic.',
      ],
      es: [
        'Las pantallas y demostraciones usan datos sintéticos de negocio, no cuentas reales de clientes.',
        'La instancia privada en Azure admite un único propietario; no se afirma uso multiusuario en producción.',
        'El repositorio público no incluye aún archivo de licencia y la demo pública está preparada, no desplegada.',
        'La conciliación de 105.275 registros corresponde a una ejecución académica histórica de octubre de 2026, no a tráfico real en producción.',
      ],
    },
    limitSummary: {
      en: 'Screens show synthetic data. The private Azure instance supports a single owner.',
      es: 'Las pantallas muestran datos sintéticos. La instancia privada en Azure admite un único propietario.',
    },
    maturityNote: {
      en: 'Release candidate 0.9.0-rc.1. Independent engineering system evolved from academic foundations.',
      es: 'Versión candidata 0.9.0-rc.1. Sistema de ingeniería independiente evolucionado desde una base académica.',
    },
    releaseInfo: {
      en: 'Tag 0.9.0-rc.1; no licence file in repository yet.',
      es: 'Etiqueta 0.9.0-rc.1; sin archivo de licencia en el repositorio todavía.',
    },
    image: {
      src: '/images/systems/cortex-aion-command-center.webp',
      width: 1440,
      height: 900,
      alt: {
        en: 'Cortex Aion command center with synthetic hotel revenue and two unusual days marked.',
        es: 'Centro de mando de Cortex Aion con ingresos hoteleros sintéticos y dos días inusuales marcados.',
      },
      caption: {
        en: 'Unmodified frame from the public Cortex Aion repository displaying synthetic hotel revenue anomalies.',
        es: 'Captura sin modificar del repositorio público de Cortex Aion mostrando anomalías sobre ingresos hoteleros sintéticos.',
      },
    },
  },
  {
    id: 'applied-ai-operations',
    name: 'Applied AI Operations',
    stage: 'release-candidate',
    version: '1.0.0-rc.1',
    license: 'MIT',
    flagship: true,
    caseStudySlug: 'applied-ai-operations',
    repositoryUrl: 'https://github.com/RaulMermans/applied-ai-operations',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Business workflows where AI drafts and only the approved result is written.',
      es: 'Flujos de negocio donde la IA redacta y solo se escribe el resultado aprobado.',
    },
    businessProblem: {
      en: 'Models are useful at drafting from messy case files and unsafe at taking consequential actions directly. Most automations collapse both roles into one step, leaving teams exposed to prompt injection and silent duplicate writes.',
      es: 'Los modelos son útiles para redactar a partir de expedientes complejos e inseguros para ejecutar acciones con impacto directo. La mayoría de automatizaciones junta ambos papeles en un solo paso, exponiendo al equipo a inyección de instrucciones y escrituras duplicadas.',
    },
    approach: {
      en: 'Applied AI Operations isolates case drafting from execution: the workflow pauses before any external write, binds the human approval cryptographically or structurally to the exact content, executes once with idempotency, and turns reviewer edits into regression cases.',
      es: 'Applied AI Operations separa la redacción de la ejecución: el flujo se detiene antes de cualquier escritura externa, vincula la aprobación humana al contenido exacto, ejecuta una sola vez con idempotencia y convierte las correcciones del revisor en casos de regresión.',
    },
    capabilities: {
      en: [
        'Scoped case-file drafting so the model sees only the documents belonging to the active ticket or operation.',
        'Mandatory approval gate before any write action, displaying source evidence next to the proposed draft.',
        'Content-bound authorization and single-execution guarantees so edited or stale proposals cannot execute twice.',
        'Audit trail and feedback loop that preserves reviewer corrections as regression tests.',
      ],
      es: [
        'Redacción acotada al expediente para que el modelo vea únicamente los documentos del caso activo.',
        'Control de aprobación obligatorio antes de cualquier escritura, mostrando la evidencia junto al borrador.',
        'Autorización ligada al contenido exacto y garantía de ejecución única para evitar escrituras duplicadas o caducadas.',
        'Registro de auditoría y bucle de mejora que guarda las correcciones humanas como pruebas de regresión.',
      ],
    },
    domains: ['agents', 'reliability', 'automation'],
    domainRoles: {
      agents: {
        en: 'A model drafts from the files of one case and nothing else.',
        es: 'Un modelo redacta con los archivos de un caso y nada más.',
      },
      reliability: {
        en: 'Permissions, audit records and corrections that become regression cases.',
        es: 'Permisos, registros de auditoría y correcciones que pasan a ser casos de regresión.',
      },
      automation: {
        en: 'The workflow stops before it writes and resumes after approval.',
        es: 'El flujo se detiene antes de escribir y continúa tras la aprobación.',
      },
    },
    technologies: ['TypeScript', 'PostgreSQL', 'OpenID Connect', 'Model Context Protocol', 'Docker', 'Playwright'],
    evidence: {
      summary: {
        en: 'In a documented injected-instruction test with a small local model (`docs/capabilities.md`), the model obeyed the malicious instruction in the draft, but the workflow halted at the approval gate and nothing was written.',
        es: 'En una prueba documentada de instrucción inyectada con un modelo local pequeño (`docs/capabilities.md`), el modelo obedeció la instrucción maliciosa en el borrador, pero el flujo se detuvo en el control de aprobación y no se escribió nada.',
      },
      sourceLabel: {
        en: 'Repository: docs/capabilities.md and injected-instruction test record',
        es: 'Repositorio: docs/capabilities.md y registro de prueba de instrucción inyectada',
      },
      sourceUrl: 'https://github.com/RaulMermans/applied-ai-operations',
    },
    verifiedMetrics: [
      {
        label: { en: 'Injected-instruction test', es: 'Prueba de instrucción inyectada' },
        value: '0 unauthorized writes',
        condition: {
          en: 'Small local model obeyed injection in draft; approval gate held and blocked execution.',
          es: 'Un modelo local pequeño obedeció la inyección en el borrador; el control de aprobación retuvo y bloqueó la ejecución.',
        },
      },
      {
        label: { en: 'Release candidate', es: 'Versión candidata' },
        value: '1.0.0-rc.1',
        condition: {
          en: 'MIT licence. Tested on synthetic workflows; not published on npm.',
          es: 'Licencia MIT. Probado en flujos sintéticos; no publicado en npm.',
        },
      },
    ],
    engineeringDecisions: [
      {
        title: { en: 'Bind approval to the exact payload', es: 'Vincular la aprobación al contenido exacto' },
        decision: {
          en: 'Approve the exact normalized write payload rather than a generic “continue” signal, and execute it at most once.',
          es: 'Aprobar el contenido normalizado exacto de escritura en lugar de una señal genérica de continuar, y ejecutarlo como máximo una vez.',
        },
        tradeoff: {
          en: 'Adds a human latency step on consequential writes, which is intentional wherever an error is costly.',
          es: 'Añade latencia humana en escrituras relevantes, algo intencionado cuando un error resulta costoso.',
        },
      },
      {
        title: { en: 'Assume the model can be tricked', es: 'Asumir que el modelo puede ser engañado' },
        decision: {
          en: 'Enforce permissions, scope and stop boundaries in deterministic application code instead of relying on prompt wording.',
          es: 'Aplicar permisos, alcance y límites de parada en código determinista en lugar de confiar en la redacción del prompt.',
        },
        tradeoff: {
          en: 'Requires explicit schema and policy definitions per workflow rather than an open-ended autonomous agent.',
          es: 'Exige definir esquemas y políticas explícitas por flujo en lugar de un agente autónomo abierto.',
        },
      },
    ],
    limitations: {
      en: [
        'Tested with synthetic case workflows and local models, not external customer production systems.',
        'Not yet published as an npm package; adoption outside the project is unverified.',
        'Requires human review capacity for gated actions; not designed for unattended high-volume writes.',
      ],
      es: [
        'Probado con flujos de casos sintéticos y modelos locales, no en sistemas de producción de clientes externos.',
        'Aún no publicado como paquete npm; su uso fuera del proyecto no está verificado.',
        'Requiere capacidad de revisión humana para acciones con control; no está pensado para escrituras masivas sin supervisión.',
      ],
    },
    limitSummary: {
      en: 'Tested with synthetic data. Not yet on npm, and use outside the project is unverified.',
      es: 'Probado con datos sintéticos. Aún no está en npm y su uso fuera del proyecto no está verificado.',
    },
    maturityNote: {
      en: 'Release candidate 1.0.0-rc.1 under MIT licence. Independent engineering project.',
      es: 'Versión candidata 1.0.0-rc.1 bajo licencia MIT. Proyecto de ingeniería independiente.',
    },
    releaseInfo: {
      en: 'Tag 1.0.0-rc.1 (MIT); not published on npm.',
      es: 'Etiqueta 1.0.0-rc.1 (MIT); no publicado en npm.',
    },
    image: {
      src: '/images/systems/applied-ai-operations-run.webp',
      width: 1440,
      height: 900,
      alt: {
        en: 'Applied AI Operations Studio with a support workflow waiting at its approval step.',
        es: 'Studio de Applied AI Operations con un flujo de soporte detenido en su paso de aprobación.',
      },
      caption: {
        en: 'Unmodified frame from the public Applied AI Operations repository showing a synthetic workflow paused for approval.',
        es: 'Captura sin modificar del repositorio público de Applied AI Operations mostrando un flujo sintético detenido para aprobación.',
      },
    },
  },
  {
    id: 'iris',
    name: 'IRIS',
    stage: 'private',
    flagship: true,
    caseStudySlug: 'iris',
    repositoryUrl: 'https://github.com/RaulMermans/IRIS-OS',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Personal agent orchestration with a governed work queue. The architecture is public.',
      es: 'Orquestación personal de agentes con una cola de trabajo gobernada. La arquitectura es pública.',
    },
    businessProblem: {
      en: 'Commitments spread across email, calendar, tasks and projects make it difficult to decide what deserves attention and what can safely be delegated to specialist agents without losing human authority.',
      es: 'Los compromisos repartidos entre correo, calendario, tareas y proyectos dificultan decidir qué merece atención y qué puede delegarse a agentes especialistas sin perder el control humano.',
    },
    approach: {
      en: 'IRIS separates attention triage from action execution: signals are deduplicated and scored into P0–P3 work-queue bands, bounded specialists prepare proposals within scoped workspace context, and one common action pipeline enforces policy, approval, execution and verification.',
      es: 'IRIS separa el triaje de atención de la ejecución: las señales se deduplican y puntúan en bandas P0–P3, los especialistas acotados preparan propuestas con contexto limitado y un único pipeline de acciones aplica política, aprobación, ejecución y verificación.',
    },
    capabilities: {
      en: [
        'Evidence-backed attention pipeline organizing incoming signals into P0–P3 priority bands.',
        'Role-separated specialist agents (research, analysis, planning, critique, CRM, code) sharing one governed queue.',
        'Provenance-tracked memory lifecycles (working, episodic, semantic, procedural) requiring review for durable promotion.',
        'Action pipeline distinguishing proposal, authorization, execution, verification, rollback and escalation.',
      ],
      es: [
        'Pipeline de atención basado en evidencia que ordena señales entrantes en bandas de prioridad P0–P3.',
        'Especialistas con funciones separadas (investigación, análisis, planificación, crítica, CRM, código) sobre una cola gobernada.',
        'Ciclos de memoria con procedencia (trabajo, episódica, semántica, procedural) y revisión humana para memoria duradera.',
        'Pipeline de acciones que separa propuesta, autorización, ejecución, verificación, reversión y escalado.',
      ],
    },
    domains: ['agents', 'automation'],
    domainRoles: {
      agents: {
        en: 'Specialist roles share one prioritised work queue.',
        es: 'Varios especialistas comparten una cola de trabajo priorizada.',
      },
      automation: {
        en: 'Proposed actions pass policy, approval, execution and verification.',
        es: 'Las acciones propuestas pasan por política, aprobación, ejecución y verificación.',
      },
    },
    technologies: ['TypeScript', 'Node.js', 'SQLite', 'Model Context Protocol', 'Ollama'],
    evidence: {
      summary: {
        en: 'Public architecture edition (`IRIS-OS`) with re-authored design documentation, illustrative TypeScript contracts and synthetic walkthroughs. Private runtime and personal integrations remain private.',
        es: 'Edición pública de arquitectura (`IRIS-OS`) con documentación de diseño reescrita, contratos TypeScript ilustrativos y recorridos sintéticos. El runtime privado y las integraciones personales permanecen privados.',
      },
      sourceLabel: {
        en: 'Public architecture repository: RaulMermans/IRIS-OS',
        es: 'Repositorio público de arquitectura: RaulMermans/IRIS-OS',
      },
      sourceUrl: 'https://github.com/RaulMermans/IRIS-OS',
    },
    verifiedMetrics: [
      {
        label: { en: 'Priority queue structure', es: 'Estructura de cola priorizada' },
        value: 'P0 – P3 bands',
        condition: {
          en: 'Documented architecture contract in IRIS-OS; no aggregate evaluation pass rate is claimed.',
          es: 'Contrato de arquitectura documentado en IRIS-OS; no se afirma una tasa agregada de éxito.',
        },
      },
      {
        label: { en: 'Publication boundary', es: 'Límite de publicación' },
        value: 'Public architecture',
        condition: {
          en: 'Private personal runtime is not publicly available or externally audited.',
          es: 'El runtime personal privado no es público ni cuenta con auditoría externa.',
        },
      },
    ],
    engineeringDecisions: [
      {
        title: { en: 'Separate proposing an action from authorizing it', es: 'Separar proponer una acción de autorizarla' },
        decision: {
          en: 'Route every specialist proposal through one policy and approval layer so no individual agent can self-authorize writes.',
          es: 'Pasar toda propuesta de especialista por una capa única de política y aprobación para que ningún agente autorice escrituras por sí mismo.',
        },
        tradeoff: {
          en: 'Limits fully autonomous background execution by design in favor of bounded, inspectable delegation.',
          es: 'Limita por diseño la ejecución autónoma en segundo plano a favor de una delegación acotada e inspeccionable.',
        },
      },
      {
        title: { en: 'Memory cannot escalate its own permissions', es: 'La memoria no puede ampliar sus propios permisos' },
        decision: {
          en: 'Attach scope, provenance, timestamp and confidence to memory records, and require human review before durable promotion.',
          es: 'Asociar alcance, procedencia, fecha y confianza a cada registro de memoria y exigir revisión humana antes de consolidarlo.',
        },
        tradeoff: {
          en: 'Slower personalization, but prevents stale or injected context from turning into urgent autonomous tasks.',
          es: 'Personalización más lenta, pero evita que contexto obsoleto o inyectado genere tareas urgentes autónomas.',
        },
      },
    ],
    limitations: {
      en: [
        'Private personal system; the public IRIS-OS repository publishes architecture, contracts and synthetic walkthroughs, not the private runtime.',
        'Expanded multi-agent autonomy beyond bounded proposals remains experimental/planned and is not claimed as production-ready.',
        'Evaluation scenarios are documented contracts; no live pass rate or external benchmark is claimed.',
      ],
      es: [
        'Sistema personal privado; el repositorio público IRIS-OS publica arquitectura, contratos y recorridos sintéticos, no el runtime privado.',
        'La autonomía multiagente más allá de propuestas acotadas sigue siendo experimental o planificada y no se presenta como lista para producción.',
        'Los escenarios de evaluación son contratos documentados; no se afirma tasa de éxito en vivo ni benchmark externo.',
      ],
    },
    limitSummary: {
      en: 'Private runtime; public IRIS-OS repository contains architecture, contracts and synthetic examples only.',
      es: 'Runtime privado; el repositorio público IRIS-OS contiene solo arquitectura, contratos y ejemplos sintéticos.',
    },
    maturityNote: {
      en: 'Private system with public architecture edition (IRIS-OS).',
      es: 'Sistema privado con edición pública de arquitectura (IRIS-OS).',
    },
    releaseInfo: {
      en: 'Public architecture showcase (IRIS-OS); private runtime not distributed.',
      es: 'Muestra pública de arquitectura (IRIS-OS); runtime privado no distribuido.',
    },
    image: {
      src: '/images/case-studies/iris/overview.svg',
      width: 1200,
      height: 720,
      alt: {
        en: 'Public IRIS architecture diagram from signals and attention through a work queue, proposals, authorization, and trace.',
        es: 'Diagrama público de IRIS: señales, atención, cola de trabajo, propuestas, autorización y trazas.',
      },
      caption: {
        en: 'Illustrative public architecture model of the governed IRIS workflow; private data and runtime are not shown.',
        es: 'Modelo público ilustrativo del flujo gobernado de IRIS; no muestra datos ni el runtime privados.',
      },
    },
  },
  {
    id: 'halo-control',
    name: 'HALO Control',
    stage: 'private',
    flagship: true,
    caseStudySlug: 'halo-control',
    repositoryUrl: 'https://github.com/RaulMermans/AMD-HALO-Control',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Control plane for local models on one workstation. Supervised hardware pilot; public architecture.',
      es: 'Plano de control para modelos locales en una estación. Piloto supervisado en hardware; arquitectura pública.',
    },
    businessProblem: {
      en: 'When multiple local AI workloads share one workstation, separate endpoints and ad-hoc logs make it impossible to see who is authorized to call which model, how requests are routed, or where hardware pressure originates.',
      es: 'Cuando varias cargas de IA local comparten una estación, los endpoints y registros separados impiden ver quién puede usar cada modelo, cómo se enrutan las peticiones o de dónde viene la presión sobre el hardware.',
    },
    approach: {
      en: 'HALO Control places a headless control plane between local workloads and an OpenAI-compatible runtime: registered models, deterministic capability routing, workload authorization, SQLite activity history, and telemetry tagged by evidence class.',
      es: 'HALO Control sitúa un plano de control headless entre las cargas locales y un runtime compatible con OpenAI: registro de modelos, enrutamiento determinista por capacidad, autorización de cargas, historial en SQLite y telemetría etiquetada por clase de evidencia.',
    },
    capabilities: {
      en: [
        'Central model registry separating registered declarations from verified live availability.',
        'Deterministic capability routing (e.g. coding, vision) with explicit unroutable errors.',
        'Application-level workload authorization and metadata-only SQLite activity history.',
        'Read-only Control Room UI tagging every telemetry reading as hardware-real, local-real, simulated or unavailable.',
      ],
      es: [
        'Registro central de modelos que separa lo declarado de la disponibilidad real verificada.',
        'Enrutamiento determinista por capacidad (por ejemplo programación o visión) con errores explícitos si no hay ruta.',
        'Autorización por aplicación e historial de actividad en SQLite solo con metadatos.',
        'Control Room de solo lectura que etiqueta cada telemetría como hardware real, local real, simulada o no disponible.',
      ],
    },
    domains: ['infrastructure', 'reliability'],
    domainRoles: {
      infrastructure: {
        en: 'Routes each request by capability to a model registered on one workstation.',
        es: 'Dirige cada petición por capacidad a un modelo registrado en una estación.',
      },
      reliability: {
        en: 'Marks every reading as measured, simulated or unavailable.',
        es: 'Marca cada lectura como medida, simulada o no disponible.',
      },
    },
    technologies: ['TypeScript', 'Node.js', 'SQLite', 'Ollama', 'OpenAI-compatible API', 'Docker'],
    evidence: {
      summary: {
        en: 'Public architecture edition (`AMD-HALO-Control`) with sanitized acceptance record of a supervised single-host AMD Halo physical pilot on 21–22 November 2026 (4B-class inference and governed 14B-class runtime lifecycle).',
        es: 'Edición pública de arquitectura (`AMD-HALO-Control`) con registro depurado de un piloto físico supervisado en una sola estación AMD Halo el 21–22 de noviembre de 2026 (inferencia clase 4B y ciclo de vida gobernado de runtime clase 14B).',
      },
      sourceLabel: {
        en: 'Public architecture repository: RaulMermans/AMD-HALO-Control',
        es: 'Repositorio público de arquitectura: RaulMermans/AMD-HALO-Control',
      },
      sourceUrl: 'https://github.com/RaulMermans/AMD-HALO-Control',
    },
    verifiedMetrics: [
      {
        label: { en: 'Supervised physical pilot', es: 'Piloto físico supervisado' },
        value: '21–22 Nov 2026',
        condition: {
          en: 'Single AMD Halo host; 4B-class inference and governed 14B-class lifecycle. Not a saturation benchmark.',
          es: 'Una sola estación AMD Halo; inferencia clase 4B y ciclo de vida gobernado clase 14B. No es una prueba de saturación.',
        },
      },
      {
        label: { en: 'Telemetry provenance', es: 'Procedencia de telemetría' },
        value: '4 evidence classes',
        condition: {
          en: 'Hardware-real, local-real, simulated, or unavailable; public Control Room uses synthetic fixtures.',
          es: 'Hardware real, local real, simulada o no disponible; Control Room pública usa fixtures sintéticos.',
        },
      },
    ],
    engineeringDecisions: [
      {
        title: { en: 'Tag telemetry with its evidence class', es: 'Etiquetar la telemetría con su clase de evidencia' },
        decision: {
          en: 'Require every metric in the Control Room to declare whether it is measured on hardware, measured locally, mocked, or unavailable.',
          es: 'Exigir que cada métrica de Control Room declare si procede de hardware real, entorno local, simulación o si no está disponible.',
        },
        tradeoff: {
          en: 'Adds schema verbosity, but prevents fallback fixtures from ever being mistaken for live workstation readings.',
          es: 'Añade verbosidad al esquema, pero impide confundir valores de respaldo con lecturas reales del equipo.',
        },
      },
      {
        title: { en: 'Keep registration separate from availability', es: 'Separar el registro de la disponibilidad' },
        decision: {
          en: 'Treat model registration as declared intent and return an explicit error when a requested capability has no healthy route.',
          es: 'Tratar el registro de un modelo como intención declarada y devolver un error explícito cuando una capacidad no tiene ruta activa.',
        },
        tradeoff: {
          en: 'Callers must handle explicit routing refusals instead of silent fallback to an unintended model.',
          es: 'Los clientes deben gestionar rechazos explícitos en lugar de caer silenciosamente en un modelo no previsto.',
        },
      },
    ],
    limitations: {
      en: [
        'Single-host supervised pilot only; no multi-host orchestration, sustained production uptime, or saturation benchmark is claimed.',
        'The public repository omits the private runtime implementation and raw host telemetry logs.',
        'The public Control Room screenshot and fixtures are synthetic.',
      ],
      es: [
        'Solo piloto supervisado en un único equipo; no se afirma orquestación multihost, operación sostenida en producción ni pruebas de saturación.',
        'El repositorio público omite la implementación privada del runtime y los registros brutos del equipo.',
        'La captura pública de Control Room y sus fixtures son sintéticos.',
      ],
    },
    limitSummary: {
      en: 'One supervised single-host pilot (Nov 2026); not production-ready or multi-host.',
      es: 'Un piloto supervisado en una sola máquina (nov. 2026); no es producción ni multihost.',
    },
    maturityNote: {
      en: 'Private system with public architecture edition (AMD-HALO-Control).',
      es: 'Sistema privado con edición pública de arquitectura (AMD-HALO-Control).',
    },
    releaseInfo: {
      en: 'Public architecture showcase (AMD-HALO-Control); private runtime not distributed.',
      es: 'Muestra pública de arquitectura (AMD-HALO-Control); runtime privado no distribuido.',
    },
    image: {
      src: '/images/case-studies/halo-control/proof/control-room.png',
      width: 1440,
      height: 940,
      alt: {
        en: 'Synthetic HALO Control Room showing telemetry, model registry, capability routing, workloads, and recent activity.',
        es: 'Control Room sintética de HALO con telemetría, registro de modelos, rutas por capacidad, cargas y actividad reciente.',
      },
      caption: {
        en: 'Public Control Room recreation built from synthetic state; values are not live AMD Halo readings.',
        es: 'Recreación pública de Control Room con estado sintético; los valores no son lecturas reales de una estación AMD Halo.',
      },
    },
  },
  {
    id: 'opstwin',
    name: 'OpsTwin',
    stage: 'prototype',
    license: 'MIT',
    flagship: true,
    caseStudySlug: 'opstwin',
    repositoryUrl: 'https://github.com/RaulMermans/OpsTwin',
    demoUrl: 'https://ops-twin.vercel.app',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Simulates staffing and workflow changes before a live pilot.',
      es: 'Simula cambios de plantilla y de flujo antes de un piloto real.',
    },
    businessProblem: {
      en: 'Operational dashboards tell teams what happened last month, not how queues, wait times and SLA compliance will react when demand spikes or staffing changes. Running a live operational trial without modelling tradeoffs is slow and costly.',
      es: 'Los cuadros de mando operativos explican qué pasó el mes anterior, pero no cómo reaccionarán las colas, las esperas y los SLA si sube la demanda o cambia la plantilla. Probar cambios directamente en operación es lento y caro.',
    },
    approach: {
      en: 'OpsTwin runs paired, seeded discrete-event simulations comparing a baseline operation against candidate staffing or workflow interventions under identical demand arrivals, showing uncertainty next to every result.',
      es: 'OpsTwin ejecuta simulaciones discretas emparejadas y con semilla que comparan una línea base con cambios de plantilla o flujo bajo exactamente la misma demanda, mostrando la incertidumbre junto a cada resultado.',
    },
    capabilities: {
      en: [
        'Paired baseline-vs-intervention comparison under matched seeded demand schedules.',
        'Discrete-event queue modelling (SimPy) for staffing, capacity, and processing-time tradeoffs.',
        'Versioned API contracts and integrity checks between FastAPI simulation engine and Next.js interface.',
        'Explicit uncertainty bounds and model assumptions displayed alongside comparative metrics.',
      ],
      es: [
        'Comparación emparejada entre línea base e intervención bajo la misma demanda sintética con semilla.',
        'Modelado de colas por eventos discretos (SimPy) para analizar plantilla, capacidad y tiempos de atención.',
        'Contratos de API versionados y comprobaciones de integridad entre el motor FastAPI y la interfaz Next.js.',
        'Márgenes de incertidumbre y supuestos del modelo mostrados junto a cada métrica comparativa.',
      ],
    },
    domains: ['decision'],
    domainRoles: {
      decision: {
        en: 'Compares staffing and workflow options under the same simulated demand.',
        es: 'Compara opciones de plantilla y de flujo con la misma demanda simulada.',
      },
    },
    technologies: ['Python', 'SimPy', 'FastAPI', 'Pydantic', 'Next.js', 'React', 'TypeScript'],
    evidence: {
      summary: {
        en: 'Public MIT repository and deployed prototype (`ops-twin.vercel.app`) with paired discrete-event simulation engine and versioned contracts. Internal test checkpoint recorded 247 backend and 172 frontend tests passing (internal verification, not customer adoption).',
        es: 'Repositorio público MIT y prototipo desplegado (`ops-twin.vercel.app`) con motor de simulación discreta emparejada y contratos versionados. El último punto interno registró 247 tests de backend y 172 de frontend (verificación interna, no adopción de clientes).',
      },
      sourceLabel: {
        en: 'Repository: RaulMermans/OpsTwin and deployed prototype',
        es: 'Repositorio: RaulMermans/OpsTwin y prototipo desplegado',
      },
      sourceUrl: 'https://github.com/RaulMermans/OpsTwin',
    },
    verifiedMetrics: [
      {
        label: { en: 'Simulation method', es: 'Método de simulación' },
        value: 'Paired seeded runs',
        condition: {
          en: 'Deterministic/seeded synthetic scenarios; illustrative comparison, not real commercial outcomes.',
          es: 'Escenarios sintéticos deterministas con semilla; comparación ilustrativa, no resultados comerciales reales.',
        },
      },
      {
        label: { en: 'Public prototype', es: 'Prototipo público' },
        value: 'MIT · Live demo',
        condition: {
          en: 'Not deployed in a live commercial operation.',
          es: 'No desplegado en una operación comercial real.',
        },
      },
    ],
    engineeringDecisions: [
      {
        title: { en: 'Paired scenarios with identical arrivals', es: 'Escenarios emparejados con llegadas idénticas' },
        decision: {
          en: 'Feed the exact same seeded demand stream into both baseline and intervention runs so differences reflect the operational change rather than random noise.',
          es: 'Alimentar la línea base y la intervención con la misma secuencia de demanda con semilla para que la diferencia refleje el cambio operativo y no ruido aleatorio.',
        },
        tradeoff: {
          en: 'Still depends on simplifying arrival and service-time assumptions that must be calibrated before real operational use.',
          es: 'Sigue dependiendo de supuestos simplificados de llegada y servicio que deben calibrarse antes de un uso operativo real.',
        },
      },
      {
        title: { en: 'Support human comparison, never autonomous decisions', es: 'Apoyar la comparación humana, nunca decidir en automático' },
        decision: {
          en: 'Present wait times, utilization and SLA breach shifts side by side with stated limitations instead of issuing an automated staffing directive.',
          es: 'Presentar esperas, utilización e incumplimiento de SLA lado a lado con sus límites declarados en lugar de emitir una orden automática de plantilla.',
        },
        tradeoff: {
          en: 'Requires an operator to weigh cost against service quality rather than offering a single opaque score.',
          es: 'Exige que un responsable valore coste frente a calidad de servicio en lugar de ofrecer una única puntuación opaca.',
        },
      },
    ],
    limitations: {
      en: [
        'Prototype built on synthetic support-operation scenarios; not validated in a live commercial operation.',
        'Simulated wait-time, throughput or backlog shifts are illustrative model outputs, not verified commercial savings.',
        'Internal automated test counts verify code behavior only and do not imply production-scale reliability or adoption.',
      ],
      es: [
        'Prototipo construido sobre escenarios sintéticos de soporte; no validado en una operación comercial real.',
        'Los cambios simulados en espera, rendimiento o cola acumulada son salidas ilustrativas del modelo, no ahorros comerciales verificados.',
        'Los tests automatizados internos verifican el comportamiento del código y no implican fiabilidad a escala de producción ni adopción.',
      ],
    },
    limitSummary: {
      en: 'Synthetic prototype; not tested in a live commercial operation.',
      es: 'Prototipo sintético; no probado en una operación comercial real.',
    },
    maturityNote: {
      en: 'Public prototype (MIT) with deployed interactive demo.',
      es: 'Prototipo público (MIT) con demo interactiva desplegada.',
    },
    releaseInfo: {
      en: 'Public prototype (MIT) on GitHub and Vercel.',
      es: 'Prototipo público (MIT) en GitHub y Vercel.',
    },
    image: {
      src: '/images/case-studies/opstwin/thumb.webp',
      width: 1672,
      height: 941,
      alt: {
        en: 'OpsTwin operational scenario comparison workspace showing synthetic baseline and intervention metrics.',
        es: 'Espacio de comparación de escenarios operativos de OpsTwin con métricas sintéticas de línea base e intervención.',
      },
      caption: {
        en: 'OpsTwin prototype interface displaying synthetic baseline-vs-intervention simulation results.',
        es: 'Interfaz del prototipo OpsTwin mostrando resultados sintéticos de comparación entre línea base e intervención.',
      },
    },
  },
  {
    id: 'open-vs-code',
    name: 'Open VS Code',
    stage: 'private',
    flagship: false,
    caseStudySlug: 'local-ai-coding-agent',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Coding agent for local open-weight models, with reviewed patches and bounded context.',
      es: 'Agente de programación para modelos locales de pesos abiertos, con parches revisados y contexto acotado.',
    },
    businessProblem: {
      en: 'Local coding models need structured repository tools, turn budgets and patch review rather than an unbounded chat window.',
      es: 'Los modelos locales de programación necesitan herramientas de repositorio estructuradas, límite de turnos y revisión de parches en lugar de un chat sin límites.',
    },
    approach: {
      en: 'An editor-independent TypeScript runtime with a local OpenAI-compatible gateway, bounded context compiler, permission checks and reviewed patches.',
      es: 'Runtime TypeScript independiente del editor con gateway local compatible con OpenAI, compilador de contexto acotado, control de permisos y parches revisados.',
    },
    capabilities: {
      en: ['Local open-weight model gateway', 'Bounded context compiler', 'Reviewed patch mutation and turn budgets'],
      es: ['Gateway para modelos locales de pesos abiertos', 'Compilador de contexto acotado', 'Mutación mediante parches revisados y límite de turnos'],
    },
    domains: ['infrastructure', 'agents'],
    domainRoles: {
      infrastructure: { en: 'One gateway for locally served open-weight models.', es: 'Una única entrada para modelos de pesos abiertos servidos en local.' },
      agents: { en: 'A coding agent with a turn budget, bounded context and reviewed patches.', es: 'Un agente de programación con turnos limitados, contexto acotado y parches revisados.' },
    },
    technologies: ['TypeScript', 'Node.js', 'Ollama'],
    evidence: {
      summary: { en: 'Case study "Local AI Coding Agent" documenting a 24-task read-only corpus and 30-case deterministic baseline.', es: 'Caso de estudio "Local AI Coding Agent" con un corpus de 24 tareas de solo lectura y una base determinista de 30 casos.' },
      sourceLabel: { en: 'Case study: Local AI Coding Agent', es: 'Caso de estudio: Local AI Coding Agent' },
    },
    verifiedMetrics: [],
    engineeringDecisions: [],
    limitations: {
      en: ['Private prototype; no public repository or release.'],
      es: ['Prototipo privado; sin repositorio ni lanzamiento público.'],
    },
    limitSummary: { en: 'Private prototype; no public repository or release.', es: 'Prototipo privado; sin repositorio ni lanzamiento público.' },
    maturityNote: { en: 'Private prototype.', es: 'Prototipo privado.' },
    releaseInfo: { en: 'Private prototype.', es: 'Prototipo privado.' },
  },
  {
    id: 'virtual-insanity',
    name: 'Virtual Insanity',
    stage: 'experimental',
    version: '0.6.0a1',
    license: 'Apache-2.0',
    flagship: false,
    repositoryUrl: 'https://github.com/RaulMermans/virtual-insanity',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Local agent that works across tools, a browser and an isolated desktop.',
      es: 'Agente local que trabaja con herramientas, un navegador y un escritorio aislado.',
    },
    businessProblem: {
      en: 'Testing how far fully local open-weight agents can operate tools, browsers and isolated desktops without cloud APIs.',
      es: 'Comprobar hasta dónde pueden operar herramientas, navegadores y escritorios aislados los agentes locales de pesos abiertos sin APIs en la nube.',
    },
    approach: {
      en: 'Experimental local agent harness combining tool calling, browser automation and an optional offline isolated desktop.',
      es: 'Entorno experimental local que combina llamadas a herramientas, automatización de navegador y un escritorio aislado opcional sin conexión.',
    },
    capabilities: {
      en: ['Local tool calling and planning', 'Browser interaction', 'Optional offline isolated desktop'],
      es: ['Planificación y llamadas a herramientas en local', 'Interacción con navegador', 'Escritorio aislado opcional sin conexión'],
    },
    domains: ['agents', 'automation'],
    domainRoles: {
      agents: { en: 'Plans and works with tools, a browser and files.', es: 'Planifica y trabaja con herramientas, un navegador y archivos.' },
      automation: { en: 'Operates software inside an isolated desktop.', es: 'Maneja software dentro de un escritorio aislado.' },
    },
    technologies: ['Python', 'Ollama', 'Docker', 'Playwright'],
    evidence: {
      summary: { en: 'Scored 30% (6 of 20) on the Hugging Face Agents Course evaluation, running fully locally.', es: 'Obtuvo un 30% (6 de 20) en la evaluación del curso de agentes de Hugging Face, ejecutándose totalmente en local.' },
      sourceLabel: { en: 'Repository: RaulMermans/virtual-insanity', es: 'Repositorio: RaulMermans/virtual-insanity' },
      sourceUrl: 'https://github.com/RaulMermans/virtual-insanity',
    },
    verifiedMetrics: [
      {
        label: { en: 'HF Agents Course eval (local)', es: 'Evaluación curso agentes HF (local)' },
        value: '30% (6/20)',
        condition: { en: 'Fully local open-weight run; not a general benchmark claim.', es: 'Ejecución local de pesos abiertos; no es un benchmark general.' },
      },
    ],
    engineeringDecisions: [],
    limitations: {
      en: ['Experimental research-grade project (0.6.0a1); expected to break and not general computer use.'],
      es: ['Proyecto experimental de investigación (0.6.0a1); puede fallar y no es uso general de escritorio.'],
    },
    limitSummary: { en: 'Experimental 0.6.0a1; isolated offline desktop only, not general computer use.', es: 'Experimental 0.6.0a1; escritorio aislado sin conexión, no uso general.' },
    maturityNote: { en: 'Experimental 0.6.0a1 (Apache-2.0).', es: 'Experimental 0.6.0a1 (Apache-2.0).' },
    releaseInfo: { en: 'Tag 0.6.0a1 (Apache-2.0).', es: 'Etiqueta 0.6.0a1 (Apache-2.0).' },
  },
  {
    id: 'demandos',
    name: 'DemandOS',
    stage: 'prototype',
    flagship: false,
    caseStudySlug: 'demandos',
    repositoryUrl: 'https://github.com/RaulMermans/demand-OS',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Demand forecasts and stockout risk from synthetic commerce records.',
      es: 'Previsión de demanda y riesgo de rotura de stock con datos sintéticos de comercio.',
    },
    businessProblem: {
      en: 'Inventory teams struggle to turn messy commerce exports into auditable reorder signals with visible forecast error.',
      es: 'Los equipos de inventario tienen dificultades para convertir exportaciones de comercio en señales de reposición auditables con error visible.',
    },
    approach: {
      en: 'Deterministic ML pipeline that prepares synthetic commerce records, computes demand forecasts and flags stockout risk with error metrics exposed.',
      es: 'Pipeline determinista de ML que prepara registros sintéticos de comercio, calcula previsiones de demanda y señala riesgo de rotura con el error a la vista.',
    },
    capabilities: {
      en: ['Commerce data preparation', 'Demand forecasting with visible error', 'Auditable reorder risk signals'],
      es: ['Preparación de datos de comercio', 'Previsión de demanda con error visible', 'Señales auditables de riesgo de reposición'],
    },
    domains: ['data', 'decision'],
    domainRoles: {
      data: { en: 'Prepares synthetic commerce records for forecasting.', es: 'Prepara registros sintéticos de comercio para la previsión.' },
      decision: { en: 'Forecasts demand and flags stockout risk, with its error shown.', es: 'Prevé la demanda y señala el riesgo de rotura, con su error a la vista.' },
    },
    technologies: ['Python', 'scikit-learn', 'pandas', 'FastAPI', 'Next.js'],
    evidence: {
      summary: { en: 'Public repository and case study built on synthetic commerce records.', es: 'Repositorio público y caso de estudio sobre datos sintéticos de comercio.' },
      sourceLabel: { en: 'Repository: RaulMermans/demand-OS', es: 'Repositorio: RaulMermans/demand-OS' },
      sourceUrl: 'https://github.com/RaulMermans/demand-OS',
    },
    verifiedMetrics: [],
    engineeringDecisions: [],
    limitations: {
      en: ['Synthetic commerce records only; no accuracy on real demand is claimed.'],
      es: ['Solo registros sintéticos de comercio; no se afirma precisión sobre demanda real.'],
    },
    limitSummary: { en: 'Synthetic records; no accuracy on real demand claimed.', es: 'Registros sintéticos; no se afirma precisión sobre demanda real.' },
    maturityNote: { en: 'Public portfolio prototype.', es: 'Prototipo público de portfolio.' },
    releaseInfo: { en: 'Public repository prototype.', es: 'Prototipo en repositorio público.' },
  },
  {
    id: 'relay',
    name: 'Relay',
    stage: 'private',
    flagship: false,
    caseStudySlug: 'relay',
    repositoryUrl: 'https://github.com/RaulMermans/Relay',
    lastVerified: '2026-12-30',
    summary: {
      en: 'Turns ad and store exports into validated performance reporting.',
      es: 'Convierte exportaciones de anuncios y tienda en informes de rendimiento validados.',
    },
    businessProblem: {
      en: 'Ad platforms and ecommerce stores disagree on revenue and attribution, and broken exports silently corrupt weekly performance reports.',
      es: 'Las plataformas publicitarias y las tiendas discrepan en ingresos y atribución, y las exportaciones defectuosas corrompen los informes semanales.',
    },
    approach: {
      en: 'Validates Meta Ads, Google Ads and Shopify exports against explicit data-health rules and halts reporting when the input cannot support an answer.',
      es: 'Valida exportaciones de Meta Ads, Google Ads y Shopify frente a reglas explícitas de calidad y detiene el informe si los datos no sostienen una respuesta.',
    },
    capabilities: {
      en: ['Export validation for Meta, Google and Shopify', 'Explicit data-health stop states', 'Separated store vs platform metrics'],
      es: ['Validación de exportaciones de Meta, Google y Shopify', 'Estados explícitos de parada por calidad de datos', 'Separación de métricas de tienda y plataforma'],
    },
    domains: ['data'],
    domainRoles: {
      data: { en: 'Validates Meta, Google and Shopify exports, and stops when the data cannot support an answer.', es: 'Valida exportaciones de Meta, Google y Shopify, y se detiene si los datos no sostienen una respuesta.' },
    },
    technologies: ['Next.js', 'TypeScript', 'PostgreSQL'],
    evidence: {
      summary: { en: 'Case study and repository demonstrating synthetic onboarding and validation states.', es: 'Caso de estudio y repositorio con estados sintéticos de incorporación y validación.' },
      sourceLabel: { en: 'Repository: RaulMermans/Relay', es: 'Repositorio: RaulMermans/Relay' },
      sourceUrl: 'https://github.com/RaulMermans/Relay',
    },
    verifiedMetrics: [],
    engineeringDecisions: [],
    limitations: {
      en: ['Protected private beta; no paying customers claimed.'],
      es: ['Beta privada protegida; no se afirman clientes de pago.'],
    },
    limitSummary: { en: 'Private beta; no customers claimed.', es: 'Beta privada; no se afirman clientes.' },
    maturityNote: { en: 'Protected private beta.', es: 'Beta privada protegida.' },
    releaseInfo: { en: 'Private beta repository.', es: 'Repositorio en beta privada.' },
  },
] as const

export const FLAGSHIP_EVIDENCE_IDS = [
  'reeprov',
  'cortex-aion',
  'applied-ai-operations',
  'iris',
  'halo-control',
  'opstwin',
] as const

export type FlagshipEvidenceId = (typeof FLAGSHIP_EVIDENCE_IDS)[number]

export function getProjectEvidence(id: string): ProjectEvidenceRecord {
  const found = PROJECT_EVIDENCE.find((item) => item.id === id)
  if (!found) throw new Error(`Unknown project evidence id: ${id}`)
  return found
}

export function getFlagshipEvidence(): readonly ProjectEvidenceRecord[] {
  return FLAGSHIP_EVIDENCE_IDS.map((id) => getProjectEvidence(id))
}
