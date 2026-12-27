import type { DomainId, PartId } from '@/lib/architecture/geometry'
import type { Locale } from '@/lib/i18n'

/**
 * Content of the Living Architecture: domains, how they depend on each other,
 * and the public evidence for each system. Every claim here is recorded with
 * its source in docs/PROJECT_EVIDENCE.md. Update both together.
 */
type Localized<T = string> = Record<Locale, T>

export type Domain = {
  id: DomainId
  name: Localized
  /** One sentence: what this layer accomplishes. */
  summary: Localized
  /** The principle behind it. The parts explain the steps. */
  method: Localized
  /** Why a business should care. */
  value: Localized
  /** What each visible part does, in the order of PARTS in lib/architecture/geometry.ts. */
  parts: readonly { id: PartId; name: Localized; text: Localized }[]
  /** Tools found in the systems listed under this domain. */
  technologies: string
  /** Dependencies, matching the conduits drawn in the structure. */
  connections: readonly { to: DomainId; text: Localized }[]
}

export const DOMAINS: readonly Domain[] = [
  {
    id: 'data',
    name: { en: 'Data Engineering', es: 'Ingeniería de datos' },
    summary: {
      en: 'Turning fragmented information into reliable foundations for analytics, automation and AI.',
      es: 'Convertir información dispersa en una base fiable para la analítica, la automatización y la IA.',
    },
    method: {
      en: 'Records are checked before they enter a model or a report, and a missing value stays visible as missing.',
      es: 'Los registros se comprueban antes de entrar en un modelo o un informe, y un dato ausente se muestra como ausente.',
    },
    value: {
      en: 'Teams stop arguing about whose number is right and start discussing what it means.',
      es: 'Los equipos dejan de discutir qué cifra es la correcta y hablan de lo que significa.',
    },
    parts: [
      { id: 'sources', name: { en: 'Sources', es: 'Orígenes' },
        text: { en: 'Exports, databases and applications, each with its own format and its own idea of a customer.', es: 'Exportaciones, bases de datos y aplicaciones, cada una con su formato y su propia idea de cliente.' } },
      { id: 'transformation', name: { en: 'Transformation', es: 'Transformación' },
        text: { en: 'Dates, currencies and names take one agreed form, and the original stays available.', es: 'Fechas, monedas y nombres adoptan una forma común, y el original sigue disponible.' } },
      { id: 'checks', name: { en: 'Quality checks', es: 'Controles de calidad' },
        text: { en: 'Every record meets the same rules. What fails is held with its reason, not deleted.', es: 'Cada registro pasa las mismas reglas. Lo que falla se aparta con su motivo, no se borra.' } },
      { id: 'storage', name: { en: 'Organised storage', es: 'Almacenamiento ordenado' },
        text: { en: 'Checked records are kept in tables that reports, agents and workflows can share.', es: 'Los registros comprobados se guardan en tablas que comparten informes, agentes y flujos.' } },
    ],
    technologies: 'Python, SQL, PySpark, PostgreSQL, Databricks, Delta Lake, Data Factory',
    connections: [
      { to: 'agents', text: { en: 'gives agents context they can cite', es: 'da a los agentes contexto que pueden citar' } },
      { to: 'decision', text: { en: 'supplies metrics with one agreed definition', es: 'aporta métricas con una definición común' } },
    ],
  },
  {
    id: 'agents',
    name: { en: 'Agentic AI', es: 'IA agéntica' },
    summary: {
      en: 'Systems that reason, coordinate and use tools within defined boundaries.',
      es: 'Sistemas que razonan, se coordinan y usan herramientas dentro de límites definidos.',
    },
    method: {
      en: 'The model proposes. Deterministic code decides whether the proposal may run.',
      es: 'El modelo propone. El código determinista decide si la propuesta puede ejecutarse.',
    },
    value: {
      en: 'Work that needs judgment gets prepared faster, and responsibility stays with a person.',
      es: 'El trabajo que exige criterio se prepara antes y la responsabilidad sigue siendo de una persona.',
    },
    parts: [
      { id: 'coordinator', name: { en: 'Coordinator', es: 'Coordinación' },
        text: { en: 'Reads the goal, splits the work and decides which specialist takes each step.', es: 'Lee el objetivo, divide el trabajo y decide qué especialista toma cada paso.' } },
      { id: 'specialists', name: { en: 'Specialists', es: 'Especialistas' },
        text: { en: 'Research, analysis or critique, each with only the context its task needs.', es: 'Investigación, análisis o crítica, cada uno solo con el contexto que necesita su tarea.' } },
      { id: 'tools', name: { en: 'Tools', es: 'Herramientas' },
        text: { en: 'Typed calls to search, databases and software. The result comes back as evidence.', es: 'Llamadas tipadas a búsquedas, bases de datos y software. El resultado vuelve como evidencia.' } },
      { id: 'boundary', name: { en: 'Boundary', es: 'Límite' },
        text: { en: 'Budgets, permissions and stop rules that no prompt can change.', es: 'Presupuestos, permisos y reglas de parada que ningún prompt puede cambiar.' } },
    ],
    technologies: 'LangGraph, Microsoft Foundry, Ollama, Pydantic, TypeScript',
    connections: [
      { to: 'automation', text: { en: 'sends proposals through an approval gate', es: 'envía propuestas a través de un control de aprobación' } },
      { to: 'decision', text: { en: 'explains the evidence behind an option', es: 'explica la evidencia detrás de cada opción' } },
    ],
  },
  {
    id: 'infrastructure',
    name: { en: 'AI Infrastructure', es: 'Infraestructura de IA' },
    summary: {
      en: 'The foundations that make intelligent systems run.',
      es: 'La base sobre la que funcionan los sistemas inteligentes.',
    },
    method: {
      en: 'A control plane knows which models exist, which workload may use them and where the pressure on the hardware comes from.',
      es: 'Un plano de control sabe qué modelos existen, qué carga puede usarlos y de dónde viene la presión sobre el hardware.',
    },
    value: {
      en: 'Cost, privacy and capacity become choices rather than surprises.',
      es: 'El coste, la privacidad y la capacidad pasan a ser decisiones, no sorpresas.',
    },
    parts: [
      { id: 'hardware', name: { en: 'Compute', es: 'Cómputo' },
        text: { en: 'Cloud containers or a workstation on site, chosen by cost, privacy and load.', es: 'Contenedores en la nube o una estación propia, según coste, privacidad y carga.' } },
      { id: 'inference', name: { en: 'Inference', es: 'Inferencia' },
        text: { en: 'Open-weight models served locally, or a hosted model behind the same interface.', es: 'Modelos de pesos abiertos servidos en local, o un modelo alojado tras la misma interfaz.' } },
      { id: 'runtime', name: { en: 'Runtime and deployment', es: 'Runtime y despliegue' },
        text: { en: 'Containers, routing and automated releases, with a history of what ran.', es: 'Contenedores, enrutamiento y entregas automatizadas, con un historial de lo que se ejecutó.' } },
    ],
    technologies: 'Docker, Azure Container Apps, Cloud Run, Ollama, GitHub Actions, SQLite',
    connections: [
      { to: 'data', text: { en: 'runs pipelines and storage', es: 'ejecuta los pipelines y el almacenamiento' } },
      { to: 'agents', text: { en: 'routes each request to a suitable model', es: 'dirige cada petición a un modelo adecuado' } },
    ],
  },
  {
    id: 'reliability',
    name: { en: 'AI Reliability', es: 'Fiabilidad de la IA' },
    summary: {
      en: 'Understanding why a system failed, and proving that the fix holds.',
      es: 'Entender por qué falló un sistema y demostrar que la corrección funciona.',
    },
    method: {
      en: 'The frame touches every level because any of them can fail. A failure is only closed when it can be reproduced and the fix holds.',
      es: 'El marco toca todos los niveles porque cualquiera puede fallar. Un fallo solo se cierra cuando se puede reproducir y la corrección aguanta.',
    },
    value: {
      en: 'An AI feature can be trusted with more once its failures can be explained.',
      es: 'Se puede confiar más en una función de IA cuando sus fallos tienen explicación.',
    },
    parts: [
      { id: 'capture', name: { en: 'Capture', es: 'Captura' },
        text: { en: 'Probes at each level record inputs, tool calls and results as they happen.', es: 'Las sondas de cada nivel registran entradas, llamadas a herramientas y resultados.' } },
      { id: 'trace', name: { en: 'Execution trace', es: 'Traza de ejecución' },
        text: { en: 'The recorded steps of one run, in order, with checkpoints to return to.', es: 'Los pasos grabados de una ejecución, en orden, con puntos de control a los que volver.' } },
      { id: 'replay', name: { en: 'Replay and branch', es: 'Repetición y bifurcación' },
        text: { en: 'The failed run is repeated against its recordings, then branched with one change.', es: 'La ejecución fallida se repite con sus grabaciones y se bifurca con un solo cambio.' } },
      { id: 'evaluation', name: { en: 'Evaluation', es: 'Evaluación' },
        text: { en: 'The same checks run on both branches. A fix that passes becomes a regression test.', es: 'Las mismas comprobaciones se aplican a ambas ramas. La corrección que las supera queda como prueba de regresión.' } },
    ],
    technologies: 'TypeScript, Python, OpenTelemetry, Playwright, Vitest, GitHub Actions',
    connections: [
      { to: 'data', text: { en: 'validates what enters', es: 'valida lo que entra' } },
      { to: 'agents', text: { en: 'records and evaluates each run', es: 'registra y evalúa cada ejecución' } },
      { to: 'automation', text: { en: 'ties each action to its approval', es: 'vincula cada acción a su aprobación' } },
    ],
  },
  {
    id: 'automation',
    name: { en: 'Automation', es: 'Automatización' },
    summary: {
      en: 'Connecting software so people stop repeating the same work.',
      es: 'Conectar el software para que nadie repita el mismo trabajo.',
    },
    method: {
      en: 'Fixed steps where the rule is known, a model where it is not, a person where it matters. An unclear write is never repeated blindly.',
      es: 'Pasos fijos donde se conoce la regla, un modelo donde no, una persona donde importa. Una escritura dudosa nunca se repite a ciegas.',
    },
    value: {
      en: 'Hours of copying and chasing disappear without losing control of what gets written.',
      es: 'Desaparecen horas de copiar y perseguir tareas sin perder el control de lo que se escribe.',
    },
    parts: [
      { id: 'trigger', name: { en: 'Trigger', es: 'Disparador' },
        text: { en: 'An email, a form or a changed record starts the workflow.', es: 'Un correo, un formulario o un registro modificado inicia el flujo.' } },
      { id: 'steps', name: { en: 'Steps', es: 'Pasos' },
        text: { en: 'Each step saves its state, so a crash resumes where it stopped.', es: 'Cada paso guarda su estado, así que tras un fallo se reanuda donde se quedó.' } },
      { id: 'approval', name: { en: 'Approval gate', es: 'Control de aprobación' },
        text: { en: 'A person sees the exact content and corrects, approves or rejects it.', es: 'Una persona ve el contenido exacto y lo corrige, lo aprueba o lo rechaza.' } },
      { id: 'action', name: { en: 'Action', es: 'Acción' },
        text: { en: 'Only the approved version is written to the connected software.', es: 'Solo la versión aprobada se escribe en el software conectado.' } },
    ],
    technologies: 'TypeScript, PostgreSQL, OpenID Connect, Model Context Protocol, Docker',
    connections: [
      { to: 'data', text: { en: 'returns outcomes as new records', es: 'devuelve los resultados como nuevos registros' } },
      { to: 'agents', text: { en: 'executes only what was approved', es: 'ejecuta solo lo que se ha aprobado' } },
    ],
  },
  {
    id: 'decision',
    name: { en: 'Decision Intelligence', es: 'Inteligencia de decisión' },
    summary: {
      en: 'Turning information into better commercial and operational decisions.',
      es: 'Transformar información en mejores decisiones comerciales y operativas.',
    },
    method: {
      en: 'Options are tested under matched conditions, with uncertainty shown next to the result and not hidden behind it.',
      es: 'Las opciones se prueban en condiciones equivalentes, con la incertidumbre junto al resultado y no escondida detrás.',
    },
    value: {
      en: 'A change can be examined before it costs money, staff time or customers.',
      es: 'Un cambio se puede examinar antes de que cueste dinero, horas del equipo o clientes.',
    },
    parts: [
      { id: 'metrics', name: { en: 'Metrics', es: 'Métricas' },
        text: { en: 'Figures with one definition each, traceable to their records.', es: 'Cifras con una sola definición, trazables hasta sus registros.' } },
      { id: 'model', name: { en: 'Model', es: 'Modelo' },
        text: { en: 'A forecast, a statistical comparison or a simulation of the operation.', es: 'Una previsión, una comparación estadística o una simulación de la operación.' } },
      { id: 'scenarios', name: { en: 'Scenarios', es: 'Escenarios' },
        text: { en: 'Two or three real options, compared against today under the same demand.', es: 'Dos o tres opciones reales, comparadas con la situación actual y con la misma demanda.' } },
      { id: 'choice', name: { en: 'Decision', es: 'Decisión' },
        text: { en: 'A person chooses, and the reason stays attached to the choice.', es: 'Una persona elige, y el motivo queda unido a la decisión.' } },
    ],
    technologies: 'Python, SimPy, scikit-learn, pandas, FastAPI, Next.js',
    connections: [
      { to: 'data', text: { en: 'reads governed metrics', es: 'lee métricas gobernadas' } },
      { to: 'agents', text: { en: 'asks for an explanation, not a verdict', es: 'pide una explicación, no un veredicto' } },
    ],
  },
]

