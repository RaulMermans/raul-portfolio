import type { Locale } from '@/lib/i18n'

/**
 * Curriculum content synchronized with the English and Spanish CV PDFs supplied
 * by Raúl Mermans on 31 December 2026 (personal phone number intentionally
 * omitted from the public web page). Downloadable PDFs in public/cv/ remain
 * held until phone-redacted PDF copies are approved for public distribution.
 */
export const cv = {
  en: {
    title: 'Curriculum vitae',
    role: 'Applied AI Engineer',
    location: 'Málaga, Spain · EU citizen (ES/BE) · Open to relocate & remote.',
    download: 'Download CV (PDF)', print: 'Print or save as PDF',
    profileTitle: 'Profile',
    profile: 'Applied AI & Data Engineer with 2 years of hands-on generative AI experience across professional and independent projects. Experienced in designing and delivering end-to-end AI solutions, agentic systems and data platforms that address real business challenges. Combines software engineering, data engineering and commercial acumen with cross-functional stakeholder collaboration. BBA graduate from IE University, pursuing a Master’s in Big Data.',
    capabilitiesTitle: 'Capabilities',
    systemsTitle: 'Selected systems',
    systemsNote: 'Independent engineering work. Stages are stated as documented in each project.',
    experienceTitle: 'Experience',
    experience: [
      {
        title: 'Applied AI Engineer — Hammam Al Ándalus',
        context: 'Málaga, Spain · Aug 2026 – Present',
        body: 'Architected and delivered an AI-powered operational intelligence platform for company-wide adoption integrating 5 business data domains; developed demand forecasting, price-elasticity and scenario modelling across 3 business functions; owned end-to-end delivery across 3 internal product initiatives spanning scalable applications, data pipelines, REST APIs and intelligent automation.',
      },
      {
        title: 'CRM Specialist | Automation & Analytics — Perfumerías Primor',
        context: 'Málaga, Spain · Aug 2025 – Aug 2026',
        body: 'Managed data-driven lifecycle CRM campaigns across 4 European markets supporting an 8M+ user base with email open rates above 40%. Partnered with CRM and Data Analytics teams to develop automated customer journeys, AI prototypes and competitive intelligence workflows.',
      },
      {
        title: 'Merged Open-Source Contributions & Additional Experience',
        context: 'OpenLIT · OpenJudge · Lemonade · NASA Space Apps 2026 · IE Marketing Lab',
        body: 'Merged contributions to OpenLIT (LangGraph memory connector), OpenJudge (grader fix) and Lemonade (configuration validation). NASA Space Apps 2026 — AETHRA (team project). IE Marketing Lab: led a five-person team across eight companies.',
      },
    ],
    educationTitle: 'Education & Certifications',
    education: [
      { title: 'Master’s Degree in Big Data for Business', context: 'Universidad Alfonso X el Sabio (UAX) · Online, Spain · Oct 2026 – Present' },
      { title: 'Bachelor of Business Administration (Marketing)', context: 'IE University, Madrid · Sep 2021 – Jul 2025 · IE High Potential Award scholarship' },
      { title: 'Exchange semester', context: 'University of Central Florida (Orlando, USA) · 2024' },
      { title: 'Hugging Face AI Agents Course', context: 'Certificate of excellence (2026) · Languages: Spanish & English (Native), Dutch/German/Italian (Basic)' },
    ],
    technologyTitle: 'Technical skills',
    technologyNote: 'Applied across professional roles and the engineering systems listed above.',
  },
  es: {
    title: 'Currículum',
    role: 'Ingeniero de IA aplicada',
    location: 'Málaga, España · Ciudadanía UE (ES/BE) · Disponibilidad para traslado y remoto.',
    download: 'Descargar CV (PDF)', print: 'Imprimir o guardar en PDF',
    profileTitle: 'Perfil',
    profile: 'Ingeniero de IA aplicada y datos con 2 años de experiencia práctica en IA generativa en proyectos profesionales e independientes. Experiencia en el diseño y entrega de soluciones integrales de IA, sistemas agénticos y plataformas de datos que resuelven retos de negocio. Combino ingeniería de software, ingeniería de datos y visión comercial con la colaboración interdepartamental. Graduado en ADE por IE University y cursando un máster en Big Data.',
    capabilitiesTitle: 'Capacidades',
    systemsTitle: 'Sistemas seleccionados',
    systemsNote: 'Trabajo independiente de ingeniería. Los estados son los documentados en cada proyecto.',
    experienceTitle: 'Experiencia profesional',
    experience: [
      {
        title: 'Ingeniero de IA aplicada — Hammam Al Ándalus',
        context: 'Málaga, España · Ago. 2026 – Actualidad',
        body: 'Diseñé y entregué una plataforma de inteligencia operativa con IA para adopción en toda la organización integrando 5 dominios de datos; desarrollé previsión de demanda, elasticidad de precios y modelización de escenarios en 3 áreas de negocio; lideré la entrega técnica integral de 3 iniciativas internas de aplicaciones escalables, pipelines de datos, APIs REST y automatizaciones.',
      },
      {
        title: 'Especialista CRM | Automatización y analítica — Perfumerías Primor',
        context: 'Málaga, España · Ago. 2025 – Ago. 2026',
        body: 'Gestioné campañas CRM de ciclo de vida basadas en datos en 4 mercados europeos con una base superior a 8 millones de usuarios y tasas de apertura por encima del 40 %. Colaboré con CRM y Data Analytics en flujos automatizados de clientes, prototipos de IA e inteligencia competitiva.',
      },
      {
        title: 'Contribuciones Open Source y experiencia adicional',
        context: 'OpenLIT · OpenJudge · Lemonade · NASA Space Apps 2026 · IE Marketing Lab',
        body: 'Contribuciones aceptadas en OpenLIT (memoria en LangGraph), OpenJudge (corrección de evaluador) y Lemonade (validación de configuración). NASA Space Apps 2026 — AETHRA (equipo). IE Marketing Lab: liderazgo de 5 personas en proyectos para 8 empresas.',
      },
    ],
    educationTitle: 'Formación académica y certificaciones',
    education: [
      { title: 'Máster en Big Data para los Negocios', context: 'Universidad Alfonso X el Sabio (UAX) · Online, España · Oct. 2026 – Actualidad' },
      { title: 'Grado en Administración y Dirección de Empresas (Marketing)', context: 'IE University, Madrid · Sep. 2021 – Jul. 2025 · Beca IE High Potential Award' },
      { title: 'Semestre de intercambio', context: 'University of Central Florida (Orlando, EE. UU.) · 2024' },
      { title: 'Hugging Face AI Agents Course', context: 'Certificado de excelencia (2026) · Idiomas: español e inglés (nativos), neerlandés/alemán/italiano (básico)' },
    ],
    technologyTitle: 'Competencias técnicas',
    technologyNote: 'Aplicadas en roles profesionales y en los sistemas de ingeniería anteriores.',
  },
} as const satisfies Record<Locale, unknown>

