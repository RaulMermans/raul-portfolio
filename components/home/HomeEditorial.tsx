'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { FLAGSHIPS, STAGES, getSystem, getSystemHref } from '@/data/living-architecture'
import { KineticTitle } from '@/components/motion/KineticTitle'
import { Magnetic } from '@/components/motion/Magnetic'
import { ScrollRevealPlate } from '@/components/motion/ScrollRevealPlate'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath } from '@/lib/i18n'
import styles from './HomeEditorial.module.css'

const HeroWebGLStage = dynamic(() => import('./HeroWebGLStage'), { ssr: false })

const COPY = {
  es: {
    heroSub: 'IA aplicada · Producto · Dirección visual',
    workHeading: 'Proyectos',
    allCases: 'Ver todos los proyectos',
    servicesHeading: 'Servicios',
    serviceCta: 'Explorar servicio',
    services: [
      {
        index: '01',
        title: 'Sistemas y aplicaciones de IA',
        short: 'Agentes acotados, evaluación determinista y prototipos funcionales.',
        deliverables: ['Arquitectura de agentes y límites', 'Suites de evaluación y replay', 'Prototipo en producción controlada'],
        preview: FLAGSHIPS[0].image.src,
        href: '/services/prototipos-producto-ia',
      },
      {
        index: '02',
        title: 'Datos e inteligencia de negocio',
        short: 'Pipelines trazables, cuarentena de calidad y métricas gobernadas.',
        deliverables: ['Modelado semántico de métricas', 'Validación y cuarentena de datos', 'Analítica ligada a evidencia'],
        preview: FLAGSHIPS[1].image.src,
        href: '/services/automatizacion-creativa',
      },
      {
        index: '03',
        title: 'Automatización e integración',
        short: 'IA conectada a operaciones reales, APIs y herramientas internas.',
        deliverables: ['Flujos con aprobación humana', 'Integración REST / ERP / CRM', 'Auditoría y trazabilidad completa'],
        preview: FLAGSHIPS[2].image.src,
        href: '/services/integraciones-ia',
      },
      {
        index: '04',
        title: 'Marca y producto web',
        short: 'Dirección visual, interfaz editorial e ingeniería frontend.',
        deliverables: ['Sistema visual y tipografía', 'Interfaces interactivas en Next.js', 'Rendimiento y accesibilidad AA'],
        preview: '/images/photography/architecture/Arquitecture1.webp',
        href: '/services/sistemas-de-marca',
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
        title: 'AI Systems & Applications',
        short: 'Bounded agents, deterministic evaluation, and working prototypes.',
        deliverables: ['Agent architecture & boundaries', 'Replay & regression test suites', 'Controlled production prototypes'],
        preview: FLAGSHIPS[0].image.src,
        href: '/en/services/product-prototypes',
      },
      {
        index: '02',
        title: 'Data & Decision Intelligence',
        short: 'Traceable pipelines, data quarantine, and governed metrics.',
        deliverables: ['Semantic metric definitions', 'Automated quality quarantine', 'Evidence-bound AI analysis'],
        preview: FLAGSHIPS[1].image.src,
        href: '/en/services/creative-automation',
      },
      {
        index: '03',
        title: 'Automation & Integration',
        short: 'AI wired into real operations, REST APIs, and internal tools.',
        deliverables: ['Human-in-the-loop approval gates', 'REST / CRM / ERP integrations', 'Idempotent writes & audit trails'],
        preview: FLAGSHIPS[2].image.src,
        href: '/en/services/ai-integrations',
      },
      {
        index: '04',
        title: 'Brand & Web Engineering',
        short: 'Visual direction, editorial interfaces, and frontend craft.',
        deliverables: ['Visual & typographic systems', 'Interactive Next.js interfaces', 'WCAG AA & fast static builds'],
        preview: '/images/photography/architecture/Arquitecture1.webp',
        href: '/en/services/brand-systems',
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
      {/* 1. Full-Viewport (100svh) Studio-Lit WebGL Sculpture Hero */}
      <section className={styles.heroFull} aria-label="Raúl Mermans">
        <HeroWebGLStage />

        <div className={styles.heroCenter}>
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
        </div>

        <div className={styles.heroDissolve} aria-hidden="true" />
      </section>

      {/* 2. Selected Work — High-Contrast Light Stage */}
      <section id="work" className={styles.workBand} aria-labelledby="work-heading">
        <div className={styles.container}>
          <header className={styles.centeredHead}>
            <h2 id="work-heading">{c.workHeading}</h2>
          </header>

          <div className={styles.projectGrid}>
            {FLAGSHIPS.map((item, idx) => {
              const sys = getSystem(item.system)
              const dest = getSystemHref(sys)
              return (
                <article
                  key={item.system}
                  id={`system-${sys.id}`}
                  className={idx === 0 ? `${styles.projectCard} ${styles.projectHero}` : styles.projectCard}
                >
                  <Link href={localizePath(dest.href, locale)} className={styles.projectMediaLink}>
                    <ScrollRevealPlate
                      className={idx === 0 ? `${styles.projectMedia} ${styles.projectMediaHero}` : styles.projectMedia}
                      scaleFrom={1.04}
                      yRange={[12, -12]}
                    >
                      <Image
                        src={item.image.src}
                        alt={item.image.alt[locale]}
                        width={item.image.width}
                        height={item.image.height}
                        sizes={idx === 0 ? '(max-width: 900px) 100vw, 88vw' : '(max-width: 900px) 100vw, 44vw'}
                        priority={idx === 0}
                      />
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

      {/* 3. Interactive Dark Studio Services Showcase */}
      <section id="services" className={styles.servicesBand} aria-labelledby="services-heading">
        <div className={styles.servicesFadeTop} aria-hidden="true" />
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
                  >
                    <Image
                      src={service.preview}
                      alt={service.title}
                      fill
                      sizes="(max-width: 960px) 100vw, 48vw"
                      style={{ objectFit: idx === 3 ? 'cover' : 'contain' }}
                    />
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
        <div className={styles.servicesFadeBottom} aria-hidden="true" />
      </section>

      {/* 4. Monumental High-Contrast Contact CTA */}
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
