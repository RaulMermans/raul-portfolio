import Link from 'next/link'
import { getSiteCopy } from '@/data/site-copy'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath } from '@/lib/i18n'

interface FooterProps {
  locale?: Locale
}

export default function Footer({ locale = 'en' }: FooterProps) {
  const currentYear = new Date().getFullYear()
  const copy = getSiteCopy(locale).footer
  const isSpanish = locale === 'es'
  const topLabel = isSpanish ? 'Volver arriba' : 'Back to top'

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
    <footer id="footer" className="footer" data-theme="architecture">
      <div className="footer__poster">
        <div className="footer__poster-top">
          <a href="#main-content" className="footer__poster-back" aria-label={topLabel}>
            <span aria-hidden="true">↑</span>
            <span>{topLabel}</span>
          </a>

          <nav className="footer__poster-nav" aria-label={isSpanish ? 'Navegación del pie de página' : 'Footer navigation'}>
            <div className="footer__poster-col">
              <h2>{copy.work}</h2>
              <ul>
                {workLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={localizePath(item.href, locale)}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer__poster-col">
              <h2>{copy.services}</h2>
              <ul>
                {capabilityLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={localizePath(item.href, locale)}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer__poster-col">
              <h2>{isSpanish ? 'Perfil y contacto' : 'Profile & contact'}</h2>
              <ul>
                {profileLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={localizePath(item.href, locale)}>{item.label}</Link>
                  </li>
                ))}
                <li><a href={PUBLIC_CONTACT_MAILTO}>{PUBLIC_CONTACT_EMAIL}</a></li>
                <li><a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a></li>
                <li><a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="footer__poster-hero">
          <p className="footer__giant-name" aria-label="Raúl Mermans">
            Raúl Mermans
          </p>

          <div className="footer__poster-bar">
            <span>{isSpanish ? 'Málaga, España · IA aplicada, producto y fotografía' : 'Málaga, Spain · Applied AI, product engineering, and photography'}</span>
            <div className="footer__poster-legal">
              <Link href={localizePath('/privacy', locale)}>{copy.privacy}</Link>
              <Link href={localizePath('/terms', locale)}>{copy.terms}</Link>
              <span>© {currentYear} Raúl Mermans</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
