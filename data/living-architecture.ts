import type { DomainId } from '@/lib/architecture/geometry'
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
  /** How the work is done, in real engineering terms. */
  method: Localized
  /** Why a business should care. */
  value: Localized
  /** Dependencies, matching the conduits drawn in the structure. */
  connections: readonly { to: DomainId; text: Localized }[]
}

export const DOMAINS: readonly Domain[] = [
  {
    id: 'data',
    name: { en: 'Data Engineering', es: 'Ingeniería de datos' },
    summary: {
      en: 'Turning fragmented data into information people can rely on.',
      es: 'Convertir datos dispersos en información fiable.',
    },
    method: {
      en: 'Ingestion, transformation, validation, storage and integration. Records are checked before they enter a model or a report, and a missing value stays visible as missing.',
      es: 'Ingesta, transformación, validación, almacenamiento e integración. Los registros se comprueban antes de entrar en un modelo o un informe, y un dato ausente se muestra como ausente.',
    },
    value: {
      en: 'Teams stop arguing about whose number is right and start discussing what it means.',
      es: 'Los equipos dejan de discutir qué cifra es la correcta y hablan de lo que significa.',
    },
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
      en: 'Task routing between specialised agents, bounded context, typed tool calls and memory with provenance. The model proposes; deterministic code decides whether the proposal may run.',
      es: 'Reparto de tareas entre agentes especializados, contexto acotado, llamadas a herramientas tipadas y memoria con procedencia. El modelo propone; el código determinista decide si la propuesta puede ejecutarse.',
    },
    value: {
      en: 'Work that needs judgment gets prepared faster, and responsibility stays with a person.',
      es: 'El trabajo que exige criterio se prepara antes y la responsabilidad sigue siendo de una persona.',
    },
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
      en: 'Cloud deployment, local inference and runtime management. A control plane knows which models exist, which workload may use them and where the pressure on the hardware comes from.',
      es: 'Despliegue en la nube, inferencia local y gestión del runtime. Un plano de control sabe qué modelos existen, qué carga puede usarlos y de dónde viene la presión sobre el hardware.',
    },
    value: {
      en: 'Cost, privacy and capacity become choices rather than surprises.',
      es: 'El coste, la privacidad y la capacidad pasan a ser decisiones, no sorpresas.',
    },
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
      en: 'Evaluation, observability, governance and reproducibility. Runs are captured with their inputs, replayed against recorded responses and compared at the first point where they diverge.',
      es: 'Evaluación, observabilidad, gobernanza y reproducibilidad. Las ejecuciones se capturan con sus entradas, se reproducen con respuestas grabadas y se comparan en el primer punto en que divergen.',
    },
    value: {
      en: 'An AI feature can be trusted with more once its failures can be explained.',
      es: 'Se puede confiar más en una función de IA cuando sus fallos tienen explicación.',
    },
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
      en: 'Integrations and governed workflows: fixed steps where the rule is known, a model where it is not, a person where it matters. State survives a crash, and an unclear write is never repeated blindly.',
      es: 'Integraciones y flujos gobernados: pasos fijos donde se conoce la regla, un modelo donde no, una persona donde importa. El estado sobrevive a un fallo y una escritura dudosa nunca se repite a ciegas.',
    },
    value: {
      en: 'Hours of copying and chasing disappear without losing control of what gets written.',
      es: 'Desaparecen horas de copiar y perseguir tareas sin perder el control de lo que se escribe.',
    },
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
      en: 'Forecasting, simulation and statistical comparison. Options are tested under matched conditions, with uncertainty shown next to the result and not hidden behind it.',
      es: 'Previsión, simulación y comparación estadística. Las opciones se prueban en condiciones equivalentes, con la incertidumbre junto al resultado y no escondida detrás.',
    },
    value: {
      en: 'A change can be examined before it costs money, staff time or customers.',
      es: 'Un cambio se puede examinar antes de que cueste dinero, horas del equipo o clientes.',
    },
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
  domains: readonly DomainId[]
  /** Case study on this site, when one exists. Otherwise the public repository is the destination. */
  caseStudy?: string
  repository?: string
  summary: Localized
}