/** Maturity vocabulary. Never upgrade a stage without evidence in docs/PROJECT_EVIDENCE.md. */
export const STAGES = {
  'public-beta': { en: 'Public beta', es: 'Beta pública' },
  'release-candidate': { en: 'Release candidate', es: 'Versión candidata' },
  prototype: { en: 'Prototype', es: 'Prototipo' },
  experimental: { en: 'Experimental', es: 'Experimental' },
  private: { en: 'Private system', es: 'Sistema privado' },
} as const satisfies Record<string, Localized>

export type Stage = keyof typeof STAGES

export type System = {
  id: string
  name: string
  stage: Stage
  version?: string
  /** What the system does in each domain it uses, in the order in which information passes. */
  roles: Partial<Record<DomainId, Localized>>
  /** Case study on this site, when one exists. Otherwise the public repository is the destination. */
  caseStudy?: string
  repository?: string
  summary: Localized
}

export const SYSTEMS: readonly System[] = [
  {
    id: 'reeprov', name: 'Reeprov', stage: 'public-beta', version: '0.2.0-beta.1',
    roles: {
      agents: { en: 'Listens to the model and tool calls of an agent built elsewhere.', es: 'Escucha las llamadas a modelos y herramientas de un agente ajeno.' },
      reliability: { en: 'Replays the failed run, branches it and compares both results.', es: 'Repite la ejecución fallida, la bifurca y compara ambos resultados.' },
    },
    repository: 'https://github.com/RaulMermans/Reeprov',
    summary: { en: 'Captures an agent run, replays the failure and tests the fix.', es: 'Captura la ejecución de un agente, reproduce el fallo y prueba la corrección.' },
  },
  {
    id: 'cortex-aion', name: 'Cortex Aion', stage: 'release-candidate', version: '0.9.0-rc.1',
    roles: {
      data: { en: 'Lakehouse lab with quarantine and reconciled totals; read-only adapters for Databricks and Data Factory.', es: 'Laboratorio lakehouse con cuarentena y totales conciliados; adaptadores de solo lectura para Databricks y Data Factory.' },
      agents: { en: 'An agent explains a figure and may cite only evidence the application holds.', es: 'Un agente explica una cifra y solo puede citar evidencia que la aplicación conserva.' },
      decision: { en: 'Each metric has one definition, and a person approves what happens next.', es: 'Cada métrica tiene una definición y una persona aprueba el siguiente paso.' },
    },
    repository: 'https://github.com/RaulMermans/cortex-aion',
    summary: { en: 'Governed business intelligence, from a metric to an approved decision.', es: 'Inteligencia de negocio gobernada, de la métrica a la decisión aprobada.' },
  },
  {
    id: 'applied-ai-operations', name: 'Applied AI Operations', stage: 'release-candidate', version: '1.0.0-rc.1',
    roles: {
      agents: { en: 'A model drafts from the files of one case and nothing else.', es: 'Un modelo redacta con los archivos de un caso y nada más.' },
      reliability: { en: 'Permissions, audit records and corrections that become regression cases.', es: 'Permisos, registros de auditoría y correcciones que pasan a ser casos de regresión.' },
      automation: { en: 'The workflow stops before it writes and resumes after approval.', es: 'El flujo se detiene antes de escribir y continúa tras la aprobación.' },
    },
    repository: 'https://github.com/RaulMermans/applied-ai-operations',
    summary: { en: 'Business workflows where AI drafts and only the approved result is written.', es: 'Flujos de negocio donde la IA redacta y solo se escribe el resultado aprobado.' },
  },
  {
    id: 'iris', name: 'IRIS', stage: 'private', roles: {
      agents: { en: 'Specialist roles share one prioritised work queue.', es: 'Varios especialistas comparten una cola de trabajo priorizada.' },
      automation: { en: 'Proposed actions pass policy, approval, execution and verification.', es: 'Las acciones propuestas pasan por política, aprobación, ejecución y verificación.' },
    },
    caseStudy: 'iris',
    repository: 'https://github.com/RaulMermans/IRIS-OS',
    summary: { en: 'Personal agent orchestration with a governed work queue. The architecture is public.', es: 'Orquestación personal de agentes con una cola de trabajo gobernada. La arquitectura es pública.' },
  },
  {
    id: 'halo-control', name: 'HALO Control', stage: 'private', roles: {
      infrastructure: { en: 'Routes each request by capability to a model registered on one workstation.', es: 'Dirige cada petición por capacidad a un modelo registrado en una estación.' },
      reliability: { en: 'Marks every reading as measured, simulated or unavailable.', es: 'Marca cada lectura como medida, simulada o no disponible.' },
    },
    caseStudy: 'halo-control',
    repository: 'https://github.com/RaulMermans/AMD-HALO-Control',
    summary: { en: 'Control plane for local models on one workstation. Supervised hardware pilot; public architecture.', es: 'Plano de control para modelos locales en una estación. Piloto supervisado en hardware; arquitectura pública.' },
  },
  {
    id: 'open-vs-code', name: 'Open VS Code', stage: 'private', roles: {
      infrastructure: { en: 'One gateway for locally served open-weight models.', es: 'Una única entrada para modelos de pesos abiertos servidos en local.' },
      agents: { en: 'A coding agent with a turn budget, bounded context and reviewed patches.', es: 'Un agente de programación con turnos limitados, contexto acotado y parches revisados.' },
    },
    caseStudy: 'local-ai-coding-agent',
    summary: { en: 'Coding agent for local open-weight models, with reviewed patches and bounded context.', es: 'Agente de programación para modelos locales de pesos abiertos, con parches revisados y contexto acotado.' },
  },
  {
    id: 'virtual-insanity', name: 'Virtual Insanity', stage: 'experimental', version: '0.6.0a1',
    roles: {
      agents: { en: 'Plans and works with tools, a browser and files.', es: 'Planifica y trabaja con herramientas, un navegador y archivos.' },
      automation: { en: 'Operates software inside an isolated desktop.', es: 'Maneja software dentro de un escritorio aislado.' },
    },
    repository: 'https://github.com/RaulMermans/virtual-insanity',
    summary: { en: 'Local agent that works across tools, a browser and an isolated desktop.', es: 'Agente local que trabaja con herramientas, un navegador y un escritorio aislado.' },
  },
  {
    id: 'opstwin', name: 'OpsTwin', stage: 'prototype', roles: {
      decision: { en: 'Compares staffing and workflow options under the same simulated demand.', es: 'Compara opciones de plantilla y de flujo con la misma demanda simulada.' },
    },
    caseStudy: 'opstwin',
    repository: 'https://github.com/RaulMermans/OpsTwin',
    summary: { en: 'Simulates staffing and workflow changes before a live pilot.', es: 'Simula cambios de plantilla y de flujo antes de un piloto real.' },
  },
  {
    id: 'demandos', name: 'DemandOS', stage: 'prototype', roles: {
      data: { en: 'Prepares synthetic commerce records for forecasting.', es: 'Prepara registros sintéticos de comercio para la previsión.' },
      decision: { en: 'Forecasts demand and flags stockout risk, with its error shown.', es: 'Prevé la demanda y señala el riesgo de rotura, con su error a la vista.' },
    },
    caseStudy: 'demandos',
    repository: 'https://github.com/RaulMermans/demand-OS',
    summary: { en: 'Demand forecasts and stockout risk from synthetic commerce records.', es: 'Previsión de demanda y riesgo de rotura de stock con datos sintéticos de comercio.' },
  },
  {
    id: 'relay', name: 'Relay', stage: 'private', roles: {
      data: { en: 'Validates Meta, Google and Shopify exports, and stops when the data cannot support an answer.', es: 'Valida exportaciones de Meta, Google y Shopify, y se detiene si los datos no sostienen una respuesta.' },
    },
    caseStudy: 'relay',
    repository: 'https://github.com/RaulMermans/Relay',
    summary: { en: 'Turns ad and store exports into validated performance reporting.', es: 'Convierte exportaciones de anuncios y tienda en informes de rendimiento validados.' },
  },
]

