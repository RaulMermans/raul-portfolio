import type { Locale } from '@/lib/i18n'

export type EngagementFormat = {
  title: Record<Locale, string>
  situation: Record<Locale, string>
  outcome: Record<Locale, string>
}

/**
 * Potential initial engagement formats per canonical service slug.
 * Explicitly illustrative ways to start a focused technical collaboration —
 * not established agency packages or fixed-price retainers.
 */
export const ENGAGEMENT_FORMATS_BY_SERVICE: Record<string, readonly EngagementFormat[]> = {
  'product-prototypes': [
    {
      title: { en: 'Applied AI proof of concept', es: 'Prueba de concepto de IA aplicada' },
      situation: {
        en: 'When there is a concrete AI assistant or agent idea and the team needs to know whether it holds up on real tasks.',
        es: 'Cuando existe una idea concreta de asistente o agente y hace falta comprobar si funciona en tareas reales.',
      },
      outcome: {
        en: 'A bounded working prototype with scoped tools, evaluation cases, and an honest report of where it breaks.',
        es: 'Un prototipo acotado con herramientas definidas, casos de evaluación y un informe honesto de dónde falla.',
      },
    },
    {
      title: { en: 'Agent reliability and evaluation assessment', es: 'Evaluación de fiabilidad y agentes' },
      situation: {
        en: 'When an existing LLM or agent workflow fails unpredictably and teams cannot reproduce or regression-test fixes.',
        es: 'Cuando un flujo con LLM o agentes falla de forma impredecible y no se puede reproducir ni validar el arreglo.',
      },
      outcome: {
        en: 'Boundary execution capture, deterministic replay tests, and explicit release-gating criteria.',
        es: 'Captura en frontera, pruebas de repetición deterministas y criterios explícitos antes de publicar.',
      },
    },
  ],
  'creative-automation': [
    {
      title: { en: 'Data and reporting infrastructure assessment', es: 'Evaluación de infraestructura de datos y reporting' },
      situation: {
        en: 'When teams reconcile conflicting spreadsheets and dashboards without one agreed metric definition.',
        es: 'Cuando los equipos comparan hojas y paneles contradictorios sin una definición común de métricas.',
      },
      outcome: {
        en: 'A clear blueprint for source connectors, quarantine rules, canonical KPI definitions, and lineage.',
        es: 'Un plano claro de conectores, reglas de cuarentena, definiciones únicas de KPI y linaje.',
      },
    },
    {
      title: { en: 'Decision-support model prototype', es: 'Prototipo de apoyo a decisiones' },
      situation: {
        en: 'When staffing, inventory, or operational tradeoffs are too expensive to test blindly in production.',
        es: 'Cuando probar cambios de plantilla, inventario u operación directamente en vivo resulta caro.',
      },
      outcome: {
        en: 'A transparent forecasting or scenario-simulation prototype with explicit assumptions and visible uncertainty.',
        es: 'Un prototipo transparente de previsión o simulación de escenarios con supuestos e incertidumbre visibles.',
      },
    },
  ],
  'ai-integrations': [
    {
      title: { en: 'AI workflow assessment', es: 'Evaluación de flujos de IA' },
      situation: {
        en: 'When teams want to automate manual work with AI without exposing external systems to unreviewed writes.',
        es: 'Cuando se quiere automatizar trabajo manual con IA sin exponer sistemas externos a escrituras sin revisión.',
      },
      outcome: {
        en: 'A mapped workflow separating deterministic rules, model drafting, approval gates, and failure handling.',
        es: 'Un flujo mapeado que separa reglas deterministas, redacción del modelo, controles de aprobación y manejo de fallos.',
      },
    },
    {
      title: { en: 'Business process automation prototype', es: 'Prototipo de automatización operativa' },
      situation: {
        en: 'When repetitive copying and handoffs across existing tools slow daily operations.',
        es: 'Cuando copiar datos y hacer traspasos entre herramientas frena la operación diaria.',
      },
      outcome: {
        en: 'A working integration prototype with durable step state, human approval on costly actions, and audit logs.',
        es: 'Un prototipo de integración funcional con estado por paso, aprobación humana en acciones costosas y auditoría.',
      },
    },
  ],
  'web-development': [
    {
      title: { en: 'Custom internal software development', es: 'Desarrollo de software interno a medida' },
      situation: {
        en: 'When a recurring operational workflow has outgrown spreadsheets or fragmented manual handoffs.',
        es: 'Cuando un flujo operativo recurrente ya no cabe en hojas de cálculo ni traspasos manuales.',
      },
      outcome: {
        en: 'A scoped internal web application with a clean relational data model, permissions, and maintainable handover.',
        es: 'Una aplicación web interna acotada con modelo de datos relacional, permisos y entrega mantenible.',
      },
    },
    {
      title: { en: 'Forward-deployed technical collaboration', es: 'Colaboración técnica integrada' },
      situation: {
        en: 'When a founder or engineering team needs hands-on product, frontend, or applied-AI implementation capacity.',
        es: 'Cuando un fundador o equipo de ingeniería necesita capacidad práctica en producto, frontend o IA aplicada.',
      },
      outcome: {
        en: 'Working production-quality modules, interfaces, or evaluation tooling shipped directly into the team repository.',
        es: 'Módulos funcionales, interfaces o herramientas de evaluación integrados directamente en el repositorio del equipo.',
      },
    },
  ],
}