export const cvTechnology: readonly { label: Record<Locale, string>; items: string }[] = [
  { label: { en: 'AI Engineering', es: 'Ingeniería de IA' }, items: 'Agentic AI, LLM Orchestration, RAG, Embeddings & Vector Search, LangGraph, MCP, Tool Calling, OpenAI, Azure OpenAI, Microsoft Foundry, Hugging Face' },
  { label: { en: 'AI Reliability', es: 'Fiabilidad de IA' }, items: 'LLM Evaluation, Regression Tests, Observability (OpenTelemetry), Human-in-the-loop, Workflow Automation' },
  { label: { en: 'Software Engineering', es: 'Ingeniería de software' }, items: 'Python, TypeScript, SQL, REST API Design & Integration, React/Next.js, Django/DRF, FastAPI' },
  { label: { en: 'Data Engineering & Analytics', es: 'Ingeniería y analítica de datos' }, items: 'Azure Databricks, PySpark/Spark SQL, Delta Lake, ADLS Gen2, Unity Catalog, PostgreSQL, Azure DocumentDB, ETL/ELT, Data Quality, Predictive Analytics' },
  { label: { en: 'Cloud & Runtime', es: 'Cloud e inferencia' }, items: 'Azure Container Apps, Google Cloud Run, Vercel, Docker, Linux, Ollama, llama.cpp, GitHub Actions (CI/CD), Pytest, Vitest, Playwright' },
]

export const cvSystems = ['reeprov', 'cortex-aion', 'applied-ai-operations', 'iris', 'halo-control', 'opstwin', 'virtual-insanity'] as const
