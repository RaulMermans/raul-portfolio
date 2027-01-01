'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { MOTION_DURATION, MOTION_EASE } from '@/components/motion/motion-tokens'
import { getCaseStudies } from '@/data/case-studies'
import { CASE_STUDY_CATEGORIES, PROJECT_EXPERIENCE, type CaseStudyCategory } from '@/data/portfolio-experience'
import { getLocaleFromPath } from '@/lib/i18n'
import { siteConfig } from '@/lib/metadata'
import styles from './CaseStudiesCarousel.module.css'

function getSchemas(locale: 'en' | 'es') {
  const isSpanish = locale === 'es'
  const pageUrl = `${siteConfig.url}${isSpanish ? '/case-studies/' : '/en/case-studies/'}`
  const items = getCaseStudies(locale)
    .filter((study) => PROJECT_EXPERIENCE.some((p) => p.slug === study.slug))
    .map((study, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${siteConfig.url}${study.href}`,
      name: study.title,
    }))

  return {
    collection: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#collection`,
      url: pageUrl,
      name: isSpanish ? 'Casos de estudio | Raúl Mermans' : 'Case Studies | Raúl Mermans',
      inLanguage: isSpanish ? 'es-ES' : 'en-US',
      mainEntity: { '@type': 'ItemList', itemListElement: items },
    },
    breadcrumb: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isSpanish ? 'Inicio' : 'Home', item: `${siteConfig.url}${isSpanish ? '/' : '/en/'}` },
        { '@type': 'ListItem', position: 2, name: isSpanish ? 'Casos de estudio' : 'Case Studies', item: pageUrl },
      ],
    },
  }
}

