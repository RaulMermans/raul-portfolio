'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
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
  const prefersReduced = Boolean(useReducedMotion())

  const footerRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  })
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [68, 0])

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
        {/* Pure Editorial Navigation — Zero Boxy Buttons, Zero Underlined Email Lines */}
        <nav className={styles.navGrid} aria-label={isSpanish ? 'Navegación del pie de página' : 'Footer navigation'}>
          <div className={styles.col}>
            <h2>{copy.work}</h2>
            <ul>
              {workLinks.map((item) => (
                <li key={item.href}>
                  <Link href={localizePath(item.href, locale)} className={styles.link}>
                    {item.label}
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
                    {item.label}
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
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={PUBLIC_CONTACT_MAILTO} className={styles.link}>
                  {PUBLIC_CONTACT_EMAIL}
                </a>
              </li>
              <li>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  GitHub
                </a>
              </li>
              <li>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </nav>

        {/* Scroll-Driven Monumental Kinetic Wordmark */}
        <div className={styles.wordmarkStage}>
          <motion.p
            className={`footer__giant-name ${styles.giantName}`}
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

        {/* Minimal Legal Row */}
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
