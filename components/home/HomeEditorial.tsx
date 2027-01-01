'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { FLAGSHIPS, STAGES, getSystem, getSystemHref } from '@/data/living-architecture'
import { KineticTitle } from '@/components/motion/KineticTitle'
import { Magnetic } from '@/components/motion/Magnetic'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath } from '@/lib/i18n'
import styles from './HomeEditorial.module.css'

const HeroWebGLStage = dynamic(() => import('./HeroWebGLStage'), { ssr: false })

const COPY = {
  es: {
    heroSub: 'IA aplicada · Producto · Dirección visual',
    scrollLabel: 'Explorar',
    workHeading: 'Proyectos',
    caseLink: 'Ver caso',
    allCases: 'Ver todos los proyectos',
    servicesHeading: 'Servicios',
    serviceCta: 'Explorar',
    services: [
      {
        index: '01',
        title: 'Sistemas y aplicaciones de IA',
        short: 'Agentes acotados, evaluación y prototipos funcionales.',
        preview: FLAGSHIPS[0].image.src,
        href: '/services/prototipos-producto-ia',
      },
      {
        index: '02',
        title: 'Datos e inteligencia de negocio',
        short: 'Pipelines trazables, calidad de datos y métricas gobernadas.',
        preview: FLAGSHIPS[1].image.src,
        href: '/services/automatizacion-creativa',
      },
      {
        index: '03',
        title: 'Automatización e integración',
        short: 'IA conectada a operaciones reales, APIs y herramientas internas.',
        preview: FLAGSHIPS[2].image.src,
        href: '/services/integraciones-ia',
      },
      {
        index: '04',
        title: 'Marca y producto web',
        short: 'Dirección visual, interfaz editorial e ingeniería frontend.',
        preview: '/images/photography/architecture/Arquitecture1.webp',
        href: '/services/sistemas-de-marca',
      },
    ],
    photoHeading: 'Fotografía',
    allPhotos: 'Explorar archivo',
    photoSeries: [
      {
        slug: 'morocco',
        title: 'Marruecos',
        count: '21',
        src: '/images/photography/landscape/Landscape12.webp',
        alt: 'Arquitectura de tierra en Ait Benhaddou bajo cielo despejado',
      },
      {
        slug: 'the-waterline',
        title: 'La línea del agua',
        count: '14',
        src: '/images/photography/landscape/Landscape5.webp',
        alt: 'Mar Mediterráneo con dos veleros bajo un cielo amplio',
      },
      {
        slug: 'golden',
        title: 'Golden',
        count: '5',
        src: '/images/photography/golden/DSCF9775.webp',
        alt: 'Horizonte marino al atardecer con un barco en la distancia',
      },
    ],
    contactHeading: '¿Construimos algo juntos?',
    contactAction: 'Escribir ahora',
    aboutLink: 'Sobre mí',
  },
  en: {
    heroSub: 'Applied AI · Product · Visual Direction',
    scrollLabel: 'Explore',
    workHeading: 'Selected Work',
    caseLink: 'Case study',
    allCases: 'All projects',
    servicesHeading: 'Services',
    serviceCta: 'Explore',
    services: [
      {
        index: '01',
        title: 'AI Systems & Applications',
        short: 'Bounded agents, evaluation, and working product prototypes.',
        preview: FLAGSHIPS[0].image.src,
        href: '/en/services/product-prototypes',
      },
      {
        index: '02',
        title: 'Data & Decision Intelligence',
        short: 'Traceable pipelines, data quarantine, and governed metrics.',
        preview: FLAGSHIPS[1].image.src,
        href: '/en/services/creative-automation',
      },
      {
        index: '03',
        title: 'Automation & Integration',
        short: 'AI wired into real operations, REST APIs, and internal tools.',
        preview: FLAGSHIPS[2].image.src,
        href: '/en/services/ai-integrations',
      },
      {
        index: '04',
        title: 'Brand & Web Engineering',
        short: 'Visual direction, editorial interfaces, and frontend craft.',
        preview: '/images/photography/architecture/Arquitecture1.webp',
        href: '/en/services/brand-systems',
      },
    ],
    photoHeading: 'Photography',
    allPhotos: 'Explore archive',
    photoSeries: [
      {
        slug: 'morocco',
        title: 'Morocco',
        count: '21',
        src: '/images/photography/landscape/Landscape12.webp',
        alt: 'Warm earthen kasbah architecture in Ait Benhaddou under clear sky',
      },
      {
        slug: 'the-waterline',
        title: 'The Waterline',
        count: '14',
        src: '/images/photography/landscape/Landscape5.webp',
        alt: 'Mediterranean sea with two sailboats under a wide blue sky',
      },
      {
        slug: 'golden',
        title: 'Golden',
        count: '5',
        src: '/images/photography/golden/DSCF9775.webp',
        alt: 'Mediterranean twilight horizon with a single ship silhouette',
      },
    ],
    contactHeading: 'Let’s build something together.',
    contactAction: 'Get in touch',
    aboutLink: 'About',
  },
} as const

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1]

