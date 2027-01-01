'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Magnetic } from '@/components/motion/Magnetic'
import { getSiteCopy } from '@/data/site-copy'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath } from '@/lib/i18n'
import styles from './Footer.module.css'

interface FooterProps {
  locale?: Locale
}

const WORDMARK = 'Raúl Mermans'.split('')

export default function Footer({ locale = 'en' }: FooterProps) {
  const currentYear = new Date().getFullYear()
  const copy = getSiteCopy(locale).footer
  const isSpanish = locale === 'es'
  const topLabel = isSpanish ? 'Volver arriba' : 'Back to top'
  const prefersReduced = useReducedMotion()

  const footerRef = useRef<HTMLElement>(null)
  const [spot, setSpot] = useState({ x: 50, y: 35 })
  const [timeStr, setTimeStr] = useState('')

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  })
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [64, 0])

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date()
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Madrid',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(now)
        setTimeStr(`${formatted} CET`)
      } catch {
        setTimeStr('MÁLAGA, ES')
      }
    }
    updateClock()
    const id = window.setInterval(updateClock, 1000)
    return () => window.clearInterval(id)
  }, [])

  const workLinks = [
    { label: isSpanish ? 'Proyectos seleccionados' : 'Selected projects', href: '/#work' },
    { label: isSpanish ? 'Casos de estudio' : 'Case studies', href: '/case-studies' },
    { label: isSpanish ? 'Fotografía' : 'Photography', href: '/photography' },
    { label: isSpanish ? 'Portfolio técnico' : 'Technical archive', href: '/technical' },
    { label: 'Apps', href: '/apps' },
  ]

  const capabilityLinks = isSpanish ? [
    { label: 'Sistemas de IA y producto', href: '/services/prototipos-producto-ia' },
    { label: 'Datos e inteligencia de negocio', href: '/services/automatizacion-creativa' },
    { label: 'Integraciones y automatización', href: '/services/integraciones-ia' },
    { label: 'Sistemas de marca', href: '/services/sistemas-de-marca' },
  ] : [
    { label: 'AI Systems & Product', href: '/services/product-prototypes' },
    { label: 'Data & Decision Intelligence', href: '/services/creative-automation' },
    { label: 'AI Integrations & Workflows', href: '/services/ai-integrations' },
    { label: 'Brand Systems', href: '/services/brand-systems' },
  ]

  const profileLinks = [
    { label: isSpanish ? 'Sobre mí' : 'About', href: '/about' },
    { label: 'CV', href: '/cv' },
    { label: isSpanish ? 'Contacto' : 'Contact', href: '/#contact' },
  ]

  return (
    <footer
      ref={footerRef}
      id="footer"
      className={`footer ${styles.artFooter}`}
      data-theme="architecture"
      onPointerMove={(e) => {
        if (prefersReduced) return
        const rect = e.currentTarget.getBoundingClientRect()
        setSpot({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        })
      }}
      style={
        {
          '--spot-x': `${spot.x}%`,
          '--spot-y': `${spot.y}%`,
        } as React.CSSProperties
      }
    >
      <div className={styles.spotlight} aria-hidden="true" />

      <div className={styles.inner}>
        {/* Architectural Top Telemetry & Back-to-Top Bar */}
        <div className={styles.metaStrip}>
          <div className={styles.coords}>
            <span className={styles.liveDot} aria-hidden="true" />
            <span>36°43′N 4°25′W · MÁLAGA, ES</span>
            {timeStr && <span className={styles.clock}>{timeStr}</span>}
          </div>

          <Magnetic intensity={0.22}>
            <a href="#main-content" className={styles.topBtn} aria-label={topLabel}>
              <span>{topLabel}</span>
              <span className={styles.topArrow} aria-hidden="true">↑</span>
            </a>
          </Magnetic>
        </div>

        {/* Navigation Grid */}
        <nav className={styles.navGrid} aria-label={isSpanish ? 'Navegación del pie de página' : 'Footer navigation'}>
          <div className={styles.col}>
            <h2>{copy.work}</h2>
            <ul>
              {workLinks.map((item) => (
                <li key={item.href}>
                  <Link href={localizePath(item.href, locale)} className={styles.link}>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h2>{copy.services}</h2>
            <ul>
              {capabilityLinks.map((item) => (
                <li key={item.href}>
                  <Link href={localizePath(item.href, locale)} className={styles.link}>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h2>{isSpanish ? 'Perfil y contacto' : 'Profile & contact'}</h2>
            <ul>
              {profileLinks.map((item) => (
                <li key={item.href}>
                  <Link href={localizePath(item.href, locale)} className={styles.link}>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <a href={PUBLIC_CONTACT_MAILTO} className={styles.link}>
                  <span>{PUBLIC_CONTACT_EMAIL}</span>
                </a>
              </li>
              <li>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  <span>GitHub ↗</span>
                </a>
              </li>
              <li>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  <span>LinkedIn ↗</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>

        {/* Scroll-Driven Kinetic Monumental Wordmark */}
        <div className={styles.wordmarkStage}>
          <motion.p
            className={styles.giantName}
            aria-label="Raúl Mermans"
            style={prefersReduced ? undefined : { y: wordmarkY }}
          >
            {WORDMARK.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                className={styles.char}
                whileHover={prefersReduced || char === ' ' ? undefined : { y: -12, color: '#ffffff' }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </motion.p>
        </div>

        {/* Bottom Legal Bar */}
        <div className={styles.bottomBar}>
          <span>{isSpanish ? 'Málaga, España · IA aplicada, producto y fotografía' : 'Málaga, Spain · Applied AI, product engineering, and photography'}</span>
          <div className={styles.legal}>
            <Link href={localizePath('/privacy', locale)}>{copy.privacy}</Link>
            <Link href={localizePath('/terms', locale)}>{copy.terms}</Link>
            <span>© {currentYear} Raúl Mermans</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