export default function CaseStudiesPage() {
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname)
  const prefersReduced = useReducedMotion()
  const railRef = useRef<HTMLDivElement>(null)

  const categoryBySlug = useMemo(
    () => new Map(PROJECT_EXPERIENCE.map((project) => [project.slug, project.caseStudyCategory])),
    [],
  )
  const caseStudies = useMemo(
    () => getCaseStudies(locale).filter((study) => categoryBySlug.has(study.slug)),
    [locale, categoryBySlug],
  )

  const [activeCategory, setActiveCategory] = useState<CaseStudyCategory | 'all'>('all')
  const [focusedSlug, setFocusedSlug] = useState<string>(caseStudies[0]?.slug ?? '')

  const schemas = getSchemas(locale)
  const isSpanish = locale === 'es'
  const heading = isSpanish ? 'Proyectos' : 'Projects'

  const visibleStudies = activeCategory === 'all'
    ? caseStudies
    : caseStudies.filter((study) => categoryBySlug.get(study.slug) === activeCategory)

  const spotlight =
    visibleStudies.find((study) => study.slug === focusedSlug) ??
    visibleStudies[0] ??
    caseStudies[0]

  const scrollRail = (dir: -1 | 1) => {
    const rail = railRef.current
    if (!rail) return
    rail.scrollBy({ left: dir * Math.max(rail.clientWidth * 0.72, 340), behavior: prefersReduced ? 'auto' : 'smooth' })
  }

  return (
    <>
      <Header locale={locale} />
      <main
        id="main-content"
        role="main"
        data-theme="architecture"
        className={styles.page}
      >
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.collection) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.breadcrumb) }} />

        {/* 1. Cinematic Featured Spotlight */}
        {spotlight && (
          <section className={styles.spotlight} aria-labelledby="case-studies-heading">
            <div className={styles.container}>
              <div className={styles.spotlightTop}>
                <div className="ui-page-intro" style={{ padding: 0, minHeight: 'auto', background: 'transparent' }}>
                  <h1 id="case-studies-heading">{heading}</h1>
                </div>

                <div className={styles.filterBar} role="group" aria-label={isSpanish ? 'Filtrar por área' : 'Filter by area'}>
                  <button
                    type="button"
                    className={activeCategory === 'all' ? `${styles.filterBtn} ${styles.filterBtnActive}` : styles.filterBtn}
                    onClick={() => setActiveCategory('all')}
                    aria-pressed={activeCategory === 'all'}
                  >
                    {isSpanish ? 'Todos' : 'All'} ({caseStudies.length})
                  </button>
                  {CASE_STUDY_CATEGORIES.map((category) => {
                    const count = caseStudies.filter((s) => categoryBySlug.get(s.slug) === category.id).length
                    if (count === 0) return null
                    const isActive = activeCategory === category.id
                    return (
                      <button
                        key={category.id}
                        type="button"
                        className={isActive ? `${styles.filterBtn} ${styles.filterBtnActive}` : styles.filterBtn}
                        onClick={() => setActiveCategory(category.id)}
                        aria-pressed={isActive}
                      >
                        {category.label[locale]} ({count})
                      </button>
                    )
                  })}
                </div>
              </div>

              <motion.div
                key={spotlight.slug}
                className={styles.spotlightStage}
                initial={prefersReduced ? false : { opacity: 0.72, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.state, ease: MOTION_EASE.craft }}
              >
                <div className={styles.spotlightCopy}>
                  <span className={styles.spotlightCategory}>
                    {CASE_STUDY_CATEGORIES.find((cat) => cat.id === categoryBySlug.get(spotlight.slug))?.label[locale]}
                  </span>
                  <h2 className={styles.spotlightTitle}>{spotlight.title}</h2>
                  <p className={styles.spotlightDesc}>{spotlight.description}</p>
                  <Link href={spotlight.href} className={styles.spotlightCta}>
                    {isSpanish ? 'Abrir caso de estudio →' : 'Open case study →'}
                  </Link>
                </div>

                <Link href={spotlight.href} className={styles.spotlightMedia} aria-label={spotlight.title}>
                  <Image
                    src={spotlight.image}
                    alt={spotlight.title}
                    width={spotlight.imageWidth}
                    height={spotlight.imageHeight}
                    sizes="(max-width: 960px) 100vw, 56vw"
                    priority
                  />
                </Link>
              </motion.div>
            </div>
          </section>
        )}

        {/* 2. Netflix-Style Horizontal Carousel Selector */}
        <section className={`${styles.railSection} case-study-gallery-group`} aria-labelledby="case-study-grid-title">
          <div className={styles.container}>
            <div className={styles.railHeader}>
              <h2 id="case-study-grid-title">
                {activeCategory === 'all'
                  ? (isSpanish ? 'Sistemas seleccionados y archivo' : 'Selected systems and archive')
                  : CASE_STUDY_CATEGORIES.find((c) => c.id === activeCategory)?.label[locale]}
              </h2>

              <div className={styles.railControls}>
                <button
                  type="button"
                  className={styles.railArrow}
                  onClick={() => scrollRail(-1)}
                  aria-label={isSpanish ? 'Anterior' : 'Previous'}
                >
                  ←
                </button>
                <button
                  type="button"
                  className={styles.railArrow}
                  onClick={() => scrollRail(1)}
                  aria-label={isSpanish ? 'Siguiente' : 'Next'}
                >
                  →
                </button>
              </div>
            </div>
          </div>

          <div ref={railRef} className={styles.rail} data-mobile-audit="case-study-grid">
            {visibleStudies.map((study, index) => {
              const isSelected = spotlight?.slug === study.slug
              return (
                <Link
                  key={study.href}
                  href={study.href}
                  className={isSelected ? `${styles.card} ${styles.cardActive}` : styles.card}
                  aria-label={isSpanish ? `Ver caso de estudio: ${study.title}` : `View case study: ${study.title}`}
                  data-mobile-audit="case-study-card"
                  data-project-category={categoryBySlug.get(study.slug)}
                  onMouseEnter={() => setFocusedSlug(study.slug)}
                  onFocus={() => setFocusedSlug(study.slug)}
                >
                  <span className={styles.cardFrame}>
                    <Image
                      src={study.image}
                      alt=""
                      width={study.imageWidth}
                      height={study.imageHeight}
                      sizes="(max-width: 720px) 82vw, 380px"
                      priority={index < 3}
                    />
                  </span>
                  <span className={styles.cardMeta}>
                    <span className={styles.cardIndex}>{String(index + 1).padStart(2, '0')}</span>
                    <strong className={styles.cardTitle}>{study.title}</strong>
                    <span className={styles.cardDesc}>{study.description}</span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  )
}
