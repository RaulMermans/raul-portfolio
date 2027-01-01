'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { FLAGSHIPS, STAGES, getSystem, getSystemHref } from '@/data/living-architecture'
import { KineticTitle } from '@/components/motion/KineticTitle'
import { Magnetic } from '@/components/motion/Magnetic'
import { ScrollRevealPlate } from '@/components/motion/ScrollRevealPlate'
import { ServiceDiagramVisual } from '@/components/home/ServiceDiagramVisual'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath } from '@/lib/i18n'
import styles from './HomeEditorial.module.css'

const HeroWebGLStage = dynamic(() => import('./HeroWebGLStage'), { ssr: false })

const FLAGSHIP_FLOWS: Record<string, { es: readonly string[]; en: readonly string[] }> = {
  reeprov: {
    es: ['Traza capturada', 'Fallo en nodo 03', 'Bifurcación controlada', '5/5 verificadas'],
    en: ['Captured trace', 'Fault at node 03', 'Controlled fork', '5/5 verified'],
  },
  'cortex-aion': {
    es: ['Fuentes dispersas', 'Cuarentena de datos', 'Métrica gobernada', 'Respuesta con citas'],
    en: ['Fragmented sources', 'Data quarantine', 'Governed metric', 'Cited answer'],
  },
  'applied-ai-operations': {
    es: ['Borrador IA', 'Puerta de política', 'Aprobación humana', 'Escritura verificada'],
    en: ['AI draft', 'Policy gate', 'Human approval', 'Verified write'],
  },
}