export const SYSTEMS: readonly System[] = [
  {
    id: 'reeprov', name: 'Reeprov', stage: 'public-beta', version: '0.2.0-beta.1',
    domains: ['reliability', 'agents'], repository: 'https://github.com/RaulMermans/Reeprov',
    summary: { en: 'Captures an agent run, replays the failure and tests the fix.', es: 'Captura la ejecución de un agente, reproduce el fallo y prueba la corrección.' },
  },
  {
    id: 'cortex-aion', name: 'Cortex Aion', stage: 'release-candidate', version: '0.9.0-rc.1',
    domains: ['decision', 'data', 'agents'], repository: 'https://github.com/RaulMermans/cortex-aion',
    summary: { en: 'Governed business intelligence, from a metric to an approved decision.', es: 'Inteligencia de negocio gobernada, de la métrica a la decisión aprobada.' },
  },
  {
    id: 'applied-ai-operations', name: 'Applied AI Operations', stage: 'release-candidate', version: '1.0.0-rc.1',
    domains: ['automation', 'reliability', 'agents'], repository: 'https://github.com/RaulMermans/applied-ai-operations',
    summary: { en: 'Business workflows where AI drafts and only the approved result is written.', es: 'Flujos de negocio donde la IA redacta y solo se escribe el resultado aprobado.' },
  },
  {
    id: 'iris', name: 'IRIS', stage: 'private', domains: ['agents', 'automation'], caseStudy: 'iris',
    repository: 'https://github.com/RaulMermans/IRIS-OS',
    summary: { en: 'Personal agent orchestration with a governed work queue. The architecture is public.', es: 'Orquestación personal de agentes con una cola de trabajo gobernada. La arquitectura es pública.' },
  },
  {
    id: 'halo-control', name: 'HALO Control', stage: 'private', domains: ['infrastructure', 'reliability'], caseStudy: 'halo-control',
    repository: 'https://github.com/RaulMermans/AMD-HALO-Control',
    summary: { en: 'Control plane for local models on one workstation. Supervised hardware pilot; public architecture.', es: 'Plano de control para modelos locales en una estación. Piloto supervisado en hardware; arquitectura pública.' },
  },
  {
    id: 'open-vs-code', name: 'Open VS Code', stage: 'private', domains: ['agents', 'infrastructure'], caseStudy: 'local-ai-coding-agent',
    summary: { en: 'Coding agent for local open-weight models, with reviewed patches and bounded context.', es: 'Agente de programación para modelos locales de pesos abiertos, con parches revisados y contexto acotado.' },
  },
  {
    id: 'virtual-insanity', name: 'Virtual Insanity', stage: 'experimental', version: '0.6.0a1',
    domains: ['agents', 'automation'], repository: 'https://github.com/RaulMermans/virtual-insanity',
    summary: { en: 'Local agent that works across tools, a browser and an isolated desktop.', es: 'Agente local que trabaja con herramientas, un navegador y un escritorio aislado.' },
  },
  {
    id: 'opstwin', name: 'OpsTwin', stage: 'prototype', domains: ['decision'], caseStudy: 'opstwin',
    repository: 'https://github.com/RaulMermans/OpsTwin',
    summary: { en: 'Simulates staffing and workflow changes before a live pilot.', es: 'Simula cambios de plantilla y de flujo antes de un piloto real.' },
  },
  {
    id: 'demandos', name: 'DemandOS', stage: 'prototype', domains: ['decision', 'data'], caseStudy: 'demandos',
    repository: 'https://github.com/RaulMermans/demand-OS',
    summary: { en: 'Demand forecasts and stockout risk from synthetic commerce records.', es: 'Previsión de demanda y riesgo de rotura de stock con datos sintéticos de comercio.' },
  },
  {
    id: 'relay', name: 'Relay', stage: 'private', domains: ['data'], caseStudy: 'relay',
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
export const SUPPORTING_SYSTEMS = ['iris', 'halo-control', 'open-vs-code', 'opstwin', 'demandos', 'virtual-insanity'] as const

/**
 * Business situations. This is the content base for the Sprint 02 mission
 * explorer: each one already names the domains it depends on.
 */
export type Engagement = {
  id: string
  situation: Localized
  response: Localized
  domains: readonly DomainId[]
  /** `href` is the English route. The Spanish slug comes from the route map in lib/i18n.ts. */
  service: { label: Localized; href: string }
}

export const ENGAGEMENTS: readonly Engagement[] = [
  {
    id: 'numbers', domains: ['data', 'decision'],
    situation: { en: 'Every team reports a different number.', es: 'Cada equipo presenta una cifra distinta.' },
    response: { en: 'I connect the sources, define each metric once and build reporting that shows where a figure came from.', es: 'Conecto las fuentes, defino cada métrica una sola vez y construyo informes que muestran de dónde sale cada cifra.' },
    service: { label: { en: 'Data and business intelligence', es: 'Datos e inteligencia de negocio' }, href: '/services/creative-automation' },
  },
  {
    id: 'handoffs', domains: ['automation', 'reliability'],
    situation: { en: 'People spend their day moving information between tools.', es: 'La gente pasa el día moviendo información entre herramientas.' },
    response: { en: 'I map the workflow, connect the software and automate the repetitive steps, with approval where a mistake would be expensive.', es: 'Mapeo el flujo, conecto el software y automatizo los pasos repetitivos, con aprobación donde un error saldría caro.' },
    service: { label: { en: 'Workflow automation and integrations', es: 'Automatización de flujos e integraciones' }, href: '/services/ai-integrations' },
  },
  {
    id: 'product', domains: ['agents', 'infrastructure'],
    situation: { en: 'There is an AI idea, and nobody knows whether it would work.', es: 'Hay una idea de IA y nadie sabe si funcionaría.' },
    response: { en: 'I build a working system around one real task, measure it and tell you where it breaks, including whether it can run on your own hardware.', es: 'Construyo un sistema funcional alrededor de una tarea real, lo mido y te digo dónde falla, incluido si puede ejecutarse en tu propio hardware.' },
    service: { label: { en: 'AI systems and applications', es: 'Sistemas y aplicaciones de IA' }, href: '/services/product-prototypes' },
  },
  {
    id: 'trust', domains: ['reliability', 'agents'],
    situation: { en: 'An AI feature is live, and nobody can explain its mistakes.', es: 'Una función de IA está en marcha y nadie sabe explicar sus errores.' },
    response: { en: 'I add tracing, evaluation and regression checks, so a failure can be reproduced and a fix can be shown to hold.', es: 'Añado trazas, evaluación y pruebas de regresión para poder reproducir un fallo y demostrar que la corrección aguanta.' },
    service: { label: { en: 'AI reliability and governance', es: 'Fiabilidad y gobernanza de la IA' }, href: '/services/ai-integrations' },
  },
  {
    id: 'internal-software', domains: ['automation', 'data'],
    situation: { en: 'The process has outgrown its spreadsheet.', es: 'El proceso ya no cabe en su hoja de cálculo.' },
    response: { en: 'I design and build internal software around how the team already works: interface, data model, permissions and deployment.', es: 'Diseño y construyo software interno a partir de cómo ya trabaja el equipo: interfaz, modelo de datos, permisos y despliegue.' },
    service: { label: { en: 'Custom internal software', es: 'Software interno a medida' }, href: '/services/web-development' },
  },
]

export const getDomain = (id: DomainId) => DOMAINS.find((domain) => domain.id === id)!
export const getSystem = (id: string) => SYSTEMS.find((system) => system.id === id)!
export const getSystemsForDomain = (id: DomainId) => SYSTEMS.filter((system) => system.domains.includes(id))

/** Internal case study when there is one, public repository otherwise. */
export function getSystemHref(system: System): { href: string; external: boolean } {
  if (system.caseStudy) return { href: `/case-studies/${system.caseStudy}`, external: false }
  if (system.repository) return { href: system.repository, external: true }
  throw new Error(`${system.id} has no public destination`)
}