export default function HomeEditorial({ locale }: { locale: Locale }) {
  const c = COPY[locale]
  const prefersReduced = useReducedMotion()
  const [activeService, setActiveService] = useState(0)

  return (
    <div className={styles.page}>
      {/* 1. Full-Viewport (100svh) Studio-Lit WebGL Sculpture + Cinematic Intro */}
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

        <motion.a
          href="#work"
          className={styles.scrollCue}
          aria-label={c.scrollLabel}
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.85 }}
        >
          <span>{c.scrollLabel}</span>
          <span className={styles.scrollTrack} aria-hidden="true">
            <span className={styles.scrollRunner} />
          </span>
        </motion.a>
      </section>

      <div className={styles.container}>
        {/* 2. Selected Work — Centered, Pure Visual Plates */}
        <section id="work" className={styles.section} aria-labelledby="work-heading">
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
        </section>

        {/* 3. Interactive Services Exhibition */}
        <section id="services" className={styles.section} aria-labelledby="services-heading">
          <header className={styles.centeredHead}>
            <h2 id="services-heading">{c.servicesHeading}</h2>
          </header>

          <div className={styles.servicesStage}>
            <div className={styles.servicesMenu}>
              {c.services.map((service, idx) => {
                const isActive = idx === activeService
                return (
                  <Link
                    key={service.href}
                    href={service.href}
                    className={isActive ? `${styles.serviceCard} ${styles.serviceCardActive}` : styles.serviceCard}
                    onMouseEnter={() => setActiveService(idx)}
                    onFocus={() => setActiveService(idx)}
                  >
                    <div className={styles.serviceCardTop}>
                      <span className={styles.serviceIdx}>{service.index}</span>
                      <span className={styles.serviceArrow} aria-hidden="true">↗</span>
                    </div>
                    <h3>{service.title}</h3>
                    <p>{service.short}</p>
                  </Link>
                )
              })}
            </div>

            <div className={styles.serviceVisualStage} aria-hidden="true">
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
                    alt=""
                    fill
                    sizes="(max-width: 960px) 100vw, 44vw"
                    style={{ objectFit: idx === 3 ? 'cover' : 'contain' }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 4. Photography — Centered Full-Bleed Dark Gallery Triptych */}
      <section id="photography" className={styles.photoBand} aria-labelledby="photo-heading">
        <div className={styles.container}>
          <header className={styles.centeredHeadDark}>
            <h2 id="photo-heading" className={styles.photoHeading}>{c.photoHeading}</h2>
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
                  <div className={styles.seriesTitleRow}>
                    <h3>{series.title}</h3>
                    <span>{series.count}</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          <div className={styles.centeredAction}>
            <Link href={localizePath('/photography', locale)} className={styles.pillLinkDark}>
              {c.allPhotos} →
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Monumental Centered Contact CTA */}
      <section id="contact" className={styles.contactStage} aria-labelledby="contact-heading">
        <div className={styles.contactInner}>
          <h2 id="contact-heading" className={styles.contactHeadline}>{c.contactHeading}</h2>

          <Magnetic intensity={0.2}>
            <a href={PUBLIC_CONTACT_MAILTO} className={styles.contactCta}>
              <span>{PUBLIC_CONTACT_EMAIL}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </Magnetic>

          <nav className={styles.contactLinks} aria-label="Social and profile links">
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <Link href={localizePath('/cv', locale)}>CV</Link>
            <Link href={localizePath('/about', locale)}>{c.aboutLink}</Link>
          </nav>
        </div>
      </section>
    </div>
  )
}
