'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useReducedMotion } from 'framer-motion'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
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
  const [activeIndex, setActiveIndex] = useState(0)

  const schemas = getSchemas(locale)
  const isSpanish = locale === 'es'
  const heading = isSpanish ? 'Proyectos' : 'Projects'

  const visibleStudies = activeCategory === 'all'
    ? caseStudies
    : caseStudies.filter((study) => categoryBySlug.get(study.slug) === activeCategory)

  const scrollToIndex = useCallback(
    (index: number) => {
      const rail = railRef.current
      if (!rail) return
      const clamped = Math.max(0, Math.min(visibleStudies.length - 1, index))
      const target = rail.children[clamped] as HTMLElement | undefined
      if (target) {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' })
        setActiveIndex(clamped)
      }
    },
    [prefersReduced, visibleStudies.length],
  )

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const onScroll = () => {
      const center = rail.scrollLeft + rail.clientWidth / 2
      let closest = 0
      let bestDist = Infinity
      Array.from(rail.children).forEach((child, idx) => {
        const el = child as HTMLElement
        const mid = el.offsetLeft + el.offsetWidth / 2
        const dist = Math.abs(mid - center)
        if (dist < bestDist) {
          bestDist = dist
          closest = idx
        }
      })
      setActiveIndex(closest)
    }
    rail.addEventListener('scroll', onScroll, { passive: true })
    return () => rail.removeEventListener('scroll', onScroll)
  }, [visibleStudies.length])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') scrollToIndex(activeIndex + 1)
      if (e.key === 'ArrowLeft') scrollToIndex(activeIndex - 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, scrollToIndex])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowRight') scrollToIndex(activeIndex + 1)
      if (e.key === 'ArrowLeft') scrollToIndex(activeIndex - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeIndex, scrollToIndex])

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" role="main" data-theme="architecture" className={styles.page}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.collection) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.breadcrumb) }} />

        {/* Centered Title Only + Quiet Filter Bar */}
        <header className={styles.head}>
          <div className="ui-page-intro" style={{ padding: 0, minHeight: 'auto', background: 'transparent' }}>
            <h1 id="case-studies-heading">{heading}</h1>
          </div>

          <nav className={styles.filters} aria-label={isSpanish ? 'Filtrar proyectos' : 'Filter projects'}>
            <button
              type="button"
              className={activeCategory === 'all' ? `${styles.filterLink} ${styles.filterLinkActive}` : styles.filterLink}
              onClick={() => { setActiveCategory('all'); setActiveIndex(0) }}
              aria-pressed={activeCategory === 'all'}
            >
              {isSpanish ? 'Todos' : 'All'}
            </button>
            {CASE_STUDY_CATEGORIES.map((category) => {
              const hasAny = caseStudies.some((s) => categoryBySlug.get(s.slug) === category.id)
              if (!hasAny) return null
              const isActive = activeCategory === category.id
              return (
                <button
                  key={category.id}
                  type="button"
                  className={isActive ? `${styles.filterLink} ${styles.filterLinkActive}` : styles.filterLink}
                  onClick={() => { setActiveCategory(category.id); setActiveIndex(0) }}
                  aria-pressed={isActive}
                >
                  {category.label[locale]}
                </button>
              )
            })}
          </nav>
        </header>

        {/* Full-Width Noise-Free Cinema Slider */}
        <section className={`${styles.sliderStage} case-study-gallery-group`} aria-labelledby="case-study-grid-title">
          <h2 id="case-study-grid-title" className={styles.srOnly}>
            {isSpanish ? 'Sistemas seleccionados y archivo' : 'Selected systems and archive'}
          </h2>

          <button
            type="button"
            className={`${styles.edgeArrow} ${styles.edgeArrowLeft}`}
            onClick={() => scrollToIndex(activeIndex - 1)}
            disabled={activeIndex <= 0}
            aria-label={isSpanish ? 'Proyecto anterior' : 'Previous project'}
          >
            ←
          </button>

          <div ref={railRef} className={styles.rail} data-mobile-audit="case-study-grid">
            {visibleStudies.map((study, index) => {
              const isCenter = index === activeIndex
              return (
                <Link
                  key={study.href}
                  href={study.href}
                  className={isCenter ? `${styles.slide} ${styles.slideActive}` : styles.slide}
                  aria-label={isSpanish ? `Ver caso de estudio: ${study.title}` : `View case study: ${study.title}`}
                  data-mobile-audit="case-study-card"
                  data-project-category={categoryBySlug.get(study.slug)}
                >
                  <span className={styles.slideFrame}>
                    <Image
                      src={study.image}
                      alt=""
                      width={study.imageWidth}
                      height={study.imageHeight}
                      sizes="(max-width: 760px) 88vw, 72vw"
                      priority={index < 2}
                    />
                  </span>
                  <span className={styles.slideMeta}>
                    <strong className={styles.slideTitle}>{study.title}</strong>
                    <span className={styles.slideDesc}>{study.description}</span>
                  </span>
                </Link>
              )
            })}
          </div>

          <button
            type="button"
            className={`${styles.edgeArrow} ${styles.edgeArrowRight}`}
            onClick={() => scrollToIndex(activeIndex + 1)}
            disabled={activeIndex >= visibleStudies.length - 1}
            aria-label={isSpanish ? 'Siguiente proyecto' : 'Next project'}
          >
            →
          </button>

          {/* Subtle Dot Scrubber */}
          <div className={styles.dots} role="tablist" aria-label={isSpanish ? 'Selector de proyecto' : 'Project selector'}>
            {visibleStudies.map((study, idx) => (
              <button
                key={study.slug}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={study.title}
                className={idx === activeIndex ? `${styles.dot} ${styles.dotActive}` : styles.dot}
                onClick={() => scrollToIndex(idx)}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  )
}