export type FlagshipDetail = {
  system: string
  image: { src: string; width: number; height: number; alt: Localized }
  problem: Localized
  approach: Localized
  evidence: Localized
  limit: Localized
}

/** Three systems shown in depth. Problem, system, evidence, limit: always in that order. */
export const FLAGSHIPS: readonly FlagshipDetail[] = [
  {
    system: 'reeprov',
    image: {
      src: '/images/systems/reeprov-execution.webp',
      width: 1280,
      height: 720,
      alt: { en: 'Reeprov Studio with one recorded agent run open and its events in order.', es: 'Reeprov Studio con una ejecución de agente grabada y sus eventos en orden.' },
    },
    problem: {
      en: 'An agent reports “done”, but a tool ran twice or the result is wrong. A trace shows what happened. It rarely gives a safe way to reproduce why.',
      es: 'Un agente dice “hecho”, pero una herramienta se ejecutó dos veces o el resultado es incorrecto. Una traza muestra qué pasó. Rara vez permite reproducir el porqué con seguridad.',
    },
    approach: {
      en: 'Reeprov records model, tool and retrieval calls, replays the run against those recordings and compares a candidate fix at the first divergence.',
      es: 'Reeprov graba las llamadas a modelos, herramientas y búsquedas, reproduce la ejecución con esas grabaciones y compara la corrección en la primera divergencia.',
    },
    evidence: {
      en: 'In a documented synthetic incident, the changed policy went from 1 of 5 checks passed to 5 of 5.',
      es: 'En un incidente sintético documentado, la política corregida pasó de superar 1 de 5 comprobaciones a superar 5 de 5.',
    },
    limit: {
      en: 'Local-first beta. That result is a bounded test, not a production success rate.',
      es: 'Beta de uso local. Ese resultado es una prueba acotada, no una tasa de éxito en producción.',
    },
  },
  {
    system: 'cortex-aion',
    image: {
      src: '/images/systems/cortex-aion-command-center.webp',
      width: 1440,
      height: 900,
      alt: { en: 'Cortex Aion command center with synthetic hotel revenue and two unusual days marked.', es: 'Centro de mando de Cortex Aion con ingresos hoteleros sintéticos y dos días inusuales marcados.' },
    },
    problem: {
      en: 'A dashboard says revenue fell. It does not say whether customers left, a pipeline failed or someone changed a definition.',
      es: 'Un panel dice que bajaron los ingresos. No dice si se fueron clientes, falló un pipeline o alguien cambió una definición.',
    },
    approach: {
      en: 'Each metric is defined once. A figure leads to its source, an agent explains the evidence, and a person approves what happens next.',
      es: 'Cada métrica se define una sola vez. Una cifra lleva a su origen, un agente explica la evidencia y una persona aprueba el siguiente paso.',
    },
    evidence: {
      en: 'Product workflows, statistics, backup and recovery are tested automatically on every change.',
      es: 'Los flujos del producto, la estadística, la copia y la recuperación se prueban automáticamente en cada cambio.',
    },
    limit: {
      en: 'Screens show synthetic data. The private Azure instance supports a single owner.',
      es: 'Las pantallas muestran datos sintéticos. La instancia privada en Azure admite un único propietario.',
    },
  },
  {
    system: 'applied-ai-operations',
    image: {
      src: '/images/systems/applied-ai-operations-run.webp',
      width: 1440,
      height: 900,
      alt: { en: 'Applied AI Operations Studio with a support workflow waiting at its approval step.', es: 'Studio de Applied AI Operations con un flujo de soporte detenido en su paso de aprobación.' },
    },
    problem: {
      en: 'Models are useful at drafting and unsafe at acting. Most integrations give them both jobs.',
      es: 'Los modelos son útiles para redactar e inseguros para actuar. La mayoría de integraciones les da ambas tareas.',
    },
    approach: {
      en: 'The workflow stops before it writes. A reviewer sees the source files, corrects the draft, and only that version goes out.',
      es: 'El flujo se detiene antes de escribir. Quien revisa ve los archivos de origen, corrige el borrador y solo se publica esa versión.',
    },
    evidence: {
      en: 'In a documented test, a small model obeyed an injected instruction. The draft waited for approval and nothing was written.',
      es: 'En una prueba documentada, un modelo pequeño obedeció una instrucción inyectada. El borrador quedó pendiente de aprobación y no se escribió nada.',
    },
    limit: {
      en: 'Tested with synthetic data. Not yet on npm, and use outside the project is unverified.',
      es: 'Probado con datos sintéticos. Aún no está en npm y su uso fuera del proyecto no está verificado.',
    },
  },
]

