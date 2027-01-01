'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { cv } from '@/data/cv'
import { FLAGSHIPS, STAGES, SUPPORTING_SYSTEMS, getSystem, getSystemHref } from '@/data/living-architecture'
import { CursorPreview } from '@/components/motion/CursorPreview'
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
    ctaWork: 'Proyectos seleccionados',
    ctaExperience: 'Experiencia',
    ctaContact: 'Contacto',
    workHeading: 'Proyectos seleccionados',
    workIntro: 'Trabajo independiente de ingeniería documentado en su estado real, con arquitectura inspeccionable y límites declarados.',
    caseLink: 'Ver caso',
    archiveHeading: 'Archivo técnico y sistemas adicionales',
    allCases: 'Todos los casos',
    technicalLink: 'Portfolio técnico',
    experienceHeading: 'Experiencia profesional',
    experienceIntro: 'Roles en empresa y contribuciones open source aceptadas, diferenciados de los sistemas independientes anteriores.',
    fullCv: 'Ver CV completo',
    photoHeading: 'Fotografía',
    photoIntro: 'Arquitectura, costa y paisaje en Fujifilm. Una práctica paralela de composición y observación.',
    allPhotos: 'Ver archivo fotográfico',
    photoTitles: ['Madrid · Arquitectura', 'Ait Benhaddou · Paisaje', 'Mediterráneo · Costa', 'Cúpula · Arquitectura'],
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
    ctaWork: 'Selected work',
    ctaExperience: 'Experience',
    ctaContact: 'Contact',
    workHeading: 'Selected work',
    workIntro: 'Independent engineering systems documented at their real stage, with inspectable architecture and explicit limits.',
    caseLink: 'Read case study',
    archiveHeading: 'Technical archive & additional systems',
    allCases: 'All case studies',
    technicalLink: 'Technical portfolio',
    experienceHeading: 'Professional experience',
    experienceIntro: 'Company roles and merged open-source contributions, distinct from the independent engineering systems above.',
    fullCv: 'View full CV',
    photoHeading: 'Photography',
    photoIntro: 'Architecture, coast, and landscape shot on Fujifilm. A parallel practice in framing and visual restraint.',
    allPhotos: 'Full photography archive',
    photoTitles: ['Madrid · Architecture', 'Ait Benhaddou · Landscape', 'Mediterranean · Coast', 'Cupola · Architecture'],
    contactHeading: 'Contact',
    contactLead: 'Málaga, Spain · EU citizen (ES/BE) · Open to relocate & remote.',
    aboutLink: 'About',
  },
} as const

const ARCHIVE_PREVIEWS: Record<string, string> = {
  'halo-control': '/images/case-studies/halo-control/cover-editorial.webp',
  iris: '/images/case-studies/iris/cover-editorial.webp',
  opstwin: '/images/case-studies/opstwin/thumb.webp',
  demandos: '/images/case-studies/demandos/02-home-dashboard.png',
  searchsignal: '/images/case-studies/searchsignal/cover-editorial.webp',
}

const PHOTO_GALLERY = [
  { src: '/images/photography/architecture/Arquitecture1.webp', alt: 'Madrid neoclassical cupola with a jet contrail across a clear blue sky', wide: false },
  { src: '/images/photography/landscape/Landscape12.webp', alt: 'Warm earthen kasbah architecture in Ait Benhaddou under clear sky', wide: true },
  { src: '/images/photography/landscape/Landscape5.webp', alt: 'Mediterranean sea with two sailboats under a wide blue sky', wide: true },
  { src: '/images/photography/architecture/Arquitecture4.webp', alt: 'Classical stone dome and gold ribs under overcast sky', wide: false },
] as const

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1]