const COPY = {
  es: {
    heroSub: 'IA aplicada · Producto · Dirección visual',
    workHeading: 'Proyectos',
    allCases: 'Ver todos los proyectos',
    servicesHeading: 'Servicios',
    serviceCta: 'Ver cómo trabajamos',
    services: [
      {
        index: '01',
        title: 'Soluciones de IA aplicada',
        short: 'Asistentes y flujos diseñados para tareas concretas de tu equipo, con controles claros antes de actuar.',
        deliverables: ['Prototipo funcional en semanas', 'Reglas y límites medibles', 'Pruebas antes de salir a producción'],
        href: '/services/prototipos-producto-ia',
      },
      {
        index: '02',
        title: 'Datos e inteligencia de negocio',
        short: 'Convertir datos dispersos y hojas sueltas en métricas fiables para tomar mejores decisiones cada semana.',
        deliverables: ['Una única definición por KPI', 'Detección automática de errores', 'Informes respaldados por datos reales'],
        href: '/services/automatizacion-creativa',
      },
      {
        index: '03',
        title: 'Automatización e integración',
        short: 'Conectar CRM, ERP y herramientas internas para eliminar tareas manuales sin perder supervisión humana.',
        deliverables: ['Aprobación humana en acciones clave', 'Integración con tus APIs y CRM', 'Registro claro de cada cambio'],
        href: '/services/integraciones-ia',
      },
      {
        index: '04',
        title: 'Producto digital y diseño web',
        short: 'Interfaces rápidas, claras y bien diseñadas que explican tu producto y generan conversaciones reales.',
        deliverables: ['Dirección visual y tipografía', 'Desarrollo frontend en Next.js', 'Accesibilidad y velocidad real'],
        preview: '/images/photography/architecture/Arquitecture1.webp',
        href: '/services/sistemas-de-marca',
      },
    ],
    backgroundHeading: 'Trayectoria',
    cvCta: 'Ver CV completo',
    backgroundRows: [
      {
        org: 'Hammam Al Ándalus',
        role: 'Ingeniero de IA aplicada',
        detail: 'Arquitectura de plataforma interna de inteligencia operativa con IA en 5 dominios de negocio.',
        period: '2026 — Actualidad',
      },
      {
        org: 'Perfumerías Primor',
        role: 'Especialista CRM, automatización y analítica',
        detail: 'Automatización de ciclo de vida y campañas basadas en datos en 4 mercados (+8M usuarios).',
        period: '2025 — 2026',
      },
      {
        org: 'Open Source',
        role: 'Contribuciones verificadas',
        detail: 'Aportaciones aceptadas en OpenLIT (LangGraph), OpenJudge y Lemonade.',
        period: '2025 — 2026',
      },
      {
        org: 'Formación',
        role: 'Máster en Big Data (UAX) · ADE Marketing (IE University)',
        detail: 'Semestre de intercambio en University of Central Florida (UCF) · Beca IE High Potential.',
        period: '2021 — 2027',
      },
    ],
    contactHeading: '¿Construimos algo juntos?',
    copyEmail: 'Copiar email',
    copiedEmail: 'Copiado ✓',
    aboutLink: 'Sobre mí',
    photoLink: 'Fotografía',
  },
  en: {
    heroSub: 'Applied AI · Product · Visual Direction',
    workHeading: 'Selected Work',
    allCases: 'All projects',
    servicesHeading: 'Services',
    serviceCta: 'Explore service',
    services: [
      {
        index: '01',
        title: 'Applied AI Solutions',
        short: 'Focused AI assistants and workflows built around real team tasks, with clear guardrails before anything runs.',
        deliverables: ['Working prototype in weeks', 'Clear rules & safety boundaries', 'Verified before going live'],
        href: '/en/services/product-prototypes',
      },
      {
        index: '02',
        title: 'Data & Business Intelligence',
        short: 'Turn fragmented spreadsheets and disconnected tools into reliable metrics your team can act on every week.',
        deliverables: ['One trusted definition per KPI', 'Automatic data quality checks', 'Answers backed by real records'],
        href: '/en/services/creative-automation',
      },
      {
        index: '03',
        title: 'Process Automation & Integration',
        short: 'Connect CRM, ERP, and internal tools to remove repetitive manual work while keeping human oversight.',
        deliverables: ['Human sign-off on critical actions', 'Clean CRM, ERP & API links', 'Full audit trail on every update'],
        href: '/en/services/ai-integrations',
      },
      {
        index: '04',
        title: 'Digital Product Design & Web',
        short: 'Fast, clear, carefully crafted web experiences that explain your product and start the right conversations.',
        deliverables: ['Visual & typographic direction', 'Production Next.js engineering', 'Fast loading & WCAG AA'],
        preview: '/images/photography/architecture/Arquitecture1.webp',
        href: '/en/services/brand-systems',
      },
    ],
    backgroundHeading: 'Background',
    cvCta: 'Read full CV',
    backgroundRows: [
      {
        org: 'Hammam Al Ándalus',
        role: 'Applied AI Engineer',
        detail: 'Architecting an internal AI operational intelligence platform across 5 business domains.',
        period: '2026 — Present',
      },
      {
        org: 'Perfumerías Primor',
        role: 'CRM Automation & Analytics Specialist',
        detail: 'Data-driven lifecycle automation across 4 European markets (8M+ user base).',
        period: '2025 — 2026',
      },
      {
        org: 'Open Source',
        role: 'Verified Contributions',
        detail: 'Accepted contributions in OpenLIT (LangGraph), OpenJudge, and Lemonade.',
        period: '2025 — 2026',
      },
      {
        org: 'Education',
        role: 'MSc Big Data (UAX) · BBA Marketing (IE University)',
        detail: 'Exchange semester at University of Central Florida (UCF) · IE High Potential Award.',
        period: '2021 — 2027',
      },
    ],
    contactHeading: 'Let’s build something together.',
    copyEmail: 'Copy email',
    copiedEmail: 'Copied ✓',
    aboutLink: 'About',
    photoLink: 'Photography',
  },
} as const

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1]

