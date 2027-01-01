'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { Magnetic } from '@/components/motion/Magnetic'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { getLocaleFromPath, localizePath } from '@/lib/i18n'
import styles from './AboutPage.module.css'

const COPY = {
  en: {
    statement: 'Business, engineering, and design as one system.',
    chapters: [
      {
        index: '01',
        place: 'Madrid · IE University',
        title: 'Started from the business side.',
        line: 'BBA in Marketing and analytics—learning what people actually do and what moves a company.',
      },
      {
        index: '02',
        place: 'Orlando · UCF',
        title: 'Observed service at scale.',
        line: 'An exchange semester that sharpened how I read retail, product expectations, and experience design.',
      },
      {
        index: '03',
        place: 'Málaga · Perfumerías Primor',
        title: 'Operated across four markets.',
        line: 'Lifecycle CRM and automation for 8M+ users—where reliability stops being theory.',
      },
      {
        index: '04',
        place: 'Málaga · Hammam Al Ándalus',
        title: 'Applied AI in live operations.',
        line: 'Architecting an internal AI operational intelligence platform across five business domains.',
      },
      {
        index: '05',
        place: 'Independent · Fujifilm',
        title: 'Systems and visual craft.',
        line: 'Building Reeprov, Cortex Aion, and HALO alongside architectural and coastal photography.',
      },
    ],
    closing: 'Let’s talk.',
    cvLink: 'CV',
    workLink: 'Projects',
    photoLink: 'Photography',
  },
  es: {
    statement: 'Negocio, ingeniería y diseño como un solo sistema.',
    chapters: [
      {
        index: '01',
        place: 'Madrid · IE University',
        title: 'Empecé por el lado del negocio.',
        line: 'ADE y analítica: entender qué hace la gente de verdad y qué mueve a una empresa.',
      },
      {
        index: '02',
        place: 'Orlando · UCF',
        title: 'Servicio desde otro ángulo.',
        line: 'Un semestre fuera que afinó cómo leo el producto, el detalle y la experiencia de usuario.',
      },
      {
        index: '03',
        place: 'Málaga · Perfumerías Primor',
        title: 'Operar en cuatro mercados.',
        line: 'CRM y automatización para más de 8 millones de usuarios, donde la fiabilidad deja de ser teoría.',
      },
      {
        index: '04',
        place: 'Málaga · Hammam Al Ándalus',
        title: 'IA aplicada en operaciones reales.',
        line: 'Arquitectura de una plataforma interna de inteligencia operativa con IA en cinco dominios de negocio.',
      },
      {
        index: '05',
        place: 'Independiente · Fujifilm',
        title: 'Sistemas y mirada visual.',
        line: 'Construyendo Reeprov, Cortex Aion y HALO en paralelo a la fotografía de arquitectura y costa.',
      },
    ],
    closing: 'Hablemos.',
    cvLink: 'CV',
    workLink: 'Proyectos',
    photoLink: 'Fotografía',
  },
} as const

