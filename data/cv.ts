import type { Locale } from '@/lib/i18n'

/**
 * Curriculum content. Only facts already published on this site or in a public
 * repository belong here (sources: docs/PROJECT_EVIDENCE.md). Dates and
 * employers are absent on purpose until Raúl supplies them.
 */
export const cv = {
  en: {
    title: 'Curriculum vitae',
    role: 'Applied AI Engineer',
    location: 'Madrid, Spain. Open to remote and EU work.',
    download: 'Download CV (PDF)', print: 'Print or save as PDF',
    profileTitle: 'Profile',
    profile: 'I design and develop AI systems, data infrastructure and software for business problems. My background is in marketing and commercial operations, so I start with the decision that has to be made and build the system around it: data, agents, workflow, interface and the checks that keep it dependable.',
    capabilitiesTitle: 'Capabilities',
    systemsTitle: 'Selected systems',
    systemsNote: 'Independent work. Stages are stated as documented in each project.',
    experienceTitle: 'Experience',
    experience: [
      { title: 'Independent engineering', context: 'AI systems, data products and internal tools', body: 'Design and development of the systems on this page, from architecture and evaluation to interface and documentation.' },
      { title: 'Commercial systems', context: 'CRM, lifecycle and partner programmes', body: 'Segmentation, campaign operations and partner programmes for large audiences, within real operational constraints.' },
      { title: 'Marketing teams', context: 'IE Marketing Lab', body: 'Team delivery with partners, deadlines and handoffs.' },
    ],
    educationTitle: 'Education',
    education: [
      { title: 'BBA, Marketing', context: 'IE University, Madrid' },
      { title: 'Exchange semester', context: 'University of Central Florida, Orlando' },
      { title: 'AI Agents Course, certificate of excellence', context: 'Hugging Face, December 2026' },
    ],
    technologyTitle: 'Technology',
    technologyNote: 'Used in the projects listed above.',
  },
  es: {
    title: 'Currículum',
    role: 'Ingeniero de IA aplicada',
    location: 'Madrid, España. Disponible en remoto y en la UE.',
    download: 'Descargar CV (PDF)', print: 'Imprimir o guardar en PDF',
    profileTitle: 'Perfil',
    profile: 'Diseño y desarrollo sistemas de IA, infraestructura de datos y software para problemas de negocio. Vengo del marketing y las operaciones comerciales, así que empiezo por la decisión que hay que tomar y construyo el sistema a su alrededor: datos, agentes, flujo de trabajo, interfaz y las comprobaciones que lo hacen fiable.',
    capabilitiesTitle: 'Capacidades',
    systemsTitle: 'Sistemas seleccionados',
    systemsNote: 'Trabajo independiente. Los estados son los documentados en cada proyecto.',
    experienceTitle: 'Experiencia',
    experience: [
      { title: 'Ingeniería independiente', context: 'Sistemas de IA, productos de datos y herramientas internas', body: 'Diseño y desarrollo de los sistemas de esta página, desde la arquitectura y la evaluación hasta la interfaz y la documentación.' },
      { title: 'Sistemas comerciales', context: 'CRM, ciclo de vida y programas de partners', body: 'Segmentación, operación de campañas y programas de partners para grandes audiencias, con restricciones operativas reales.' },
      { title: 'Equipos de marketing', context: 'IE Marketing Lab', body: 'Entrega en equipo con partners, plazos y traspasos.' },
    ],
    educationTitle: 'Formación',
    education: [
      { title: 'BBA, Marketing', context: 'IE University, Madrid' },
      { title: 'Semestre de intercambio', context: 'University of Central Florida, Orlando' },
      { title: 'AI Agents Course, certificado de excelencia', context: 'Hugging Face, diciembre de 2026' },
    ],
    technologyTitle: 'Tecnología',
    technologyNote: 'Usada en los proyectos anteriores.',
  },
} as const satisfies Record<Locale, unknown>

export const cvTechnology: readonly { label: Record<Locale, string>; items: string }[] = [
  { label: { en: 'Languages', es: 'Lenguajes' }, items: 'TypeScript, Python, SQL' },
  { label: { en: 'Applications', es: 'Aplicaciones' }, items: 'React, Next.js, FastAPI, Pydantic, SQLAlchemy' },
  { label: { en: 'Data', es: 'Datos' }, items: 'PostgreSQL, SQLite, Databricks SQL, Delta, Data Factory' },
  { label: { en: 'AI', es: 'IA' }, items: 'LangGraph, Ollama, Microsoft Foundry, OpenTelemetry' },
  { label: { en: 'Delivery', es: 'Entrega' }, items: 'Docker, GitHub Actions, Azure Container Apps, Cloud Run, Playwright, Vitest' },
]

export const cvSystems = ['reeprov', 'cortex-aion', 'applied-ai-operations', 'iris', 'halo-control', 'opstwin', 'virtual-insanity'] as const