export default function HomeEditorial({ locale }: { locale: Locale }) {
  const c = COPY[locale]
  const prefersReduced = useReducedMotion()
  const [activeService, setActiveService] = useState(0)
  const [copied, setCopied] = useState(false)

  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroTextY = useTransform(heroScroll, [0, 1], [0, 72])
  const heroTextScale = useTransform(heroScroll, [0, 1], [1, 0.94])
  const heroTextOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.15])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_CONTACT_EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable */
    }
  }

  const currentService = c.services[activeService]

  return (
    <div className={styles.page}>
      {/* 1. Full-Viewport (100svh) Sculptural Minimalism WebGL Hero */}
      <section ref={heroRef} className={styles.heroFull} aria-label="Raúl Mermans">
        <HeroWebGLStage mode="minimal" />

        <motion.div
          className={styles.heroCenter}
          style={prefersReduced ? undefined : { y: heroTextY, scale: heroTextScale, opacity: heroTextOpacity }}
        >
          <div className={styles.titleMask}>
            <motion.div
              className={styles.heroTitleWrap}
              initial={prefersReduced ? false : { y: '105%', opacity: 0.01 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.95, delay: 0.14, ease: EASE_EXPO }}
            >
              <KineticTitle text="Raúl Mermans" className={styles.heroName} as="h1" />
            </motion.div>
          </div>

          <motion.span
            className={styles.heroDivider}
            aria-hidden="true"
            initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.75, delay: 0.42, ease: EASE_EXPO }}
          />

          <motion.p
            className={styles.heroSub}
            initial={prefersReduced ? false : { opacity: 0, y: 12, letterSpacing: '0.26em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.16em' }}
            transition={{ duration: 0.85, delay: 0.48, ease: EASE_EXPO }}
          >
            {c.heroSub}
          </motion.p>
        </motion.div>
      </section>

      {/* 2. Selected Work — Architectural Rise over Dark Stage */}
      <section id="work" className={styles.workBand} aria-labelledby="work-heading">
        <div className={styles.container}>
          <header className={styles.centeredHead}>
            <h2 id="work-heading">{c.workHeading}</h2>
          </header>

          <div className={styles.projectGrid}>
            {FLAGSHIPS.map((item, idx) => {
              const sys = getSystem(item.system)
              const dest = getSystemHref(sys)
              const flow = FLAGSHIP_FLOWS[item.system]?.[locale] ?? []
              return (
                <article
                  key={item.system}
                  id={`system-${sys.id}`}
                  className={idx === 0 ? `${styles.projectCard} ${styles.projectHero}` : styles.projectCard}
                >
                  <Link href={localizePath(dest.href, locale)} className={styles.projectMediaLink}>
                    <ScrollRevealPlate
                      className={idx === 0 ? `${styles.projectMedia} ${styles.projectMediaHero}` : styles.projectMedia}
                      scaleFrom={1.03}
                      yRange={[10, -10]}
                    >
                      {flow.length > 0 && (
                        <div className={styles.mechanismBar} aria-hidden="true">
                          {flow.map((step, sIdx) => (
                            <span key={step} className={styles.mechanismNode}>
                              {sIdx > 0 && <span className={styles.mechanismArrow}>→</span>}
                              <span className={sIdx === flow.length - 1 ? styles.mechanismFinal : undefined}>{step}</span>
                            </span>
                          ))}
                        </div>
                      )}
                      <div className={styles.projectImageSlot}>
                        <Image
                          src={item.image.src}
                          alt={item.image.alt[locale]}
                          width={item.image.width}
                          height={item.image.height}
                          sizes={idx === 0 ? '(max-width: 900px) 100vw, 88vw' : '(max-width: 900px) 100vw, 44vw'}
                          priority={idx === 0}
                        />
                      </div>
                    </ScrollRevealPlate>
                  </Link>

                  <div className={styles.projectMeta}>
                    <div className={styles.projectTitleRow}>
                      <h3>
                        <Link href={localizePath(dest.href, locale)}>{sys.name}</Link>
                      </h3>
                      <span className={styles.projectStage}>
                        {STAGES[sys.stage][locale]}{sys.version ? ` · ${sys.version}` : ''}
                      </span>
                    </div>
                    <p>{sys.summary[locale]}</p>
                  </div>
                </article>
              )
            })}
          </div>

          <div className={styles.centeredAction}>
            <Link href={localizePath('/case-studies', locale)} className={styles.pillLink}>
              {c.allCases} →
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Interactive Dark Studio Services Showcase — Original Schematics & Business Copy */}
      <section id="services" className={styles.servicesBand} aria-labelledby="services-heading">
        <div className={styles.container}>
          <header className={styles.centeredHeadDark}>
            <h2 id="services-heading">{c.servicesHeading}</h2>
          </header>

          <div className={styles.servicesLayout}>
            <div className={styles.servicesRail} role="tablist" aria-label={c.servicesHeading}>
              {c.services.map((service, idx) => {
                const isActive = idx === activeService
                return (
                  <button
                    key={service.href}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={isActive ? `${styles.serviceTab} ${styles.serviceTabActive}` : styles.serviceTab}
                    onMouseEnter={() => setActiveService(idx)}
                    onClick={() => setActiveService(idx)}
                  >
                    <span className={styles.serviceIdx}>{service.index}</span>
                    <span className={styles.serviceTabBody}>
                      <strong>{service.title}</strong>
                      <span>{service.short}</span>
                    </span>
                    <span className={styles.serviceArrow} aria-hidden="true">→</span>
                  </button>
                )
              })}
            </div>

            <div className={styles.servicePanel}>
              <div className={styles.servicePreviewBox}>
                {c.services.map((service, idx) => (
                  <div
                    key={service.href}
                    className={
                      idx === activeService
                        ? `${styles.serviceVisualLayer} ${styles.serviceVisualLayerActive}`
                        : styles.serviceVisualLayer
                    }
                    aria-hidden={idx !== activeService}
                  >
                    {'preview' in service && service.preview ? (
                      <Image
                        src={service.preview}
                        alt={service.title}
                        fill
                        loading="eager"
                        sizes="(max-width: 960px) 100vw, 48vw"
                        style={{ objectFit: 'cover', borderRadius: '10px' }}
                      />
                    ) : (
                      <ServiceDiagramVisual index={idx} locale={locale} />
                    )}
                  </div>
                ))}
              </div>

              <div className={styles.servicePanelFooter}>
                <ul className={styles.deliverablesList}>
                  {currentService.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <Link href={currentService.href} className={styles.serviceExploreBtn}>
                  {c.serviceCta} ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Compact Editorial Background Strip (WP7) */}
      <section id="background" className={styles.backgroundBand} aria-labelledby="background-heading">
        <div className={styles.container}>
          <div className={styles.backgroundHead}>
            <h2 id="background-heading">{c.backgroundHeading}</h2>
            <Link href={localizePath('/cv', locale)} className={styles.backgroundCvLink}>
              {c.cvCta} →
            </Link>
          </div>

          <ul className={styles.backgroundList}>
            {c.backgroundRows.map((row) => (
              <li key={row.org} className={styles.backgroundRow}>
                <strong className={styles.backgroundOrg}>{row.org}</strong>
                <div className={styles.backgroundBody}>
                  <span className={styles.backgroundRole}>{row.role}</span>
                  <span className={styles.backgroundDetail}>{row.detail}</span>
                </div>
                <span className={styles.backgroundPeriod}>{row.period}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Monumental High-Contrast Contact CTA */}
      <section id="contact" className={styles.contactStage} aria-labelledby="contact-heading">
        <div className={styles.contactInner}>
          <h2 id="contact-heading" className={styles.contactHeadline}>{c.contactHeading}</h2>

          <div className={styles.contactCtaRow}>
            <Magnetic intensity={0.2}>
              <a href={PUBLIC_CONTACT_MAILTO} className={styles.contactCta}>
                <span>{PUBLIC_CONTACT_EMAIL}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </Magnetic>

            <button type="button" className={styles.copyBtn} onClick={handleCopyEmail}>
              {copied ? c.copiedEmail : c.copyEmail}
            </button>
          </div>

          <nav className={styles.contactLinks} aria-label="Social and profile links">
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <Link href={localizePath('/cv', locale)}>CV</Link>
            <Link href={localizePath('/photography', locale)}>{c.photoLink}</Link>
            <Link href={localizePath('/about', locale)}>{c.aboutLink}</Link>
          </nav>
        </div>
      </section>
    </div>
  )
}