export default function AboutPage() {
  const locale = getLocaleFromPath(usePathname())
  const c = COPY[locale]
  const prefersReduced = useReducedMotion()

  const heroRef = useRef<HTMLElement>(null)
  const storyRef = useRef<HTMLElement>(null)
  const interludeRef = useRef<HTMLElement>(null)
  const [activeChapter, setActiveChapter] = useState(0)

  // Hero portrait scroll parallax & scale
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const portraitScale = useTransform(heroScroll, [0, 1], [1, 1.12])
  const portraitY = useTransform(heroScroll, [0, 1], ['0%', '14%'])
  const titleY = useTransform(heroScroll, [0, 1], ['0%', '-28%'])

  // Story vertical progress rail
  const { scrollYProgress: storyScroll } = useScroll({
    target: storyRef,
    offset: ['start center', 'end center'],
  })
  const smoothStoryProgress = useSpring(storyScroll, { stiffness: 160, damping: 28, mass: 0.3 })

  // Full-bleed Fujifilm interlude scroll parallax
  const { scrollYProgress: interludeScroll } = useScroll({
    target: interludeRef,
    offset: ['start end', 'end start'],
  })
  const interludeScale = useTransform(interludeScroll, [0, 1], [1.1, 1])

  useEffect(() => {
    const nodes = storyRef.current?.querySelectorAll('[data-chapter-idx]')
    if (!nodes?.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) {
          setActiveChapter(Number(visible[0].target.getAttribute('data-chapter-idx')))
        }
      },
      { rootMargin: '-32% 0px -42% 0px', threshold: [0.1, 0.5] }
    )
    nodes.forEach((n) => observer.observe(n))
    return () => observer.disconnect()
  }, [])

  const currentChapter = c.chapters[activeChapter] ?? c.chapters[0]

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className={styles.page} data-theme="architecture">
        {/* 1. Full-Viewport Dark Immersive Portrait Opening */}
        <section ref={heroRef} className={styles.hero} aria-labelledby="about-hero-title">
          <motion.div
            className={styles.heroBackdrop}
            style={prefersReduced ? undefined : { scale: portraitScale, y: portraitY }}
            aria-hidden="true"
          >
            <Image
              src="/images/about/profile.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              style={{ objectFit: 'cover', objectPosition: 'center 24%' }}
            />
            <div className={styles.heroScrim} />
          </motion.div>

          <motion.div
            className={styles.heroOverlay}
            style={prefersReduced ? undefined : { y: titleY }}
          >
            <h1 id="about-hero-title">Raúl Mermans</h1>
            <p>{c.statement}</p>
          </motion.div>

          <div className={styles.heroDissolve} aria-hidden="true" />
        </section>

        {/* 2. Sticky Scroll-Driven Narrative */}
        <section ref={storyRef} className={styles.story} aria-label={locale === 'es' ? 'Recorrido' : 'Journey'}>
          <div className={styles.storyGrid}>
            <aside className={styles.stickyRail} aria-live="polite">
              <span className={styles.bigIndex}>{currentChapter.index}</span>
              <span className={styles.activePlace}>{currentChapter.place}</span>
              <div className={styles.progressTrack} aria-hidden="true">
                <motion.div
                  className={styles.progressFill}
                  style={prefersReduced ? { scaleY: (activeChapter + 1) / c.chapters.length } : { scaleY: smoothStoryProgress }}
                />
              </div>
            </aside>

            <ol className={styles.beats}>
              {c.chapters.map((chapter, idx) => {
                const isActive = idx === activeChapter
                return (
                  <li
                    key={chapter.index}
                    data-chapter-idx={idx}
                    className={isActive ? `${styles.beat} ${styles.beatActive}` : styles.beat}
                  >
                    <span className={styles.mobilePlace}>{chapter.index} · {chapter.place}</span>
                    <h2>{chapter.title}</h2>
                    <p>{chapter.line}</p>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>

        {/* 3. Full-Bleed Fujifilm Visual Interlude */}
        <section ref={interludeRef} className={styles.interlude} aria-hidden="true">
          <motion.div
            className={styles.interludeFrame}
            style={prefersReduced ? undefined : { scale: interludeScale }}
          >
            <Image
              src="/images/photography/golden/DSCF9775.webp"
              alt=""
              fill
              sizes="100vw"
              style={{ objectFit: 'cover' }}
            />
          </motion.div>
        </section>

        {/* 4. Monumental Closing CTA */}
        <section className={styles.closing} aria-labelledby="about-closing-title">
          <h2 id="about-closing-title">{c.closing}</h2>
          <Magnetic intensity={0.2}>
            <a href={PUBLIC_CONTACT_MAILTO} className={styles.closingCta}>
              <span>{PUBLIC_CONTACT_EMAIL}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </Magnetic>
          <nav className={styles.closingLinks} aria-label="Links">
            <Link href={localizePath('/cv', locale)}>{c.cvLink}</Link>
            <Link href={localizePath('/case-studies', locale)}>{c.workLink}</Link>
            <Link href={localizePath('/photography', locale)}>{c.photoLink}</Link>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          </nav>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  )
}
