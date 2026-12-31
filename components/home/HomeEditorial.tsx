'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { FLAGSHIPS, STAGES, SUPPORTING_SYSTEMS, getSystem, getSystemHref } from '@/data/living-architecture'
import { CursorPreview } from '@/components/motion/CursorPreview'
import { InView } from '@/components/motion/InView'
import { KineticTitle } from '@/components/motion/KineticTitle'
import { ScrollProgress } from '@/components/motion/ScrollProgress'
import { type Locale, localizePath } from '@/lib/i18n'
import styles from './HomeEditorial.module.css'

const COPY = {
  es: {
    eyebrow: 'Madrid · Ingeniería de IA aplicada, producto y fotografía',
    tagline: 'Sistemas de IA aplicada, software de producto y dirección visual.',
    scrollLabel: 'Scroll',
    workHeading: 'Proyectos',
    workIntro: 'Sistemas construidos y documentados en su estado real.',
    archiveHeading: 'Archivo técnico',
    allCases: 'Ver todos',
    photoHeading: 'Fotografía',
    photoIntro: 'Arquitectura, costa y paisaje en Fujifilm.',
    allPhotos: 'Ver todas las series',
    photoTitles: ['Madrid · Arquitectura', 'Ait Benhaddou · Paisaje', 'Mediterráneo · Costa', 'Cúpula · Arquitectura'],
  },
  en: {
    eyebrow: 'Madrid · Applied AI engineering, product software, and photography',
    tagline: 'Applied AI systems, product software, and visual direction.',
    scrollLabel: 'Scroll',
    workHeading: 'Work',
    workIntro: 'Systems built and documented at their real stage.',
    archiveHeading: 'Technical archive',
    allCases: 'All projects',
    photoHeading: 'Photography',
    photoIntro: 'Architecture, coast, and landscape shot on Fujifilm.',
    allPhotos: 'Explore all series',
    photoTitles: ['Madrid · Architecture', 'Ait Benhaddou · Landscape', 'Mediterranean · Coast', 'Cupola · Architecture'],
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

export default function HomeEditorial({ locale }: { locale: Locale }) {
  const c = COPY[locale]
  const [hoverPreview, setHoverPreview] = useState<{ src: string; alt: string } | null>(null)

  const handleScrollToWork = () => {
    document.getElementById('work')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className={styles.page}>
      <ScrollProgress />
      <CursorPreview src={hoverPreview?.src ?? null} alt={hoverPreview?.alt ?? ''} />

      {/* 1. Full-Viewport Centered Hero */}
      <section className={styles.hero} aria-label="Raúl Mermans">
        <div className={styles.heroCenter}>
          <p className={styles.heroEyebrow}>{c.eyebrow}</p>
          <KineticTitle text="Raúl Mermans" className={styles.heroName} as="h1" />
          <p className={styles.heroTagline}>{c.tagline}</p>
        </div>

        <button
          type="button"
          className={styles.scrollCue}
          onClick={handleScrollToWork}
          aria-label={c.scrollLabel}
        >
          <span>{c.scrollLabel}</span>
          <span className={styles.scrollLine} aria-hidden="true" />
        </button>
      </section>

      <div className={styles.container}>
        {/* 2. Selected Work */}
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
                <InView
                  key={item.system}
                  delay={idx === 0 ? 0 : idx * 0.06}
                  className={idx === 0 ? `${styles.projectCard} ${styles.projectHero}` : styles.projectCard}
                >
                  <article id={`system-${sys.id}`} className={styles.projectCard}>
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
                </InView>
              )
            })}
          </div>

          <div className={styles.archive}>
            <div className={styles.archiveTop}>
              <h3>{c.archiveHeading}</h3>
              <Link href={localizePath('/case-studies', locale)} className={styles.plainLink}>
                {c.allCases} →
              </Link>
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

        {/* 3. Photography */}
        <section id="photography" className={styles.section} aria-labelledby="photo-heading">
          <header className={styles.sectionHead}>
            <h2 id="photo-heading">{c.photoHeading}</h2>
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
      </div>
    </div>
  )
}
