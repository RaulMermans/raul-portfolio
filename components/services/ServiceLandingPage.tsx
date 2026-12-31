import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { absoluteRouteUrl, siteConfig } from '@/lib/metadata'
import { localizePath } from '@/lib/i18n'
import { getCaseStudies } from '@/data/case-studies'
import { ENGAGEMENT_FORMATS_BY_SERVICE } from '@/data/engagement-formats'
import { getProjectsForService } from '@/data/portfolio-experience'
import { getCanonicalServiceSlug, type ServiceLanding } from '@/data/service-landings'
import styles from './ServiceLandingPage.module.css'

type ServiceLandingPageProps = {
  service: ServiceLanding
}

const ARCH_DOMAIN_BY_SERVICE: Record<string, string> = {
  'product-prototypes': 'agents',
  'creative-automation': 'data',
  'ai-integrations': 'automation',
  'web-development': 'infrastructure',
  'brand-systems': 'decision',
}

function getLabels(locale: ServiceLanding['locale']) {
  if (locale === 'es') {
    return {
      home: 'Inicio',
      services: 'Servicios',
      positioning: 'Ingeniero de IA aplicada independiente · Colaboración técnica',
      problemsTitle: 'Problemas que ayudo a resolver',
      deliverablesTitle: 'Entregables de ejemplo',
      formatsTitle: 'Posibles formatos para empezar',
      formatsNote: 'Formatos ilustrativos de colaboración inicial; no son paquetes cerrados de agencia ni presupuestos estándar.',
      capabilitiesTitle: 'Capacidades y aplicaciones',
      processTitle: 'Cómo empieza y avanza un proyecto',
      proofTitle: 'Evidencia de ingeniería relacionada',
      proofNote: 'Sistemas independientes que muestran el enfoque técnico. No se presentan como proyectos de clientes.',
      faqTitle: 'Antes de empezar',
      cv: 'Ver CV',
      architecture: 'Ver en Living Architecture',
      caseStudy: 'Caso de estudio',
      directEmail: 'O escribe directamente a',
    }
  }

  return {
    home: 'Home',
    services: 'Services',
    positioning: 'Independent Applied AI Engineer · Technical collaboration',
    problemsTitle: 'Problems I can help address',
    deliverablesTitle: 'Example deliverables',
    formatsTitle: 'Possible initial engagement formats',
    formatsNote: 'Illustrative ways to start a focused technical collaboration — not pre-packaged agency retainers or fixed-price offers.',
    capabilitiesTitle: 'Relevant capabilities & use cases',
    processTitle: 'How a project begins and progresses',
    proofTitle: 'Supporting engineering evidence',
    proofNote: 'Independent systems demonstrating the engineering approach. Never presented as paying-client work.',
    faqTitle: 'Before we start',
    cv: 'View CV',
    architecture: 'See in Living Architecture',
    caseStudy: 'Case study',
    directEmail: 'Or write directly to',
  }
}

function getServiceSchema(service: ServiceLanding) {
  const isSpanish = service.locale === 'es'
  const labels = getLabels(service.locale)
  const url = absoluteRouteUrl(service.href)
  const homeUrl = absoluteRouteUrl(localizePath('/', service.locale))

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${siteConfig.url}/#person`,
        name: siteConfig.name,
        url: siteConfig.url,
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: service.metaTitle,
        description: service.metaDescription,
        inLanguage: isSpanish ? 'es-ES' : 'en-US',
        isPartOf: { '@id': `${siteConfig.url}/#website` },
        about: { '@id': `${url}#service` },
        author: { '@id': `${siteConfig.url}/#person` },
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: service.title,
        description: service.answer,
        serviceType: service.title,
        url,
        provider: { '@id': `${siteConfig.url}/#person` },
        areaServed: {
          '@type': 'Place',
          name: isSpanish ? 'España, UE y remoto' : 'Spain, EU and remote',
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: labels.home, item: homeUrl },
          { '@type': 'ListItem', position: 2, name: labels.services, item: `${homeUrl}#services` },
          { '@type': 'ListItem', position: 3, name: service.title, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: service.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ],
  }
}

