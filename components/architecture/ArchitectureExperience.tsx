'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type MouseEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
  DOMAINS,
  ENGAGEMENTS,
  FLAGSHIPS,
  STAGES,
  type Domain,
  type Engagement,
  type System,
  domainsOf,
  getDomain,
  getSystem,
  getSystemHref,
  getSystemsForDomain,
} from '@/data/living-architecture'
import type { DomainId } from '@/lib/architecture/geometry'
import { type Hit, resolveView } from '@/lib/architecture/view'
import { type Locale, localizePath, switchLocalePath } from '@/lib/i18n'
import ArchitectureDrawing from './ArchitectureDrawing'
import ArchitectureStage from './ArchitectureStage'
import { type Address, type ExplorerState, INITIAL, type Zone, formatAddress, parseAddress, selectionOf } from './selection'
import styles from './Architecture.module.css'

const copy = {
  en: {
    name: 'Raúl Mermans', role: 'Applied AI Engineer',
    title: 'Intelligence, engineered.',
    summary: 'I design and build applied AI systems, data pipelines and internal software — connecting commercial operations with reliable engineering.',
    explore: 'Explore the architecture', cv: 'View CV', contact: 'Start a conversation',
    heading: 'Six disciplines, one structure',
    intro: 'An intelligent system is rarely one model. Infrastructure carries it, data feeds it, agents and workflows do the work, and a person decides. Reliability is the frame that holds every level.',
    how: 'How it works', value: 'Why it matters', technologies: 'Built with', connections: 'Connected to', systems: 'Where to see it', newTab: 'opens GitHub',
    path: 'Show its path', whole: 'Whole system', where: 'Position in the structure', close: 'Close', read: 'Read the full panel',
    evidence: 'Evidence', limit: 'Limit', caseStudy: 'Read case study', repository: 'View repository',
    missions: 'Start from a problem', missionsIntro: 'Choose the one that sounds like yours. The structure shows what it takes, in order, and which systems show how I approach it.',
    needs: 'What it takes', components: 'Example system components', shown: 'Systems that show the approach', discuss: 'Discuss this', mobileStrip: 'Inspect a discipline',
    journeys: { data: 'Follow a record through it', agent: 'Follow an agent run through it' },
  },
  es: {
    name: 'Raúl Mermans', role: 'Ingeniero de IA aplicada',
    title: 'Inteligencia, hecha ingeniería.',
    summary: 'Diseño y construyo sistemas de IA aplicada, pipelines de datos y software interno, uniendo operaciones comerciales con ingeniería fiable.',
    explore: 'Explorar la arquitectura', cv: 'Ver CV', contact: 'Iniciar una conversación',
    heading: 'Seis disciplinas, una estructura',
    intro: 'Un sistema inteligente rara vez es un solo modelo. La infraestructura lo sostiene, los datos lo alimentan, los agentes y los flujos hacen el trabajo y una persona decide. La fiabilidad es el marco que sujeta cada nivel.',
    how: 'Cómo funciona', value: 'Por qué importa', technologies: 'Construido con', connections: 'Conecta con', systems: 'Dónde verlo', newTab: 'abre GitHub',
    path: 'Mostrar su recorrido', whole: 'Sistema completo', where: 'Posición en la estructura', close: 'Cerrar', read: 'Leer el panel completo',
    evidence: 'Evidencia', limit: 'Límite', caseStudy: 'Leer caso de estudio', repository: 'Ver repositorio',
    missions: 'Empieza por un problema', missionsIntro: 'Elige el que más se parezca al tuyo. La estructura muestra qué hace falta, en orden, y qué sistemas enseñan cómo lo abordo.',
    needs: 'Qué hace falta', components: 'Componentes de sistema de ejemplo', shown: 'Sistemas que muestran el enfoque', discuss: 'Hablar de esto', mobileStrip: 'Explorar una disciplina',
    journeys: { data: 'Seguir un registro por dentro', agent: 'Seguir la ejecución de un agente' },
  },
} as const

const JOURNEYS: Partial<Record<DomainId, 'data' | 'agent'>> = {
  data: 'data', decision: 'data', agents: 'agent', automation: 'agent', reliability: 'agent',
}

