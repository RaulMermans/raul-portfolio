'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import CaseStudyMiniNav from '@/components/case-studies/CaseStudyMiniNav'
import CaseStudyNext from '@/components/case-studies/CaseStudyNext'
import { CaseStudyHeroLabel } from '@/components/case-studies/CommercialCaseStudySections'
import FlagshipArchitectureVisual from '@/components/case-studies/FlagshipArchitectures'
import { getDomain } from '@/data/living-architecture'
import { getPresentationFamilyForProject } from '@/data/portfolio-experience'
import { type FlagshipEvidenceId, STAGES, getProjectEvidence } from '@/data/project-evidence'
import { useCaseStudySetup } from '@/hooks'
import { trackPortfolioEvent } from '@/lib/analytics'
import { PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { getLocaleFromPath, localizePath } from '@/lib/i18n'
import styles from './FlagshipCaseStudy.module.css'

const VARIANT_BY_ID: Record<FlagshipEvidenceId, string> = {
  reeprov: 'trace',
  'cortex-aion': 'pipeline',
  'applied-ai-operations': 'gate',
  iris: 'topology',
  'halo-control': 'control-plane',
  opstwin: 'simulation',
}

const labels = {
  en: {
    verified: 'Verified',
    problem: 'Problem & context',
    capabilities: 'System capabilities',
    architecture: 'Explorable architecture',
    decisions: 'Engineering decisions',
    tradeoff: 'Tradeoff',
    technologies: 'Implementation technologies',
    evidence: 'Verified evidence',
    source: 'Primary source',
    limitations: 'Known limitations',
    maturity: 'Maturity & availability',
    stage: 'Stage',
    release: 'Release / licence',
    lastVerified: 'Last verified',
    repository: 'View repository',
    demo: 'Open live prototype',
    inArchitecture: 'See in Living Architecture',
    navLabel: 'Case study sections',
    domainRoleTitle: 'Role in the Living Architecture',
    nextStepsTitle: 'Discuss or share this case study',
    nextStepsBody: 'Building a similar system, evaluating applied AI reliability, or hiring for an Applied AI / Solutions Engineering role?',
    discussProject: 'Discuss a similar project',
    viewCv: 'View CV',
    copyLink: 'Copy direct link',
    copied: 'Link copied',
  },
  es: {
    verified: 'Verificado',
    problem: 'Problema y contexto',
    capabilities: 'Capacidades del sistema',
    architecture: 'Arquitectura explorable',
    decisions: 'Decisiones de ingeniería',
    tradeoff: 'Compromiso',
    technologies: 'Tecnologías de implementación',
    evidence: 'Evidencia verificada',
    source: 'Fuente primaria',
    limitations: 'Límites conocidos',
    maturity: 'Madurez y disponibilidad',
    stage: 'Estado',
    release: 'Versión / licencia',
    lastVerified: 'Última verificación',
    repository: 'Ver repositorio',
    demo: 'Abrir prototipo en vivo',
    inArchitecture: 'Ver en Living Architecture',
    navLabel: 'Secciones del caso',
    domainRoleTitle: 'Papel en Living Architecture',
    nextStepsTitle: 'Comentar o compartir este caso',
    nextStepsBody: '¿Construyendo un sistema similar, evaluando fiabilidad de IA aplicada o buscando perfil de Applied AI / Solutions Engineering?',
    discussProject: 'Hablar de un proyecto similar',
    viewCv: 'Ver CV',
    copyLink: 'Copiar enlace directo',
    copied: 'Enlace copiado',
  },
} as const

export default function FlagshipCaseStudy({ id }: { id: FlagshipEvidenceId }) {
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname)
  const c = labels[locale]
  const record = getProjectEvidence(id)
  const slug = record.caseStudySlug ?? record.id
  const variant = VARIANT_BY_ID[id]
  const [copied, setCopied] = useState(false)
  useCaseStudySetup()

  const copyDirectLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      trackPortfolioEvent('share_link_copy', { target: id, locale })
      window.setTimeout(() => setCopied(false), 2200)
    } catch { /* clipboard unavailable */ }
  }

  const navItems: Array<[string, string]> = [
    [c.problem, '#problem'],
    [c.architecture, '#architecture'],
    [c.decisions, '#decisions'],
    [c.evidence, '#evidence'],
    [c.limitations, '#limitations'],
  ]

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className={styles.page} data-theme="architecture" data-flagship-case-study={id}>
        <section
          className={styles.hero}
          data-case-study-hero
          data-presentation-family={getPresentationFamilyForProject(slug)}
          data-variant={variant}
          aria-labelledby="flagship-title"
        >
          <div className={styles.heroInner}>
            <div>
              <CaseStudyHeroLabel locale={locale} />
              <div className={styles.identityBar}>
                <span className={styles.stageBadge} data-stage={record.stage}>
                  {STAGES[record.stage][locale]}
                  {record.version ? ` ${record.version}` : ''}
                </span>
                {record.license && <span className={styles.verifiedStamp}>{record.license}</span>}
                <span className={styles.verifiedStamp}>{c.verified} {record.lastVerified}</span>
              </div>

              <h1 id="flagship-title">{record.name}</h1>
              <p className={styles.summary} data-case-study-hero-tagline>{record.summary[locale]}</p>

              <ul className={styles.domainList}>
                {record.domains.map((domainId) => (
                  <li key={domainId}>
                    <Link href={`${localizePath('/', locale)}#domain-${domainId}`}>
                      {getDomain(domainId).name[locale]}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className={styles.heroActions}>
                {record.repositoryUrl && (
                  <a className="ui-button ui-button--primary" href={record.repositoryUrl} target="_blank" rel="noopener noreferrer">
                    {c.repository}
                  </a>
                )}
                {record.demoUrl && (
                  <a className="ui-button" href={record.demoUrl} target="_blank" rel="noopener noreferrer">
                    {c.demo}
                  </a>
                )}
                <Link className="ui-button" href={`${localizePath('/', locale)}#system-${record.id}`}>
                  {c.inArchitecture}
                </Link>
              </div>
            </div>

            {record.image && (
              <figure className={styles.heroFigure}>
                <Image
                  src={record.image.src}
                  alt={record.image.alt[locale]}
                  width={record.image.width}
                  height={record.image.height}
                  sizes="(max-width: 979px) 100vw, 48vw"
                  priority
                />
                <figcaption>{record.image.caption[locale]}</figcaption>
              </figure>
            )}
          </div>
        </section>

        <CaseStudyMiniNav items={navItems} ariaLabel={c.navLabel} />

        <section id="problem" className={styles.band} aria-labelledby="problem-title">
          <div className={styles.container}>
            <div className={styles.sectionLead}>
              <h2 id="problem-title">{c.problem}</h2>
              <p>{record.businessProblem[locale]}</p>
              <p>{record.approach[locale]}</p>
            </div>

            <div className={styles.twoCol}>
              <div>
                <h3 style={{ margin: '0 0 var(--space-3)', fontSize: 'var(--text-md)', fontWeight: 500 }}>{c.capabilities}</h3>
                <ul className={styles.capabilityList}>
                  {record.capabilities[locale].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 style={{ margin: '0 0 var(--space-3)', fontSize: 'var(--text-md)', fontWeight: 500 }}>{c.domainRoleTitle}</h3>
                <ul className={styles.domainRoleList}>
                  {record.domains.map((domainId) => (
                    <li key={domainId}>
                      <strong>{getDomain(domainId).name[locale]}</strong>
                      <p>{record.domainRoles[domainId]?.[locale]}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="architecture" className={`${styles.band} ${styles.bandRaised}`} aria-labelledby="architecture-title">
          <div className={styles.container}>
            <div className={styles.sectionLead}>
              <h2 id="architecture-title">{c.architecture}</h2>
            </div>
            <FlagshipArchitectureVisual id={id} locale={locale} />
          </div>
        </section>

        <section id="decisions" className={styles.band} aria-labelledby="decisions-title">
          <div className={styles.container}>
            <div className={styles.sectionLead}>
              <h2 id="decisions-title">{c.decisions}</h2>
            </div>
            <div className={styles.decisionGrid}>
              {record.engineeringDecisions.map((item) => (
                <article key={item.title.en} className={styles.decisionCard}>
                  <h3>{item.title[locale]}</h3>
                  <p>{item.decision[locale]}</p>
                  <p className={styles.tradeoff}>
                    <strong>{c.tradeoff}:</strong> {item.tradeoff[locale]}
                  </p>
                </article>
              ))}
            </div>

            <div style={{ marginTop: 'var(--space-7)' }}>
              <h3 style={{ margin: '0 0 var(--space-3)', fontSize: 'var(--text-md)', fontWeight: 500 }}>{c.technologies}</h3>
              <ul className={styles.techList}>
                {record.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="evidence" className={`${styles.band} ${styles.bandRaised}`} aria-labelledby="evidence-title">
          <div className={styles.container}>
            <div className={styles.sectionLead}>
              <h2 id="evidence-title">{c.evidence}</h2>
              <p>{record.evidence.summary[locale]}</p>
            </div>

            {record.verifiedMetrics.length > 0 && (
              <dl className={styles.metricGrid}>
                {record.verifiedMetrics.map((metric) => (
                  <div key={metric.label.en} className={styles.metricBox}>
                    <dt>{metric.label[locale]}</dt>
                    <dd style={{ margin: 0 }}>
                      <span className={styles.metricValue}>{metric.value}</span>
                      <span className={styles.metricCondition}>{metric.condition[locale]}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <p className={styles.evidenceSource}>
              {c.source}:{' '}
              {record.evidence.sourceUrl ? (
                <a href={record.evidence.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {record.evidence.sourceLabel[locale]}
                </a>
              ) : (
                record.evidence.sourceLabel[locale]
              )}
            </p>
          </div>
        </section>

        <section id="limitations" className={styles.band} aria-labelledby="limitations-title">
          <div className={styles.container}>
            <div className={styles.twoCol}>
              <div>
                <div className={styles.sectionLead}>
                  <h2 id="limitations-title">{c.limitations}</h2>
                </div>
                <ul className={styles.limitationsList}>
                  {record.limitations[locale].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className={styles.sectionLead}>
                  <h2>{c.maturity}</h2>
                </div>
                <div className={styles.maturityBox}>
                  <dl>
                    <div>
                      <dt>{c.stage}</dt>
                      <dd>{record.maturityNote[locale]}</dd>
                    </div>
                    <div>
                      <dt>{c.release}</dt>
                      <dd>{record.releaseInfo[locale]}</dd>
                    </div>
                    <div>
                      <dt>{c.lastVerified}</dt>
                      <dd style={{ fontFamily: 'var(--font-code)' }}>{record.lastVerified}</dd>
                    </div>
                  </dl>
                  <div className={styles.heroActions}>
                    {record.repositoryUrl && (
                      <a className="ui-button" href={record.repositoryUrl} target="_blank" rel="noopener noreferrer">
                        {c.repository}
                      </a>
                    )}
                    {record.demoUrl && (
                      <a className="ui-button" href={record.demoUrl} target="_blank" rel="noopener noreferrer">
                        {c.demo}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={`${styles.band} ${styles.bandRaised}`} aria-labelledby="flagship-next-steps-title">
          <div className={styles.container}>
            <div className={styles.sectionLead}>
              <h2 id="flagship-next-steps-title">{c.nextStepsTitle}</h2>
              <p>{c.nextStepsBody}</p>
            </div>
            <div className={styles.heroActions}>
              <a
                className="ui-button ui-button--primary"
                href={`${PUBLIC_CONTACT_MAILTO}?subject=${encodeURIComponent(`${record.name} — ${locale === 'es' ? 'Consulta' : 'Discussion'}`)}`}
                onClick={() => trackPortfolioEvent('contact_click', { target: id, locale, context: 'flagship_footer' })}
              >
                {c.discussProject}
              </a>
              <Link className="ui-button" href={localizePath('/cv', locale)}>
                {c.viewCv}
              </Link>
              {record.repositoryUrl && (
                <a
                  className="ui-button"
                  href={record.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackPortfolioEvent('repository_click', { target: id, locale })}
                >
                  {c.repository}
                </a>
              )}
              <button type="button" className="ui-button" onClick={copyDirectLink}>
                {copied ? c.copied : c.copyLink}
              </button>
            </div>
          </div>
        </section>

        <CaseStudyNext currentHref={pathname} accentColor="var(--intelligence)" locale={locale} />
      </main>
      <Footer locale={locale} />
    </>
  )
}
