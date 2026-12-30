import type { Locale } from '@/lib/i18n'
import type { OpsOutcome } from '@/lib/journeys/ops-simulation'

export const opsSimulationCopy = {
  en: {
    title: 'Operational Scenario Simulation',
    question: 'What happens to queues, wait times and SLA compliance before you change staffing or process?',
    premise: 'Synthetic 8-hour service shift inspired by OpsTwin. Every figure is computed deterministically in the browser from the four controls below — no live model and no real customer data.',
    presetsLabel: 'Illustrative scenarios',
    presets: {
      baseline: 'Baseline shift',
      spike: 'Demand spike (+42%)',
      streamlined: 'Faster triage + 1 lane',
    },
    controlsTitle: 'Operational variables',
    controls: {
      demandPerDay: { label: 'Customer demand', unit: 'cases / shift' },
      lanes: { label: 'Available capacity', unit: 'active lanes' },
      minutesPerCase: { label: 'Processing time', unit: 'min / case' },
      staff: { label: 'Staffing availability', unit: 'team members' },
    },
    reset: 'Reset to baseline',
    metricsTitle: 'Illustrative shift outcomes (vs baseline)',
    metrics: {
      completed: 'Completed cases',
      avgWait: 'Average wait',
      sla: 'Within 20m SLA',
      endBacklog: 'End-of-shift backlog',
      utilization: 'Capacity utilization',
    },
    minutesUnit: 'min',
    chartTitle: 'Hourly arrivals, capacity and carry-over backlog',
    legend: {
      arrivals: 'Arrivals',
      capacity: 'Hourly capacity',
      backlog: 'Backlog (copper = SLA pressure)',
    },
    bottlenecks: {
      balanced: 'Balanced shift: current staffing, active lanes and handling time absorb the midday peak within the 20-minute SLA target.',
      staffing: 'Staffing constraint: available capacity lanes have room, but shift headcount cannot clear peak arrivals without carrying backlog.',
      lanes: 'Channel capacity constraint: extra staff cannot run concurrently because active processing lanes cap parallel work (2 staff per lane).',
      'handle-time': 'Processing-time constraint: long per-case handling time compounds peak queues faster than adding headcount alone.',
    } satisfies Record<OpsOutcome['bottleneck'], string>,
    assumptionsTitle: 'Model assumptions & limitations',
    assumptions: [
      'Deterministic 8-hour shift (09:00–16:00) with a fixed midday peak arrival curve and 20-minute SLA target.',
      'Effective parallel servers equal min(staff, active lanes × 2). Real operations also experience handoff delays, breaks and variable case complexity.',
      'Simulated backlog, wait-time and SLA shifts are illustrative model comparisons — never verified commercial savings or production guarantees.',
    ],
    proofText: 'OpsTwin applies paired, seeded discrete-event simulation (SimPy + FastAPI) to compare staffing and workflow interventions under identical synthetic demand.',
    proofLimit: 'Public prototype (MIT); not validated in a live commercial operation.',
    caseStudyLink: 'Read the OpsTwin case study',
    liveAnnouncement: (wait: number, sla: number, backlog: number) =>
      `Updated simulation: average wait ${wait} minutes, ${sla}% within 20-minute SLA, ${backlog} cases remaining in backlog.`,
  },
  es: {
    title: 'Simulación de escenarios operativos',
    question: '¿Qué ocurre con las colas, las esperas y el cumplimiento de SLA antes de cambiar plantilla o proceso?',
    premise: 'Turno sintético de 8 horas inspirado en OpsTwin. Cada cifra se calcula de forma determinista en el navegador a partir de los cuatro controles: sin modelo en vivo ni datos reales de clientes.',
    presetsLabel: 'Escenarios ilustrativos',
    presets: {
      baseline: 'Turno base',
      spike: 'Pico de demanda (+42%)',
      streamlined: 'Triaje rápido + 1 canal',
    },
    controlsTitle: 'Variables operativas',
    controls: {
      demandPerDay: { label: 'Demanda de clientes', unit: 'casos / turno' },
      lanes: { label: 'Capacidad disponible', unit: 'canales activos' },
      minutesPerCase: { label: 'Tiempo de proceso', unit: 'min / caso' },
      staff: { label: 'Disponibilidad de equipo', unit: 'personas en turno' },
    },
    reset: 'Restablecer línea base',
    metricsTitle: 'Resultados ilustrativos del turno (frente a línea base)',
    metrics: {
      completed: 'Casos completados',
      avgWait: 'Espera media',
      sla: 'Dentro de SLA 20 min',
      endBacklog: 'Cola al cierre',
      utilization: 'Uso de capacidad',
    },
    minutesUnit: 'min',
    chartTitle: 'Llegadas por hora, capacidad y cola acumulada',
    legend: {
      arrivals: 'Llegadas',
      capacity: 'Capacidad / hora',
      backlog: 'Cola acumulada (cobre = presión SLA)',
    },
    bottlenecks: {
      balanced: 'Turno equilibrado: la plantilla, los canales activos y el tiempo por caso absorben el pico del mediodía dentro del objetivo de 20 minutos.',
      staffing: 'Cuello de plantilla: los canales tienen margen, pero las personas en turno no bastan para absorber las llegadas punta sin acumular cola.',
      lanes: 'Cuello de capacidad de canales: añadir personal no paraleliza más trabajo porque los canales activos limitan el máximo simultáneo (2 personas por canal).',
      'handle-time': 'Cuello de tiempo de proceso: un tiempo alto por caso amplifica la cola en horas punta más rápido de lo que corrige añadir plantilla.',
    } satisfies Record<OpsOutcome['bottleneck'], string>,
    assumptionsTitle: 'Supuestos y límites del modelo',
    assumptions: [
      'Turno determinista de 8 horas (09:00–16:00) con curva fija de llegadas al mediodía y objetivo de SLA de 20 minutos.',
      'Los puestos efectivos en paralelo son min(plantilla, canales activos × 2). Una operación real añade pausas, traspasos y complejidad variable.',
      'Los cambios simulados en cola, espera y SLA son comparaciones ilustrativas del modelo, nunca ahorros comerciales verificados ni garantías en producción.',
    ],
    proofText: 'OpsTwin aplica simulación discreta emparejada con semilla (SimPy + FastAPI) para comparar cambios de plantilla y flujo bajo la misma demanda sintética.',
    proofLimit: 'Prototipo público (MIT); no validado en una operación comercial real.',
    caseStudyLink: 'Leer el caso de estudio de OpsTwin',
    liveAnnouncement: (wait: number, sla: number, backlog: number) =>
      `Simulación actualizada: espera media de ${wait} minutos, ${sla}% dentro del SLA de 20 minutos y ${backlog} casos en cola al cierre.`,
  },
} as const satisfies Record<Locale, unknown>