// Below this width the stage scrolls away from the text, so each open panel carries its own view.
const NARROW = '(max-width: 999px)'
const subscribeNarrow = (notify: () => void) => {
  const query = window.matchMedia(NARROW)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

type Go = (address: Address) => void

/** A plain fragment link that the explorer answers without a page jump. */
function AddressLink({ to, go, children, ...rest }: { to: Address; go: Go; children: ReactNode; className?: string; id?: string; 'aria-current'?: 'true' }) {
  return (
    <a href={formatAddress(to)} onClick={(event: MouseEvent) => { event.preventDefault(); go(to) }} {...rest}>{children}</a>
  )
}

function SystemLink({ system, locale, children, className }: { system: System; locale: Locale; children: ReactNode; className?: string }) {
  const { href, external } = getSystemHref(system)
  return external
    ? <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}<span className="visually-hidden"> ({copy[locale].newTab})</span></a>
    : <Link className={className} href={localizePath(href, locale)}>{children}</Link>
}

function SystemRow({ system, role, locale, go, active }: { system: System; role: string; locale: Locale; go: Go; active: boolean }) {
  return (
    <li>
      <div>
        <SystemLink system={system} locale={locale}>{system.name}</SystemLink>
        <span className={styles.systemStage}>{STAGES[system.stage][locale]}</span>
      </div>
      <p>{role}</p>
      <AddressLink to={{ kind: 'system', system: system.id }} go={go} className={styles.pathLink} aria-current={active ? 'true' : undefined}>
        {copy[locale].path}<span className="visually-hidden">: {system.name}</span>
      </AddressLink>
    </li>
  )
}

function DomainPanel({ domain, locale, state, narrow, go }: { domain: Domain; locale: Locale; state: ExplorerState; narrow: boolean; go: Go }) {
  const c = copy[locale]
  const open = state.open === domain.id
  const part = open ? state.part : null
  const journey = JOURNEYS[domain.id]
  return (
    <div className={styles.panel}>
      {narrow && open && (
        <ArchitectureDrawing view={resolveView({ kind: 'domain', id: domain.id, part }, null)} className={styles.panelDrawing} />
      )}
      <h4>{c.how}</h4>
      <p>{domain.method[locale]}</p>
      <ol className={styles.parts}>
        {domain.parts.map(({ id, name, text }) => (
          <li key={id} data-active={part === id}>
            <AddressLink id={`part-${domain.id}-${id}`} to={{ kind: 'domain', domain: domain.id, part: part === id ? null : id }} go={go} aria-current={part === id ? 'true' : undefined}>{name[locale]}</AddressLink>
            <p>{text[locale]}</p>
          </li>
        ))}
      </ol>
      {journey && <p><a href={`#${journey}-journey`}>{c.journeys[journey]}</a></p>}
      <h4>{c.value}</h4>
      <p>{domain.value[locale]}</p>
      <h4>{c.systems}</h4>
      <ul className={styles.systems}>
        {getSystemsForDomain(domain.id).map((system) => (
          <SystemRow key={system.id} system={system} role={system.roles[domain.id]![locale]} locale={locale} go={go} active={state.system === system.id} />
        ))}
      </ul>
      <h4>{c.connections}</h4>
      <ul className={styles.connections}>
        {domain.connections.map(({ to, text }) => (
          <li key={to}>
            <AddressLink to={{ kind: 'domain', domain: to, part: null }} go={go}>{getDomain(to).name[locale]}</AddressLink>{': '}{text[locale]}
          </li>
        ))}
      </ul>
      <h4>{c.technologies}</h4>
      <p>{domain.technologies}</p>
    </div>
  )
}

function MissionPanel({ mission, locale, state, narrow, go }: { mission: Engagement; locale: Locale; state: ExplorerState; narrow: boolean; go: Go }) {
  const c = copy[locale]
  const route = mission.route.map(({ domain }) => domain)
  return (
    <div className={styles.panel}>
      {narrow && state.mission === mission.id && (
        <ArchitectureDrawing view={resolveView({ kind: 'route', id: mission.id, domains: route }, null)} className={`${styles.panelDrawing} ${styles.routeDrawing}`} />
      )}
      <p className={styles.response}>{mission.response[locale]}</p>
      <h4>{c.needs}</h4>
      <ol className={styles.route}>
        {mission.route.map(({ domain, text }) => (
          <li key={domain}>
            <AddressLink to={{ kind: 'domain', domain, part: null }} go={go}>{getDomain(domain).name[locale]}</AddressLink>
            <p>{text[locale]}</p>
          </li>
        ))}
      </ol>
      <h4>{c.components}</h4>
      <ul className={styles.componentList}>
        {mission.components[locale].map((component) => (
          <li key={component}>{component}</li>
        ))}
      </ul>
      <h4>{c.shown}</h4>
      <ul className={styles.systems}>
        {mission.systems.map(getSystem).map((system) => (
          <SystemRow key={system.id} system={system} role={system.summary[locale]} locale={locale} go={go} active={state.system === system.id} />
        ))}
      </ul>
      <div className={styles.missionActions}>
        <a className="ui-button" href="#contact">{c.discuss}</a>
        <Link href={switchLocalePath(`/en${mission.service.href}`, locale)}>{mission.service.label[locale]}</Link>
      </div>
    </div>
  )
}