export default function HomeEditorial({ locale }: { locale: Locale }) {
  const c = COPY[locale]
  const experienceItems = cv[locale].experience
  const prefersReduced = useReducedMotion()
  const [hoverPreview, setHoverPreview] = useState<{ src: string; alt: string } | null>(null)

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
      <CursorPreview src={hoverPreview?.src ?? null} alt={hoverPreview?.alt ?? ''} />

      {/* 1. Full-Viewport (100svh) Choreographed Editorial Hero */}
      <section
        className={styles.heroFull}
        aria-label="Raúl Mermans"
        onMouseMove={handleHeroMove}
        onMouseLeave={handleHeroLeave}
      >
        <div className={styles.heroFrame}>
          {/* Top Swiss Drafting Bar */}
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

          {/* Center Monumental Masked Title */}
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

          {/* Bottom Editorial Statement & Controls */}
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
                <a href="#experience">{c.ctaExperience}</a>
                <a href="#contact">{c.ctaContact}</a>
                <Link href={localizePath('/cv', locale)}>CV</Link>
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

        {/* 2. Selected Work (Max 3 Flagships + Technical Archive) */}
        <section id="work" className={styles.section} aria-labelledby="work-heading">
          <header className={styles.sectionHead}>
            <h2 id="work-heading">{c.workHeading}</h2>
            <p>{c.workIntro}</p>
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

          <div className={styles.archive}>
            <div className={styles.archiveTop}>
              <h3>{c.archiveHeading}</h3>
              <div className={styles.archiveLinks}>
                <Link href={localizePath('/technical', locale)} className={styles.plainLink}>
                  {c.technicalLink} →
                </Link>
                <Link href={localizePath('/case-studies', locale)} className={styles.plainLink}>
                  {c.allCases} →
                </Link>
              </div>
            </div>
            <ul className={styles.archiveList} onMouseLeave={() => setHoverPreview(null)}>
              {SUPPORTING_SYSTEMS.map((id) => {
                const sys = getSystem(id)
                const dest = getSystemHref(sys)
                const previewSrc = ARCHIVE_PREVIEWS[id]
                const onEnter = () => previewSrc ? setHoverPreview({ src: previewSrc, alt: sys.name }) : setHoverPreview(null)
                return (
                  <li key={id} id={`system-${id}`} onMouseEnter={onEnter}>
                    {dest.external ? (
                      <a href={dest.href} target="_blank" rel="noopener noreferrer" className={styles.archiveRow}>
                        <strong>{sys.name}</strong>
                        <span>{sys.summary[locale]}</span>
                        <span className={styles.archiveStage}>{STAGES[sys.stage][locale]} ↗</span>
                      </a>
                    ) : (
                      <Link href={localizePath(dest.href, locale)} className={styles.archiveRow}>
                        <strong>{sys.name}</strong>
                        <span>{sys.summary[locale]}</span>
                        <span className={styles.archiveStage}>{STAGES[sys.stage][locale]} →</span>
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        {/* 3. Professional Experience (Verified from CV) */}
        <section id="experience" className={styles.section} aria-labelledby="experience-heading">
          <header className={styles.sectionHead}>
            <h2 id="experience-heading">{c.experienceHeading}</h2>
            <div className={styles.sectionHeadRight}>
              <p>{c.experienceIntro}</p>
              <Link href={localizePath('/cv', locale)} className={styles.plainLink}>
                {c.fullCv} →
              </Link>
            </div>
          </header>

          <ol className={styles.experienceList}>
            {experienceItems.map((entry) => (
              <li key={entry.title} className={styles.experienceRow}>
                <div className={styles.experienceLead}>
                  <h3>{entry.title}</h3>
                  <span className={styles.experienceContext}>{entry.context}</span>
                </div>
                <p className={styles.experienceBody}>{entry.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 4. Curated Photography */}
        <section id="photography" className={styles.section} aria-labelledby="photo-heading">
          <header className={styles.sectionHead}>
            <h2 id="photo-heading" className={styles.photoHeading}>{c.photoHeading}</h2>
            <div className={styles.sectionHeadRight}>
              <p>{c.photoIntro}</p>
              <Link href={localizePath('/photography', locale)} className={styles.plainLink}>
                {c.allPhotos} →
              </Link>
            </div>
          </header>

          <div className={styles.photoGrid}>
            {PHOTO_GALLERY.map((photo, idx) => (
              <figure key={photo.src} className={photo.wide ? `${styles.photoCard} ${styles.photoWide}` : styles.photoCard}>
                <Link href={localizePath('/photography', locale)} className={styles.photoFrame}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.wide ? 1400 : 900}
                    height={photo.wide ? 933 : 1200}
                    sizes="(max-width: 900px) 100vw, 48vw"
                  />
                </Link>
                <figcaption>{c.photoTitles[idx]}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 5. Functional Contact */}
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
