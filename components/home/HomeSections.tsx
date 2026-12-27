import Image from 'next/image'
import Link from 'next/link'
import {
  ENGAGEMENTS,
  FLAGSHIPS,
  STAGES,
  SUPPORTING_SYSTEMS,
  type System,
  getDomain,
  getSystem,
  getSystemHref,
} from '@/data/living-architecture'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath, switchLocalePath } from '@/lib/i18n'
import styles from './HomeSections.module.css'

type SectionProps = { locale: Locale }

const workCopy = {
  en: {
    title: 'Systems you can inspect',
    intro: 'Each one is shown at its real stage, with what has been tested and what has not.',
    problem: 'Problem', approach: 'System', evidence: 'Evidence', limit: 'Limit',
    repository: 'View repository', caseStudy: 'Read case study', newTab: 'opens GitHub',
    more: 'More systems', archive: 'All case studies', technical: 'Technical portfolio', domains: 'Disciplines',
  },
  es: {
    title: 'Sistemas que se pueden examinar',
    intro: 'Cada uno aparece en su estado real, con lo que se ha probado y lo que no.',
    problem: 'Problema', approach: 'Sistema', evidence: 'Evidencia', limit: 'Límite',
    repository: 'Ver repositorio', caseStudy: 'Leer caso de estudio', newTab: 'abre GitHub',
    more: 'Más sistemas', archive: 'Todos los casos de estudio', technical: 'Portfolio técnico', domains: 'Disciplinas',
  },
} as const

function SystemLink({ system, locale, className, children }: { system: System; locale: Locale; className?: string; children: React.ReactNode }) {
  const { href, external } = getSystemHref(system)
  if (!external) return <Link className={className} href={localizePath(href, locale)}>{children}</Link>
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}<span className="visually-hidden"> ({workCopy[locale].newTab})</span>
    </a>
  )
}

function Domains({ system, locale }: { system: System; locale: Locale }) {
  return (
    <ul className={styles.domains} aria-label={workCopy[locale].domains}>
      {system.domains.map((id) => <li key={id}>{getDomain(id).name[locale]}</li>)}
    </ul>
  )
}

const stageLabel = (system: System, locale: Locale) => (
  <span className={styles.stage} data-stage={system.stage}>
    {STAGES[system.stage][locale]}{system.version && <span className={styles.version}> {system.version}</span>}
  </span>
)

export function SelectedWork({ locale }: SectionProps) {
  const c = workCopy[locale]
  return (
    <section id="work" className={styles.section} aria-labelledby="work-title">
      <header className={styles.heading}>
        <h2 id="work-title">{c.title}</h2>
        <p>{c.intro}</p>
      </header>

      {FLAGSHIPS.map((flagship) => {
        const system = getSystem(flagship.system)
        return (
          <article key={system.id} className={styles.flagship} aria-labelledby={`${system.id}-title`} data-flagship={system.id}>
            <div className={styles.flagshipIntro}>
              {stageLabel(system, locale)}
              <h3 id={`${system.id}-title`}>{system.name}</h3>
              <p>{system.summary[locale]}</p>
              <Domains system={system} locale={locale} />
              <SystemLink system={system} locale={locale} className="ui-button">
                {system.caseStudy ? c.caseStudy : c.repository}
              </SystemLink>
            </div>
            <figure className={styles.evidence}>
              <Image src={flagship.image.src} alt={flagship.image.alt[locale]} width={flagship.image.width} height={flagship.image.height} sizes="(max-width: 999px) 100vw, 58vw" loading="lazy" />
            </figure>
            <dl className={styles.facts}>
              {(['problem', 'approach', 'evidence', 'limit'] as const).map((key) => (
                <div key={key}><dt>{c[key]}</dt><dd>{flagship[key][locale]}</dd></div>
              ))}
            </dl>
          </article>
        )
      })}

      <h3 className={styles.moreTitle}>{c.more}</h3>
      <ul className={styles.index}>
        {SUPPORTING_SYSTEMS.map((id) => {
          const system = getSystem(id)
          return (
            <li key={id}>
              <SystemLink system={system} locale={locale} className={styles.indexName}>{system.name}</SystemLink>
              <p>{system.summary[locale]}</p>
              <Domains system={system} locale={locale} />
              {stageLabel(system, locale)}
            </li>
          )
        })}
      </ul>
      <div className={styles.actions}>
        <Link className="ui-button" href={localizePath('/case-studies', locale)}>{c.archive}</Link>
        <Link className="ui-button" href={localizePath('/technical', locale)}>{c.technical}</Link>
      </div>
    </section>
  )
}

const engagementCopy = {
  en: { title: 'Where this helps a business', intro: 'I work independently, on defined projects or alongside a team. Conversations usually start with a situation like one of these.' },
  es: { title: 'Dónde ayuda a un negocio', intro: 'Trabajo de forma independiente, en proyectos definidos o junto a un equipo. La conversación suele empezar con una situación como estas.' },
} as const