/** A system laid over the structure: where it works, what proves it and where it stops. */
function SystemCard({ system, locale, go, onClose }: { system: System; locale: Locale; go: Go; onClose: () => void }) {
  const c = copy[locale]
  const flagship = FLAGSHIPS.find((item) => item.system === system.id)
  return (
    <aside className={styles.card} data-stage-card aria-label={system.name}>
      <header>
        <h2>{system.name}</h2>
        <span className={styles.systemStage}>{STAGES[system.stage][locale]}</span>
        <button type="button" onClick={onClose}>{c.close}</button>
      </header>
      <p>{system.summary[locale]}</p>
      <ol className={styles.route}>
        {domainsOf(system).map((id) => (
          <li key={id}>
            <AddressLink to={{ kind: 'domain', domain: id, part: null }} go={go}>{getDomain(id).name[locale]}</AddressLink>
            <p>{system.roles[id]![locale]}</p>
          </li>
        ))}
      </ol>
      {flagship && (
        <dl>
          <div><dt>{c.evidence}</dt><dd>{flagship.evidence[locale]}</dd></div>
          <div><dt>{c.limit}</dt><dd>{flagship.limit[locale]}</dd></div>
        </dl>
      )}
      <SystemLink system={system} locale={locale} className="ui-button">{system.caseStudy ? c.caseStudy : c.repository}</SystemLink>
    </aside>
  )
}

