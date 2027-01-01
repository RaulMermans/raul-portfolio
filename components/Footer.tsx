'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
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

/**
 * Playful minimalist architectural silhouette seated atop the giant wordmark.
 * Legs swing gently with spring physics; clicking or hovering triggers a wave.
 */
function SeatedFooterCharacter({ waving, reduced, onToggle }: { waving: boolean; reduced: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className={styles.characterBtn}
      onClick={onToggle}
      aria-label="Playful animated character sitting on the wordmark"
    >
      <svg viewBox="0 0 96 112" width="84" height="98" aria-hidden="true">
        {/* Head */}
        <motion.g
          animate={reduced ? undefined : { rotate: waving ? [-6, 8, -4, 0] : [-2, 2, -2] }}
          transition={waving ? { duration: 0.7 } : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '48px', originY: '28px' }}
        >
          <circle cx="48" cy="22" r="11" fill="#f8f8f6" />
          {/* Minimalist eye dots */}
          <circle cx="44.5" cy="21" r="1.4" fill="#090a0d" />
          <circle cx="51.5" cy="21" r="1.4" fill="#090a0d" />
        </motion.g>

        {/* Torso seated on the letter edge */}
        <path d="M 38 35 C 38 32, 58 32, 58 35 L 60 66 C 60 70, 36 70, 36 66 Z" fill="#f8f8f6" />

        {/* Left resting arm */}
        <path d="M 38 40 C 30 48, 30 60, 35 67" fill="none" stroke="#f8f8f6" strokeWidth="5.5" strokeLinecap="round" />

        {/* Right waving arm */}
        <motion.path
          d={waving ? 'M 58 40 C 70 30, 76 20, 80 12' : 'M 58 40 C 66 48, 66 60, 61 67'}
          fill="none"
          stroke="#f8f8f6"
          strokeWidth="5.5"
          strokeLinecap="round"
          animate={reduced ? undefined : waving ? { rotate: [0, 14, -10, 12, 0] } : { rotate: 0 }}
          transition={{ duration: 0.85, ease: 'easeInOut' }}
          style={{ originX: '58px', originY: '40px' }}
        />

        {/* Left dangling leg swinging off the edge of the wordmark */}
        <motion.path
          d="M 42 67 L 40 96 L 34 102"
          fill="none"
          stroke="#f8f8f6"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={reduced ? undefined : { rotate: [-11, 13, -11] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '42px', originY: '67px' }}
        />

        {/* Right dangling leg counter-swinging */}
        <motion.path
          d="M 54 67 L 56 96 L 62 102"
          fill="none"
          stroke="#f8f8f6"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={reduced ? undefined : { rotate: [13, -11, 13] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '54px', originY: '67px' }}
        />
      </svg>
    </button>
  )
}

export default function Footer({ locale = 'en' }: FooterProps) {
  const currentYear = new Date().getFullYear()
  const copy = getSiteCopy(locale).footer
  const isSpanish = locale === 'es'
  const topLabel = isSpanish ? 'Volver arriba' : 'Back to top'
  const prefersReduced = Boolean(useReducedMotion())

  const footerRef = useRef<HTMLElement>(null)
  const [waving, setWaving] = useState(false)

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  })
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [56, 0])

  const triggerWave = () => {
    setWaving(true)
    window.setTimeout(() => setWaving(false), 1200)
  }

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
    <footer ref={footerRef} id="footer" className={`footer ${styles.artFooter}`} data-theme="architecture">
      <div className={styles.inner}>
        {/* Asymmetric Editorial Top: Statement + Back-to-top left, Structured Columns right */}
        <div className={styles.topSplit}>
          <div className={styles.statementCol}>
            <p className={styles.statement}>
              {isSpanish
                ? 'Sistemas con criterio, producto real y mirada visual.'
                : 'Thoughtful systems, real products, and visual craft.'}
            </p>
            <div className={styles.statementActions}>
              <a href={PUBLIC_CONTACT_MAILTO} className={styles.emailPill}>
                <span>{PUBLIC_CONTACT_EMAIL}</span>
                <span aria-hidden="true">↗</span>
              </a>
              <Magnetic intensity={0.22}>
                <a href="#main-content" className={styles.topBtn} aria-label={topLabel}>
                  <span aria-hidden="true">↑</span>
                </a>
              </Magnetic>
            </div>
          </div>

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
              <h2>{isSpanish ? 'Perfil' : 'Profile'}</h2>
              <ul>
                {profileLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={localizePath(item.href, locale)} className={styles.link}>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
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
        </div>

        {/* Monumental Kinetic Wordmark with Seated Animated Character perched on the M */}
        <div className={styles.wordmarkStage}>
          <div className={styles.characterPerch}>
            <SeatedFooterCharacter waving={waving} reduced={prefersReduced} onToggle={triggerWave} />
          </div>

          <motion.p
            className={styles.giantName}
            aria-label="Raúl Mermans"
            style={prefersReduced ? undefined : { y: wordmarkY }}
          >
            {WORDMARK.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                className={styles.char}
                whileHover={prefersReduced || char === ' ' ? undefined : { y: -14, rotate: idx % 2 === 0 ? -3 : 3, color: '#ffffff' }}
                transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </motion.p>
        </div>

        {/* Minimal Legal Row */}
        <div className={styles.bottomBar}>
          <span>{isSpanish ? 'Málaga, España' : 'Málaga, Spain'}</span>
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
