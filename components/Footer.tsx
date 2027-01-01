'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { getSiteCopy } from '@/data/site-copy'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath } from '@/lib/i18n'
import styles from './Footer.module.css'

interface FooterProps {
  locale?: Locale
}

const WORDMARK = 'Raúl Mermans'.split('')
const PERCH_INDEX = 0 // 'R' in "Raúl Mermans" — flat horizontal top edge

/**
 * Minimalist seated editorial character perched directly on the flat top of 'R'.
 * Uses exact local (0, 0) knee pivots inside <g transform="translate(...)"> so both
 * dangling legs swing cleanly like pendulums with zero crossing or drift.
 */
function SeatedFooterCharacter({
  waving,
  reduced,
  onToggle,
}: {
  waving: boolean
  reduced: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className={styles.characterBtn}
      onClick={onToggle}
      aria-label="Playful animated character sitting on the wordmark"
    >
      <svg viewBox="0 0 100 106" className={styles.characterSvg} aria-hidden="true">
        {/* Head */}
        <g transform="translate(50, 26)">
          <motion.g
            animate={reduced ? undefined : { rotate: waving ? [-6, 10, -4, 0] : [-2, 2, -2] }}
            transition={waving ? { duration: 0.7 } : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="0" cy="-6" r="10.5" fill="#f8f8f6" stroke="#090a0d" strokeWidth="2.5" />
            <circle cx="-3.2" cy="-6.5" r="1.4" fill="#090a0d" />
            <circle cx="3.2" cy="-6.5" r="1.4" fill="#090a0d" />
          </motion.g>
        </g>

        {/* Torso seated flush on y = 60 (the flat top edge of 'R') */}
        <path
          d="M 39 33 C 39 29, 61 29, 61 33 L 62 59 C 62 63, 38 63, 38 59 Z"
          fill="#f8f8f6"
          stroke="#090a0d"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Left hand resting on the top edge of 'R' */}
        <path
          d="M 40 37 C 33 45, 32 54, 36 60"
          fill="none"
          stroke="#f8f8f6"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Right arm (waves on click) */}
        <g transform="translate(60, 37)">
          <motion.path
            d={waving ? 'M 0 0 C 10 -10, 16 -18, 20 -25' : 'M 0 0 C 7 8, 8 17, 4 23'}
            fill="none"
            stroke="#f8f8f6"
            strokeWidth="5"
            strokeLinecap="round"
            animate={reduced ? undefined : waving ? { rotate: [0, 16, -12, 14, 0] } : { rotate: 0 }}
            transition={{ duration: 0.85, ease: 'easeInOut' }}
          />
        </g>

        {/* Left leg pivoted at exact knee (43, 62) */}
        <g transform="translate(43, 62)">
          <motion.g
            animate={reduced ? undefined : { rotate: [-10, 12, -10] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M 0 0 L -2 26 L -8 29" fill="none" stroke="#090a0d" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 0 0 L -2 26 L -8 29" fill="none" stroke="#f8f8f6" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </g>

        {/* Right leg pivoted at exact knee (57, 62) */}
        <g transform="translate(57, 62)">
          <motion.g
            animate={reduced ? undefined : { rotate: [12, -10, 12] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M 0 0 L 2 26 L 8 29" fill="none" stroke="#090a0d" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 0 0 L 2 26 L 8 29" fill="none" stroke="#f8f8f6" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </g>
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
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [48, 0])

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
        {/* Clean Asymmetric Editorial Top — Zero Boxy Buttons */}
        <div className={styles.topSplit}>
          <div className={styles.statementCol}>
            <p className={styles.statement}>
              {isSpanish
                ? 'Sistemas con criterio, producto real y mirada visual.'
                : 'Thoughtful systems, real products, and visual craft.'}
            </p>
            <a href={PUBLIC_CONTACT_MAILTO} className={styles.emailTextLink}>
              {PUBLIC_CONTACT_EMAIL} ↗
            </a>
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

        {/* Monumental Kinetic Wordmark with Seated Character Anchored Directly to 'M' */}
        <div className={styles.wordmarkStage}>
          <motion.p
            className={styles.giantName}
            aria-label="Raúl Mermans"
            style={prefersReduced ? undefined : { y: wordmarkY }}
          >
            {WORDMARK.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                className={idx === PERCH_INDEX ? `${styles.char} ${styles.charPerch}` : styles.char}
                whileHover={prefersReduced || char === ' ' || idx === PERCH_INDEX ? undefined : { y: -14, rotate: idx % 2 === 0 ? -3 : 3, color: '#ffffff' }}
                transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              >
                {idx === PERCH_INDEX && (
                  <span className={styles.characterAnchor}>
                    <SeatedFooterCharacter waving={waving} reduced={prefersReduced} onToggle={triggerWave} />
                  </span>
                )}
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </motion.p>
        </div>

        {/* Minimal Legal Row + Quiet Back-to-top Text Link */}
        <div className={styles.bottomBar}>
          <span>{isSpanish ? 'Málaga, España' : 'Málaga, Spain'}</span>
          <div className={styles.legal}>
            <a href="#main-content" className={styles.backTextLink}>↑ {topLabel}</a>
            <Link href={localizePath('/privacy', locale)}>{copy.privacy}</Link>
            <Link href={localizePath('/terms', locale)}>{copy.terms}</Link>
            <span>© {currentYear} Raúl Mermans</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