export default function ServiceLandingPage({ service }: ServiceLandingPageProps) {
  const labels = getLabels(service.locale)
  const canonicalSlug = getCanonicalServiceSlug(service)
  const domainId = ARCH_DOMAIN_BY_SERVICE[canonicalSlug] ?? 'agents'
  const caseStudiesBySlug = new Map(
    getCaseStudies(service.locale).map((study) => [study.slug, study]),
  )
  const relatedStudies = getProjectsForService(canonicalSlug)
    .map((project) => caseStudiesBySlug.get(project.slug))
    .filter((study): study is NonNullable<typeof study> => Boolean(study))
  const engagementFormats = ENGAGEMENT_FORMATS_BY_SERVICE[canonicalSlug] ?? []
  const emailHref = `${PUBLIC_CONTACT_MAILTO}?subject=${encodeURIComponent(
    service.locale === 'es'
      ? `Proyecto: ${service.title}`
      : `Project discussion: ${service.title}`,
  )}`
  const schema = getServiceSchema(service)

  return (
    <>
      <Header locale={service.locale} />
      <main id="main-content" className={styles.page} data-theme="architecture">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />

        <section className={styles.hero} aria-labelledby="service-title">
          <div className={styles.inner}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <Link href={localizePath('/', service.locale)}>{labels.home}</Link>
              <span aria-hidden="true">/</span>
              <Link href={localizePath('/#services', service.locale)}>{labels.services}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{service.eyebrow}</span>
            </nav>

            <p className={styles.positioning}>{labels.positioning}</p>
            <h1 id="service-title" className={styles.title}>{service.title}</h1>
            <p className={styles.lead}>{service.description}</p>
            <p className={styles.answer}>{service.answer}</p>

            <ul className={styles.tags} aria-label={labels.capabilitiesTitle}>
              {service.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>

            <div className={styles.actions}>
              <a href={emailHref} className="ui-button ui-button--primary">{service.cta.emailLabel}</a>
              <Link href={`${localizePath('/', service.locale)}#domain-${domainId}`} className="ui-button">
                {labels.architecture}
              </Link>
              <Link href={localizePath('/cv', service.locale)} className={styles.textLink}>
                {labels.cv}
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.band} aria-labelledby="service-problems-title">
          <div className={styles.inner}>
            <h2 id="service-problems-title">{labels.problemsTitle}</h2>
            <ul className={styles.ruledList}>
              {service.problems.map((problem) => (
                <li key={problem.title}>
                  <h3>{problem.title}</h3>
                  <p>{problem.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${styles.band} ${styles.bandRaised}`} aria-labelledby="service-deliverables-title">
          <div className={styles.inner}>
            <div className={styles.split}>
              <div>
                <h2 id="service-deliverables-title">{labels.deliverablesTitle}</h2>
                <ul className={styles.ruledList}>
                  {service.deliverables.map((deliverable) => (
                    <li key={deliverable.title}>
                      <h3>{deliverable.title}</h3>
                      <p>{deliverable.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2>{labels.capabilitiesTitle}</h2>
                <ul className={styles.useCases}>
                  {service.useCases.map((useCase) => (
                    <li key={useCase}>{useCase}</li>
                  ))}
                </ul>

                <h2 className={styles.subHeading}>{labels.processTitle}</h2>
                <ol className={styles.processList}>
                  {service.process.map((item) => (
                    <li key={item.step}>
                      <span className={styles.stepNum}>{item.step}</span>
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {engagementFormats.length > 0 && (
          <section className={styles.band} aria-labelledby="service-formats-title">
            <div className={styles.inner}>
              <h2 id="service-formats-title">{labels.formatsTitle}</h2>
              <p className={styles.sectionNote}>{labels.formatsNote}</p>
              <ul className={styles.ruledList}>
                {engagementFormats.map((format) => (
                  <li key={format.title.en}>
                    <h3>{format.title[service.locale]}</h3>
                    <div className={styles.formatDetail}>
                      <p>{format.situation[service.locale]}</p>
                      <p className={styles.formatOutcome}>{format.outcome[service.locale]}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section id="related-proof" className={styles.band} aria-labelledby="service-proof-title">
          <div className={styles.inner}>
            <h2 id="service-proof-title">{labels.proofTitle}</h2>
            <p className={styles.sectionNote}>{labels.proofNote}</p>
            <ul className={styles.proofList}>
              {relatedStudies.map((study) => (
                <li key={study.slug}>
                  <Link href={study.href} className={styles.proofCard}>
                    <div className={styles.proofHeader}>
                      <h3>{study.title}</h3>
                      <span className={styles.proofStage}>{study.status ?? labels.caseStudy}</span>
                    </div>
                    <p>{study.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${styles.band} ${styles.bandRaised}`} aria-labelledby="service-faq-title">
          <div className={styles.inner}>
            <h2 id="service-faq-title">{labels.faqTitle}</h2>
            <dl className={styles.faqList}>
              {service.faqs.map((faq) => (
                <div key={faq.question}>
                  <dt>{faq.question}</dt>
                  <dd>{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={styles.band} aria-labelledby="service-cta-title">
          <div className={styles.inner}>
            <div className={styles.ctaBox}>
              <div>
                <h2 id="service-cta-title">{service.cta.title}</h2>
                <p className={styles.ctaBody}>{service.cta.body}</p>
                <p className={styles.directLine}>
                  {labels.directEmail}{' '}
                  <a href={PUBLIC_CONTACT_MAILTO} className={styles.textLink}>{PUBLIC_CONTACT_EMAIL}</a>
                </p>
              </div>
              <div className={styles.actions}>
                <a href={emailHref} className="ui-button ui-button--primary">{service.cta.emailLabel}</a>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="ui-button">
                  {service.cta.linkedinLabel}
                </a>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={styles.textLink}>
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer locale={service.locale} />
    </>
  )
}
