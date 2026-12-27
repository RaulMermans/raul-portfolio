'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { DOMAINS, STAGES, getDomain, getSystemHref, getSystemsForDomain } from '@/data/living-architecture'
import { DOMAIN_IDS, type DomainId } from '@/lib/architecture/geometry'
import { type Locale, localizePath } from '@/lib/i18n'
import ArchitectureDrawing from './ArchitectureDrawing'
import ArchitectureStage from './ArchitectureStage'
import styles from './Architecture.module.css'

const copy = {
  en: {
    identity: 'Raúl Mermans, Applied AI Engineer',
    title: 'Intelligence, engineered.',
    summary: 'I design and develop AI systems, data infrastructure and software that turn complex business challenges into practical solutions.',
    explore: 'Explore the architecture', cv: 'View CV', contact: 'Start a conversation',
    heading: 'Six disciplines, one structure',
    intro: 'An intelligent system is rarely one model. Infrastructure carries it, data feeds it, agents and workflows do the work, and a person decides. Reliability is the frame that holds every level.',
    method: 'How it works', value: 'Why it matters', connections: 'Connected to', systems: 'Seen in', newTab: 'opens GitHub',
  },
  es: {
    identity: 'Raúl Mermans, ingeniero de IA aplicada',
    title: 'Inteligencia, hecha ingeniería.',
    summary: 'Diseño y desarrollo sistemas de IA, infraestructura de datos y software que convierten retos de negocio complejos en soluciones prácticas.',
    explore: 'Explorar la arquitectura', cv: 'Ver CV', contact: 'Iniciar una conversación',
    heading: 'Seis disciplinas, una estructura',
    intro: 'Un sistema inteligente rara vez es un solo modelo. La infraestructura lo sostiene, los datos lo alimentan, los agentes y los flujos hacen el trabajo y una persona decide. La fiabilidad es el marco que sujeta cada nivel.',
    method: 'Cómo funciona', value: 'Por qué importa', connections: 'Conecta con', systems: 'Aplicado en', newTab: 'abre GitHub',
  },
} as const

// Below this width the stage scrolls away from the ledger, so each open panel carries its own view.
const NARROW = '(max-width: 999px)'
const subscribeNarrow = (notify: () => void) => {
  const query = window.matchMedia(NARROW)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

const domainFromHash = (hash: string) => DOMAIN_IDS.find((id) => hash === `#domain-${id}`)

export default function ArchitectureExperience({ locale }: { locale: Locale }) {
  const c = copy[locale]
  const ledger = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<DomainId | null>('data')
  const [hover, setHover] = useState<DomainId | null>(null)
  // The hero shows the whole structure. A domain takes focus once the reader reaches the ledger.
  const [reading, setReading] = useState(false)
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false)
  const focus = hover ?? (reading ? open : null)
  // Only a deliberate choice moves the view. On narrow screens the panel has its own drawing.
  const framed = reading && !narrow ? open : null

  const reveal = useCallback((id: DomainId) => {
    setOpen(id)
    setHover(null)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Wait for the panel to open so that the scroll target has its final position.
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      document.getElementById(`domain-${id}`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
    }))
  }, [])

  useEffect(() => {
    const section = ledger.current
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => setReading(entry.isIntersecting), { rootMargin: '-45% 0px -20% 0px' })
    observer.observe(section)
    const onHash = () => {
      const id = domainFromHash(window.location.hash)
      if (id) reveal(id)
    }
    onHash()
    window.addEventListener('hashchange', onHash)
    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', onHash)
    }
  }, [reveal])

  return (
    <div className={styles.experience}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title">
          <span className={styles.identity}>{c.identity}</span>
          <span className={styles.title}>{c.title}</span>
        </h1>
        <p className={styles.summary}>{c.summary}</p>
        <div className={styles.actions}>
          <a className="ui-button ui-button--primary" href="#architecture">{c.explore}</a>
          <Link className="ui-button" href={localizePath('/cv', locale)}>{c.cv}</Link>
          <a className={styles.quietLink} href="#contact">{c.contact}</a>
        </div>
      </section>

      <div className={styles.stageColumn}>
        <ArchitectureStage locale={locale} focus={focus} framed={framed} onHover={setHover} onSelect={reveal} />
      </div>

      <section id="architecture" ref={ledger} className={styles.ledger} aria-labelledby="architecture-title">
        <h2 id="architecture-title">{c.heading}</h2>
        <p className={styles.ledgerIntro}>{c.intro}</p>
        <div className={styles.domains}>
          {DOMAINS.map((domain) => (
            <details
              key={domain.id}
              id={`domain-${domain.id}`}
              className={styles.domain}
              open={open === domain.id}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setHover(domain.id)}
              onPointerLeave={() => setHover(null)}
            >
              <summary
                onClick={(event) => {
                  event.preventDefault()
                  setReading(true)
                  setOpen((current) => (current === domain.id ? null : domain.id))
                }}
                onFocus={() => setReading(true)}
              >
                <h3>{domain.name[locale]}</h3>
                <p>{domain.summary[locale]}</p>
              </summary>
              <div className={styles.panel}>
                {narrow && open === domain.id && <ArchitectureDrawing focus={domain.id} framed={domain.id} opened={false} className={styles.panelDrawing} />}
                <h4>{c.method}</h4>
                <p>{domain.method[locale]}</p>
                <h4>{c.value}</h4>
                <p>{domain.value[locale]}</p>
                <h4>{c.connections}</h4>
                <ul className={styles.connections}>
                  {domain.connections.map(({ to, text }) => (
                    <li key={to}>
                      <a href={`#domain-${to}`} onClick={(event) => { event.preventDefault(); reveal(to) }}>{getDomain(to).name[locale]}</a>
                      {': '}{text[locale]}
                    </li>
                  ))}
                </ul>
                <h4>{c.systems}</h4>
                <ul className={styles.systems}>
                  {getSystemsForDomain(domain.id).map((system) => {
                    const { href, external } = getSystemHref(system)
                    return (
                      <li key={system.id}>
                        {external
                          ? <a href={href} target="_blank" rel="noopener noreferrer">{system.name}<span className="visually-hidden"> ({c.newTab})</span></a>
                          : <Link href={localizePath(href, locale)}>{system.name}</Link>}
                        <span>{STAGES[system.stage][locale]}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
