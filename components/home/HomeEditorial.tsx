'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { FLAGSHIPS, STAGES, getSystem, getSystemHref } from '@/data/living-architecture'
import { KineticTitle } from '@/components/motion/KineticTitle'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath } from '@/lib/i18n'
import styles from './HomeEditorial.module.css'

const COPY = {
  es: {
    role: 'Ingeniería de IA aplicada y producto',
    headline: 'Construyo sistemas de IA alrededor de problemas reales de negocio.',
    subline:
      'IA agéntica, fiabilidad, inteligencia de negocio y software de producto. Base empresarial con criterio de diseño.',
    location: 'Málaga, España · Remoto y traslado (UE)',
    ctaWork: 'Proyectos',
    ctaServices: 'Servicios',
    ctaPhoto: 'Fotografía',
    ctaContact: 'Contacto',
    workHeading: 'Proyectos seleccionados',
    workIntro: 'Sistemas construidos y documentados en su estado real, con arquitectura inspeccionable y límites declarados.',
    caseLink: 'Ver caso',
    allCases: 'Todos los casos',
    technicalLink: 'Portfolio técnico',
    servicesHeading: 'Servicios',
    servicesIntro: 'Colaboraciones técnicas y de producto pensadas para pasar de un problema difuso a un sistema que funciona.',
    serviceExplore: 'Ver detalle',
    services: [
      {
        index: '01',
        title: 'Sistemas y aplicaciones de IA',
        description: 'Agentes acotados, evaluación determinista, flujos con aprobación humana y prototipos funcionales.',
        href: '/services/prototipos-producto-ia',
      },
      {
        index: '02',
        title: 'Datos e inteligencia de negocio',
        description: 'Pipelines trazables, control de calidad, métricas gobernadas y analítica orientada a decisión.',
        href: '/services/automatizacion-creativa',
      },
      {
        index: '03',
        title: 'Automatización e integración de software',
        description: 'Integración de IA en operaciones reales, APIs y herramientas internas con supervisión y control.',
        href: '/services/integraciones-ia',
      },
      {
        index: '04',
        title: 'Sistemas de marca y desarrollo web',
        description: 'Dirección visual, diseño de interfaz y desarrollo web editorial con criterio y precisión técnica.',
        href: '/services/sistemas-de-marca',
      },
    ],
    photoHeading: 'Fotografía',
    photoIntro: 'Tres series disparadas en Fujifilm. Luz, proporción y silencio como práctica paralela.',
    allPhotos: 'Ver archivo fotográfico',
    photoSeries: [
      {
        slug: 'morocco',
        title: 'Marruecos',
        count: '21 fotografías',
        deck: 'Espacios abiertos, calles habitadas y la última luz sobre los muros.',
        src: '/images/photography/landscape/Landscape12.webp',
        alt: 'Arquitectura de tierra en Ait Benhaddou bajo cielo despejado',
      },
      {
        slug: 'the-waterline',
        title: 'La línea del agua',
        count: '14 fotografías',
        deck: 'El mar y su horizonte, desde la orilla, el acantilado y el agua abierta.',
        src: '/images/photography/landscape/Landscape5.webp',
        alt: 'Mar Mediterráneo con dos veleros bajo un cielo amplio',
      },
      {
        slug: 'golden',
        title: 'Golden',
        count: '5 fotografías',
        deck: 'Sol bajo, siluetas y luz desplazándose sobre el mar.',
        src: '/images/photography/golden/DSCF9775.webp',
        alt: 'Horizonte marino al atardecer con un barco en la distancia',
      },
    ],
    contactHeading: 'Contacto',
    contactLead: 'Málaga, España · Ciudadanía UE (ES/BE) · Disponible para traslado y remoto.',
    aboutLink: 'Sobre mí',
  },
  en: {
    role: 'Applied AI & Product Engineering',
    headline: 'I build AI systems around real business problems.',
    subline:
      'Agentic AI, reliability, decision intelligence, and software products. A background in business, with an eye for design.',
    location: 'Málaga, Spain · Remote & relocate (EU)',
    ctaWork: 'Work',
    ctaServices: 'Services',
    ctaPhoto: 'Photography',
    ctaContact: 'Contact',
    workHeading: 'Selected work',
    workIntro: 'Systems built and documented at their real stage, with inspectable architecture and explicit limits.',
    caseLink: 'Read case study',
    allCases: 'All case studies',
    technicalLink: 'Technical portfolio',
    servicesHeading: 'Services',
    servicesIntro: 'Technical and product engagements built to take an ambiguous problem to a working, inspectable system.',
    serviceExplore: 'Explore service',
    services: [
      {
        index: '01',
        title: 'AI Systems & Applications',
        description: 'Bounded agents, deterministic evaluation, human-in-the-loop workflows, and working product prototypes.',
        href: '/en/services/product-prototypes',
      },
      {
        index: '02',
        title: 'Data & Decision Intelligence',
        description: 'Traceable pipelines, data quality quarantine, governed business metrics, and decision support.',
        href: '/en/services/creative-automation',
      },
      {
        index: '03',
        title: 'Automation & Software Integration',
        description: 'Integrating AI into real operations, REST APIs, and internal tools with clear guardrails.',
        href: '/en/services/ai-integrations',
      },
      {
        index: '04',
        title: 'Brand Systems & Web Engineering',
        description: 'Visual direction, interface architecture, and editorial web development built to last.',
        href: '/en/services/brand-systems',
      },
    ],
    photoHeading: 'Photography',
    photoIntro: 'Three series shot on Fujifilm. Light, proportion, and restraint as a parallel practice.',
    allPhotos: 'Full photography archive',
    photoSeries: [
      {
        slug: 'morocco',
        title: 'Morocco',
        count: '21 photographs',
        deck: 'Open ground, lived-in streets, and the last light on earthen walls.',
        src: '/images/photography/landscape/Landscape12.webp',
        alt: 'Warm earthen kasbah architecture in Ait Benhaddou under clear sky',
      },
      {
        slug: 'the-waterline',
        title: 'The Waterline',
        count: '14 photographs',
        deck: 'The sea and its horizon, seen from shore, cliff, and open water.',
        src: '/images/photography/landscape/Landscape5.webp',
        alt: 'Mediterranean sea with two sailboats under a wide blue sky',
      },
      {
        slug: 'golden',
        title: 'Golden',
        count: '5 photographs',
        deck: 'Low sun, silhouettes, and light moving across the sea.',
        src: '/images/photography/golden/DSCF9775.webp',
        alt: 'Mediterranean twilight horizon with a single ship silhouette',
      },
    ],
    contactHeading: 'Contact',
    contactLead: 'Málaga, Spain · EU citizen (ES/BE) · Open to relocate & remote.',
    aboutLink: 'About',
  },
} as const

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1]