/** Systems listed under the flagships, in display order. */
export const SUPPORTING_SYSTEMS = ['iris', 'halo-control', 'open-vs-code', 'opstwin', 'demandos', 'relay', 'virtual-insanity'] as const

/**
 * Business challenges: the content of the Mission Explorer and the entry to
 * the services. `route` is what the structure highlights, in working order.
 */
export type Engagement = {
  id: string
  goal: Localized
  situation: Localized
  response: Localized
  route: readonly { domain: DomainId; text: Localized }[]
  /** Systems on this site that show the approach. They are evidence of method, not client work. */
  systems: readonly string[]
  /** `href` is the English route. The Spanish slug comes from the route map in lib/i18n.ts. */
  service: { label: Localized; href: string }
}

export const ENGAGEMENTS: readonly Engagement[] = [
  {
    id: 'numbers', goal: { en: 'Connect fragmented business data', es: 'Conectar datos de negocio dispersos' },
    situation: { en: 'Every team reports a different number.', es: 'Cada equipo presenta una cifra distinta.' },
    response: { en: 'I connect the sources, define each metric once and build reporting that shows where a figure came from.', es: 'Conecto las fuentes, defino cada métrica una sola vez y construyo informes que muestran de dónde sale cada cifra.' },
    route: [
      { domain: 'infrastructure', text: { en: 'Somewhere to run the pipeline, at a cost you can see.', es: 'Dónde ejecutar el pipeline, con un coste a la vista.' } },
      { domain: 'data', text: { en: 'Your exports and databases become one set of checked records.', es: 'Tus exportaciones y bases de datos pasan a ser un único conjunto de registros comprobados.' } },
      { domain: 'decision', text: { en: 'One figure per question, with a path back to its source.', es: 'Una cifra por pregunta, con un camino de vuelta a su origen.' } },
    ],
    systems: ['cortex-aion', 'relay'],
    service: { label: { en: 'Data and business intelligence', es: 'Datos e inteligencia de negocio' }, href: '/services/creative-automation' },
  },
  {
    id: 'handoffs', goal: { en: 'Automate operational workflows', es: 'Automatizar procesos operativos' },
    situation: { en: 'People spend their day moving information between tools.', es: 'La gente pasa el día moviendo información entre herramientas.' },
    response: { en: 'I map the workflow, connect the software and automate the repetitive steps, with approval where a mistake would be expensive.', es: 'Mapeo el flujo, conecto el software y automatizo los pasos repetitivos, con aprobación donde un error saldría caro.' },
    route: [
      { domain: 'agents', text: { en: 'A model drafts the part that needs reading and judgment.', es: 'Un modelo redacta la parte que exige leer y tener criterio.' } },
      { domain: 'automation', text: { en: 'Known steps run by themselves. Costly ones wait for a person.', es: 'Los pasos conocidos se ejecutan solos. Los costosos esperan a una persona.' } },
      { domain: 'data', text: { en: 'Each result returns as a record you can report on.', es: 'Cada resultado vuelve como un registro sobre el que se puede informar.' } },
    ],
    systems: ['applied-ai-operations', 'iris'],
    service: { label: { en: 'Workflow automation and integrations', es: 'Automatización de flujos e integraciones' }, href: '/services/ai-integrations' },
  },
  {
    id: 'decide', goal: { en: 'Improve business decision-making', es: 'Mejorar las decisiones de negocio' },
    situation: { en: 'A change is expensive to try, and opinions differ on what it would do.', es: 'Probar un cambio sale caro y nadie coincide en qué pasaría.' },
    response: { en: 'I model the operation, compare the options under the same conditions and show how sure the answer is.', es: 'Modelo la operación, comparo las opciones en las mismas condiciones y muestro qué certeza tiene la respuesta.' },
    route: [
      { domain: 'data', text: { en: 'The history of the operation, with its gaps marked.', es: 'El historial de la operación, con sus huecos señalados.' } },
      { domain: 'decision', text: { en: 'Options side by side, with uncertainty next to each result.', es: 'Las opciones una junto a otra, con la incertidumbre al lado de cada resultado.' } },
    ],
    systems: ['opstwin', 'demandos', 'cortex-aion'],
    service: { label: { en: 'Data and business intelligence', es: 'Datos e inteligencia de negocio' }, href: '/services/creative-automation' },
  },
  {
    id: 'product', goal: { en: 'Build an intelligent assistant', es: 'Crear un asistente inteligente' },
    situation: { en: 'There is an AI idea, and nobody knows whether it would work.', es: 'Hay una idea de IA y nadie sabe si funcionaría.' },
    response: { en: 'I build a working system around one real task, measure it and tell you where it breaks, including whether it can run on your own hardware.', es: 'Construyo un sistema funcional alrededor de una tarea real, lo mido y te digo dónde falla, incluido si puede ejecutarse en tu propio hardware.' },
    route: [
      { domain: 'infrastructure', text: { en: 'A hosted model or one on your own machine.', es: 'Un modelo alojado o uno en tu propia máquina.' } },
      { domain: 'data', text: { en: 'The documents and records the assistant may cite.', es: 'Los documentos y registros que el asistente puede citar.' } },
      { domain: 'agents', text: { en: 'One bounded task, with tools and a limit on what it may do.', es: 'Una tarea acotada, con herramientas y un límite a lo que puede hacer.' } },
    ],
    systems: ['cortex-aion', 'open-vs-code', 'iris'],
    service: { label: { en: 'AI systems and applications', es: 'Sistemas y aplicaciones de IA' }, href: '/services/product-prototypes' },
  },
  {
    id: 'trust', goal: { en: 'Make AI systems more reliable', es: 'Hacer más fiables los sistemas de IA' },
    situation: { en: 'An AI feature is live, and nobody can explain its mistakes.', es: 'Una función de IA está en marcha y nadie sabe explicar sus errores.' },
    response: { en: 'I add tracing, evaluation and regression checks, so a failure can be reproduced and a fix can be shown to hold.', es: 'Añado trazas, evaluación y pruebas de regresión para poder reproducir un fallo y demostrar que la corrección aguanta.' },
    route: [
      { domain: 'agents', text: { en: 'The feature you already have, left as it is.', es: 'La función que ya tienes, tal como está.' } },
      { domain: 'reliability', text: { en: 'Each run is recorded, repeated and compared.', es: 'Cada ejecución se graba, se repite y se compara.' } },
      { domain: 'automation', text: { en: 'Risky actions wait until the evidence is in order.', es: 'Las acciones con riesgo esperan a que la evidencia esté en orden.' } },
    ],
    systems: ['reeprov', 'applied-ai-operations', 'halo-control'],
    service: { label: { en: 'AI reliability and governance', es: 'Fiabilidad y gobernanza de la IA' }, href: '/services/ai-integrations' },
  },
  {
    id: 'internal-software', goal: { en: 'Replace an outgrown spreadsheet', es: 'Sustituir una hoja de cálculo que se queda corta' },
    situation: { en: 'The process has outgrown its spreadsheet.', es: 'El proceso ya no cabe en su hoja de cálculo.' },
    response: { en: 'I design and build internal software around how the team already works: interface, data model, permissions and deployment.', es: 'Diseño y construyo software interno a partir de cómo ya trabaja el equipo: interfaz, modelo de datos, permisos y despliegue.' },
    route: [
      { domain: 'infrastructure', text: { en: 'A small application, deployed and backed up.', es: 'Una aplicación pequeña, desplegada y con copias de seguridad.' } },
      { domain: 'data', text: { en: 'The spreadsheet becomes a database with rules.', es: 'La hoja de cálculo pasa a ser una base de datos con reglas.' } },
      { domain: 'automation', text: { en: 'Reminders, handoffs and permissions follow the real process.', es: 'Los avisos, los traspasos y los permisos siguen el proceso real.' } },
    ],
    systems: ['applied-ai-operations', 'relay'],
    service: { label: { en: 'Custom internal software', es: 'Software interno a medida' }, href: '/services/web-development' },
  },
]

export const getDomain = (id: DomainId) => DOMAINS.find((domain) => domain.id === id)!
export const getSystem = (id: string) => SYSTEMS.find((system) => system.id === id)!
/** Domains of a system, in the order in which information passes through it. */
export const domainsOf = (system: System) => Object.keys(system.roles) as DomainId[]
export const getSystemsForDomain = (id: DomainId) => SYSTEMS.filter((system) => id in system.roles)

/** Internal case study when there is one, public repository otherwise. */
export function getSystemHref(system: System): { href: string; external: boolean } {
  if (system.caseStudy) return { href: `/case-studies/${system.caseStudy}`, external: false }
  if (system.repository) return { href: system.repository, external: true }
  throw new Error(`${system.id} has no public destination`)
}