export function EngagementsSection({ locale }: SectionProps) {
  const c = engagementCopy[locale]
  return (
    <section id="services" className={styles.section} aria-labelledby="services-title">
      <header className={styles.heading}>
        <h2 id="services-title">{c.title}</h2>
        <p>{c.intro}</p>
      </header>
      <ul className={styles.engagements}>
        {ENGAGEMENTS.map((item) => (
          <li key={item.id}>
            <h3>{item.situation[locale]}</h3>
            <div>
              <p>{item.response[locale]}</p>
              <Link className={styles.textLink} href={switchLocalePath(`/en${item.service.href}`, locale)}>{item.service.label[locale]}</Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

const practiceCopy = {
  en: {
    title: 'Business first, then software',
    body: 'I came to engineering through marketing, customers and commercial operations. I still start with the decision someone has to make, then design the system around it.',
    about: 'About me', cv: 'View CV',
    creative: 'I also photograph and design. That practice has its own place on this site.', creativeLink: 'Photography and visual work',
    alt: 'Raúl Mermans holding a camera in front of dry hills.',
  },
  es: {
    title: 'Primero el negocio, después el software',
    body: 'Llegué a la ingeniería desde el marketing, los clientes y las operaciones comerciales. Sigo empezando por la decisión que alguien tiene que tomar y diseño el sistema a su alrededor.',
    about: 'Sobre mí', cv: 'Ver CV',
    creative: 'También hago fotografía y diseño. Esa práctica tiene su propio espacio en esta web.', creativeLink: 'Fotografía y trabajo visual',
    alt: 'Raúl Mermans con una cámara delante de unas colinas secas.',
  },
} as const

export function PracticeSection({ locale }: SectionProps) {
  const c = practiceCopy[locale]
  return (
    <section className={`${styles.section} ${styles.practice}`} aria-labelledby="practice-title">
      <figure><Image src="/images/about/profile.webp" alt={c.alt} fill sizes="(max-width: 999px) 100vw, 40vw" loading="lazy" /></figure>
      <div>
        <h2 id="practice-title">{c.title}</h2>
        <p>{c.body}</p>
        <div className={styles.actions}>
          <Link className="ui-button" href={localizePath('/about', locale)}>{c.about}</Link>
          <Link className="ui-button" href={localizePath('/cv', locale)}>{c.cv}</Link>
        </div>
        <p className={styles.aside}>{c.creative} <Link className={styles.textLink} href={localizePath('/creative', locale)}>{c.creativeLink}</Link></p>
      </div>
    </section>
  )
}

const contactCopy = {
  en: {
    title: 'What are you trying to make work?',
    body: 'Send me the problem as you would explain it to a colleague. A few lines are enough.',
    project: 'Discuss a project', role: 'Talk about a role', projectSubject: 'Project', roleSubject: 'Role',
    direct: 'Or write to', profiles: 'Profiles', availability: 'Open to applied AI, data and product engineering roles, and to selected independent projects. Madrid, remote or EU.',
  },
  es: {
    title: '¿Qué intentas hacer que funcione?',
    body: 'Cuéntame el problema como se lo explicarías a alguien de tu equipo. Bastan unas líneas.',
    project: 'Hablar de un proyecto', role: 'Hablar de un puesto', projectSubject: 'Proyecto', roleSubject: 'Puesto',
    direct: 'O escribe a', profiles: 'Perfiles', availability: 'Disponible para puestos de ingeniería de IA aplicada, datos y producto, y para proyectos independientes seleccionados. Madrid, remoto o UE.',
  },
} as const

export function ContactSection({ locale }: SectionProps) {
  const c = contactCopy[locale]
  const mail = (subject: string) => `${PUBLIC_CONTACT_MAILTO}?subject=${encodeURIComponent(subject)}`
  return (
    <section id="contact" className={`${styles.section} ${styles.contact}`} aria-labelledby="contact-title">
      <h2 id="contact-title">{c.title}</h2>
      <div>
        <p>{c.body}</p>
        <div className={styles.actions}>
          <a className="ui-button ui-button--primary" href={mail(c.projectSubject)}>{c.project}</a>
          <a className="ui-button" href={mail(c.roleSubject)}>{c.role}</a>
        </div>
        <p className={styles.aside}>{c.direct} <a className={styles.textLink} href={PUBLIC_CONTACT_MAILTO}>{PUBLIC_CONTACT_EMAIL}</a></p>
        <p className={styles.aside}>{c.availability}</p>
        <ul className={styles.profiles} aria-label={c.profiles}>
          <li><a className={styles.textLink} href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a className={styles.textLink} href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a></li>
        </ul>
      </div>
    </section>
  )
}