export default function HomeEditorial({ locale }: { locale: Locale }) {
  const c = COPY[locale]
  const prefersReduced = useReducedMotion()

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.6 })
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.6 })

  const handleHeroMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (prefersReduced) return
      const rect = e.currentTarget.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width - 0.5
      const ny = (e.clientY - rect.top) / rect.height - 0.5
      pointerX.set(nx * 14)
      pointerY.set(ny * 10)
    },
    [prefersReduced, pointerX, pointerY]
  )

  const handleHeroLeave = useCallback(() => {
    pointerX.set(0)
    pointerY.set(0)
  }, [pointerX, pointerY])

  return (
    <div className={styles.page}>
      {/* 1. Full-Viewport (100svh) Choreographed Editorial Hero */}
      <section
        className={styles.heroFull}
        aria-label="Raúl Mermans"
        onMouseMove={handleHeroMove}
        onMouseLeave={handleHeroLeave}
      >
        <div className={styles.heroFrame}>
          <div className={styles.heroTopBar}>
            <motion.span
              className={styles.heroRole}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.05, ease: EASE_OUT_EXPO }}
            >
              {c.role}
            </motion.span>
            <motion.span
              className={styles.heroLocation}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT_EXPO }}
            >
              {c.location}
            </motion.span>
          </div>

          <motion.div
            className={styles.heroRule}
            initial={prefersReduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.85, delay: 0.08, ease: EASE_OUT_EXPO }}
            aria-hidden="true"
          />

          <motion.div
            className={styles.heroCenterStage}
            style={prefersReduced ? undefined : { x: smoothX, y: smoothY }}
          >
            <div className={styles.titleMask}>
              <motion.div
                initial={prefersReduced ? false : { y: '108%', opacity: 0.01 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.16, ease: EASE_OUT_EXPO }}
              >
                <KineticTitle text="Raúl Mermans" className={styles.heroName} as="h1" />
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            className={styles.heroRule}
            initial={prefersReduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.85, delay: 0.34, ease: EASE_OUT_EXPO }}
            aria-hidden="true"
          />

          <div className={styles.heroBottomBar}>
            <motion.div
              className={styles.heroStatement}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.42, ease: EASE_OUT_EXPO }}
            >
              <p className={styles.heroHeadline}>{c.headline}</p>
              <p className={styles.heroSubline}>{c.subline}</p>
            </motion.div>

            <motion.div
              className={styles.heroBottomRight}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.52, ease: EASE_OUT_EXPO }}
            >
              <nav className={styles.heroLinks} aria-label={locale === 'es' ? 'Accesos directos' : 'Quick links'}>
                <a href="#work">{c.ctaWork} ↓</a>
                <a href="#services">{c.ctaServices}</a>
                <a href="#photography">{c.ctaPhoto}</a>
                <a href="#contact">{c.ctaContact}</a>
              </nav>

              <a href="#work" className={styles.scrollIndicator} aria-label={c.ctaWork}>
                <span className={styles.scrollTrack} aria-hidden="true">
                  <span className={styles.scrollRunner} />
                </span>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      <div className={styles.container}>
        {/* 2. Selected Work (3 Flagships Only) */}
        <section id="work" className={styles.section} aria-labelledby="work-heading">
          <header className={styles.sectionHead}>
            <h2 id="work-heading">{c.workHeading}</h2>
            <div className={styles.sectionHeadRight}>
              <p>{c.workIntro}</p>
              <div className={styles.headLinks}>
                <Link href={localizePath('/case-studies', locale)} className={styles.plainLink}>
                  {c.allCases} →
                </Link>
                <Link href={localizePath('/technical', locale)} className={styles.plainLink}>
                  {c.technicalLink} →
                </Link>
              </div>
            </div>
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
                    <div className={idx === 0 ? `${styles.projectMedia} ${styles.projectMediaHero}` : styles.projectMedia}>
                      <Image
                        src={item.image.src}
                        alt={item.image.alt[locale]}
                        width={item.image.width}
                        height={item.image.height}
                        sizes={idx === 0 ? '(max-width: 900px) 100vw, 88vw' : '(max-width: 900px) 100vw, 44vw'}
                        priority={idx === 0}
                      />
                    </div>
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
                    <Link href={localizePath(dest.href, locale)} className={styles.cardLink}>
                      {c.caseLink} →
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* 3. Services */}
        <section id="services" className={styles.section} aria-labelledby="services-heading">
          <header className={styles.sectionHead}>
            <h2 id="services-heading">{c.servicesHeading}</h2>
            <p>{c.servicesIntro}</p>
          </header>

          <ol className={styles.servicesList}>
            {c.services.map((service) => (
              <li key={service.href}>
                <Link href={service.href} className={styles.serviceRow}>
                  <span className={styles.serviceIdx}>{service.index}</span>
                  <strong className={styles.serviceTitle}>{service.title}</strong>
                  <span className={styles.serviceDesc}>{service.description}</span>
                  <span className={styles.serviceAction}>{c.serviceExplore} →</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* 4. Photography — Full-Bleed Dark Gallery Triptych */}
      <section id="photography" className={styles.photoBand} aria-labelledby="photo-heading">
        <div className={styles.container}>
          <header className={styles.photoBandHead}>
            <h2 id="photo-heading" className={styles.photoHeading}>{c.photoHeading}</h2>
            <div className={styles.sectionHeadRight}>
              <p className={styles.photoBandIntro}>{c.photoIntro}</p>
              <Link href={localizePath('/photography', locale)} className={styles.photoAllLink}>
                {c.allPhotos} →
              </Link>
            </div>
          </header>

          <div className={styles.photoTriptych}>
            {c.photoSeries.map((series) => (
              <article key={series.slug} className={styles.seriesCard}>
                <Link href={localizePath(`/photography/${series.slug}`, locale)} className={styles.seriesLink}>
                  <div className={styles.seriesFrame}>
                    <Image
                      src={series.src}
                      alt={series.alt}
                      width={1200}
                      height={1500}
                      sizes="(max-width: 900px) 100vw, 32vw"
                    />
                  </div>
                  <div className={styles.seriesMeta}>
                    <div className={styles.seriesTitleRow}>
                      <h3>{series.title}</h3>
                      <span>{series.count}</span>
                    </div>
                    <p>{series.deck}</p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Functional Contact */}
      <div className={styles.container}>
        <section id="contact" className={styles.contactSection} aria-labelledby="contact-heading">
          <div className={styles.contactCopy}>
            <h2 id="contact-heading">{c.contactHeading}</h2>
            <p>{c.contactLead}</p>
          </div>
          <div className={styles.contactActions}>
            <a href={PUBLIC_CONTACT_MAILTO} className={styles.contactEmail}>
              {PUBLIC_CONTACT_EMAIL}
            </a>
            <div className={styles.contactLinks}>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              <Link href={localizePath('/cv', locale)}>CV</Link>
              <Link href={localizePath('/about', locale)}>{c.aboutLink}</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