/** Milliseconds, a little longer than a smooth scroll to the chosen panel. */
const HOLD = 1200

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function ArchitectureExperience({ locale }: { locale: Locale }) {
  const c = copy[locale]
  const root = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<ExplorerState>(INITIAL)
  const [hover, setHover] = useState<DomainId | null>(null)
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false)
  const latest = useRef(state)
  useEffect(() => { latest.current = state }, [state])
  // Scrolling waits until the panels have opened and closed, so that the target has its final position.
  const [target, setTarget] = useState<{ id: string } | null>(null)
  useEffect(() => {
    if (!target) return
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(target.id)?.scrollIntoView({ behavior: isStill() ? 'instant' : 'smooth', block: 'start' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [target])
  const view = useMemo(() => resolveView(selectionOf(state), hover), [state, hover])

  // Panels that open and close move the page. For a moment after a choice, that movement must not replace the choice.
  const held = useRef<{ until: number; id: string } | null>(null)
  const middle = useRef<Zone>('hero')
  const hold = useCallback((id: string) => { held.current = { until: performance.now() + HOLD, id } }, [])
  const read = useCallback((zone: Zone) => {
    // Leaving for the top of the page also leaves the system that was laid over the structure.
    setState((current) => (current.zone === zone ? current : { ...current, zone, system: zone === 'hero' && window.innerWidth >= 1000 ? null : current.system }))
  }, [])

  /** Every choice goes through here, whether it comes from a click, a key, a link or the address bar. */
  const apply = useCallback((address: Address, { scroll }: { scroll: boolean }) => {
    setHover(null)
    if (address.kind === 'system') {
      setState((current) => ({ ...current, system: address.system, inspected: null, part: null }))
      if (scroll) setTarget({ id: window.matchMedia(NARROW).matches ? 'architecture-stage' : 'architecture' })
      return
    }
    if (address.kind === 'mission') {
      setState((current) => ({ ...current, system: null, inspected: null, part: null, mission: address.mission, zone: 'services' }))
      hold(`mission-${address.mission}`)
      if (scroll) setTarget({ id: `mission-${address.mission}` })
      return
    }
    setState((current) => ({ ...current, system: null, inspected: null, open: address.domain, part: address.part, zone: 'architecture' }))
    hold(`domain-${address.domain}`)
    if (scroll) setTarget({ id: `domain-${address.domain}` })
  }, [hold])

  const record = (hash: string) => {
    if (window.location.hash !== hash) window.history.pushState(window.history.state, '', hash)
  }

  const go = useCallback<Go>((address) => {
    record(formatAddress(address))
    // A part belongs to a panel that is already on screen, and so does the link to a system's path on a wide screen.
    const wide = !window.matchMedia(NARROW).matches
    const staysPut = (address.kind === 'domain' && address.part !== null) || (address.kind === 'system' && wide)
    apply(address, { scroll: !staysPut && !(address.kind === 'domain' && document.getElementById(`domain-${address.domain}`)?.hasAttribute('open')) })
  }, [apply])

  const onStageSelect = useCallback(({ domain, part }: Hit) => {
    if (window.matchMedia(NARROW).matches) {
      // On a phone the first tap moves in, and the next ones read the parts, all in place.
      setHover(null)
      setState((current) => ({ ...current, system: null, inspected: domain, open: domain, part: current.inspected === domain ? part : null }))
      return
    }
    const current = latest.current
    const inside = current.open === domain && current.zone === 'architecture' && !current.system
    const address: Address = { kind: 'domain', domain, part: inside ? part : null }
    record(formatAddress(address))
    apply(address, { scroll: !inside })
  }, [apply])

  /** One step back towards the whole. */
  const stepOut = useCallback(() => {
    setHover(null)
    setState((current) => {
      if (current.system) return { ...current, system: null }
      if (current.part) return { ...current, part: null }
      if (current.inspected) return { ...current, inspected: null }
      return current.zone === 'services' ? { ...current, mission: null } : { ...current, open: null }
    })
    record('#architecture')
  }, [])
  const showWhole = () => {
    setHover(null)
    setState((current) => ({ ...current, system: null, part: null, inspected: null, open: current.zone === 'architecture' ? null : current.open, mission: current.zone === 'services' ? null : current.mission }))
    record('#architecture')
  }

  useEffect(() => {
    const element = root.current
    if (!element) return
    let release = 0
    // The section that crosses the middle of the screen decides what the structure shows.
    const observer = new IntersectionObserver((entries) => {
      const entered = entries.find((entry) => entry.isIntersecting)
      const zone = (entered?.target as HTMLElement | undefined)?.dataset.zone as Zone | undefined
      if (!zone) return
      middle.current = zone
      const wait = held.current ? held.current.until - performance.now() : 0
      if (wait <= 0) return read(zone)
      window.clearTimeout(release)
      release = window.setTimeout(() => {
        const box = document.getElementById(held.current!.id)?.getBoundingClientRect()
        // Still on screen: the choice stands until the visitor scrolls on.
        if (!box || box.bottom < 0 || box.top > window.innerHeight) read(middle.current)
      }, wait)
    }, { rootMargin: '-50% 0px -50% 0px' })
    element.querySelectorAll('[data-zone]').forEach((section) => observer.observe(section))
    const onHash = () => {
      const address = parseAddress(window.location.hash)
      if (address) apply(address, { scroll: true })
      else setState((current) => ({ ...current, system: null, part: null, inspected: null }))
    }
    if (parseAddress(window.location.hash)) onHash()
    window.addEventListener('hashchange', onHash)
    return () => {
      observer.disconnect()
      window.clearTimeout(release)
      window.removeEventListener('hashchange', onHash)
    }
  }, [apply, read])

  const located = state.system ? getSystem(state.system).name
    : view.framed ? getDomain(view.framed).name[locale]
      : view.route.length ? ENGAGEMENTS.find(({ id }) => id === view.key)?.goal[locale] : null
  const partName = view.framed && view.part ? getDomain(view.framed).parts.find(({ id }) => id === view.part)?.name[locale] : null
  const inspected = state.inspected && !state.system ? getDomain(state.inspected) : null
  const inspectedPart = inspected?.parts.find(({ id }) => id === state.part)

  return (
    <div
      ref={root}
      className={styles.experience}
      onKeyDown={(event) => { if (event.key === 'Escape' && located) { event.preventDefault(); stepOut() } }}
    >
      <section className={styles.hero} data-zone="hero" aria-labelledby="hero-title">
        <h1 id="hero-title">
          <span className={styles.identity}>
            <Image src="/images/about/portrait.webp" alt="" width={56} height={56} sizes="56px" priority />
            <span>{c.name}<span className="visually-hidden">, </span><span className={styles.role}>{c.role}</span></span>
          </span>
          <span className={styles.title}>{c.title}</span>
        </h1>
        <p className={styles.summary}>{c.summary}</p>
        <div className={styles.actions}>
          <a className="ui-button ui-button--primary" href="#architecture">{c.explore}</a>
          <Link className="ui-button" href={localizePath('/cv', locale)}>{c.cv}</Link>
          <a className={styles.quietLink} href="#contact">{c.contact}</a>
        </div>
      </section>

      <div id="architecture-stage" className={styles.stageColumn} data-inspecting={state.system ? true : undefined}>
        <ArchitectureStage
          locale={locale}
          view={view}
          onHover={setHover}
          onSelect={onStageSelect}
          position={located && (
            <nav className={styles.position} aria-label={c.where}>
              <ol>
                <li><button type="button" onClick={showWhole}>{c.whole}</button></li>
                <li>{partName ? <button type="button" onClick={stepOut}>{located}</button> : <span aria-current="true">{located}</span>}</li>
                {partName && <li><span aria-current="true">{partName}</span></li>}
              </ol>
            </nav>
          )}
          card={state.system
            ? <SystemCard system={getSystem(state.system)} locale={locale} go={go} onClose={stepOut} />
            : inspected && (
              <aside className={styles.card} data-stage-card aria-label={inspected.name[locale]} aria-live="polite">
                <h2>{inspectedPart?.name[locale] ?? inspected.name[locale]}</h2>
                <p>{inspectedPart?.text[locale] ?? inspected.summary[locale]}</p>
                <AddressLink to={{ kind: 'domain', domain: inspected.id, part: null }} go={(address) => { record(formatAddress(address)); apply(address, { scroll: true }) }}>{c.read}</AddressLink>
              </aside>
            )}
        />
        <nav className={styles.mobileDomainBar} aria-label={c.mobileStrip} data-mobile-domain-bar>
          <button
            type="button"
            className={styles.mobileDomainButton}
            aria-pressed={!state.inspected && !state.system && !view.framed}
            onClick={showWhole}
          >
            {c.whole}
          </button>
          {DOMAINS.map((domain) => {
            const active = state.inspected === domain.id || view.framed === domain.id
            return (
              <button
                key={domain.id}
                type="button"
                className={styles.mobileDomainButton}
                aria-pressed={active}
                onClick={() => onStageSelect({ domain: domain.id, part: null })}
              >
                {domain.name[locale]}
              </button>
            )
          })}
        </nav>
      </div>

      <section id="architecture" className={styles.ledger} data-zone="architecture" aria-labelledby="architecture-title">
        <h2 id="architecture-title">{c.heading}</h2>
        <p className={styles.ledgerIntro}>{c.intro}</p>
        <div className={styles.domains}>
          {DOMAINS.map((domain) => (
            <details key={domain.id} id={`domain-${domain.id}`} className={styles.domain} open={state.open === domain.id}>
              <summary
                onClick={(event) => {
                  event.preventDefault()
                  const opening = state.open !== domain.id
                  hold(`domain-${domain.id}`)
                  record(opening ? `#domain-${domain.id}` : '#architecture')
                  setState((current) => ({ ...current, zone: 'architecture', system: null, inspected: null, part: null, open: opening ? domain.id : null }))
                }}
                onFocus={() => setState((current) => (current.zone === 'architecture' ? current : { ...current, zone: 'architecture' }))}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setHover(domain.id)}
                onPointerLeave={() => setHover(null)}
              >
                <h3>{domain.name[locale]}</h3>
                <p>{domain.summary[locale]}</p>
              </summary>
              <DomainPanel domain={domain} locale={locale} state={state} narrow={narrow} go={go} />
            </details>
          ))}
        </div>
      </section>

      <section id="services" className={`${styles.ledger} ${styles.missions}`} data-zone="services" aria-labelledby="services-title">
        <h2 id="services-title">{c.missions}</h2>
        <p className={styles.ledgerIntro}>{c.missionsIntro}</p>
        <div className={styles.domains}>
          {ENGAGEMENTS.map((mission) => (
            <details key={mission.id} id={`mission-${mission.id}`} className={styles.domain} open={state.mission === mission.id}>
              <summary
                onClick={(event) => {
                  event.preventDefault()
                  const opening = state.mission !== mission.id
                  hold(`mission-${mission.id}`)
                  record(opening ? `#mission-${mission.id}` : '#services')
                  setState((current) => ({ ...current, zone: 'services', system: null, inspected: null, part: null, mission: opening ? mission.id : null }))
                }}
                onFocus={() => setState((current) => (current.zone === 'services' ? current : { ...current, zone: 'services' }))}
              >
                <h3>{mission.goal[locale]}</h3>
                <p>{mission.situation[locale]}</p>
              </summary>
              <MissionPanel mission={mission} locale={locale} state={state} narrow={narrow} go={go} />
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
