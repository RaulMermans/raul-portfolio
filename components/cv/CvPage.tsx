import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import documents from '@/data/cv-documents.json'
import { cv, cvSystems, cvTechnology } from '@/data/cv'
import { DOMAINS, STAGES, getSystem, getSystemHref } from '@/data/living-architecture'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { type Locale, localizePath } from '@/lib/i18n'
import PrintButton from './PrintButton'
import styles from './CvPage.module.css'

function Section({ id, title, note, children }: { id: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <div><h2 id={id}>{title}</h2>{note && <p className={styles.note}>{note}</p>}</div>
      <div>{children}</div>
    </section>
  )
}

export default function CvPage({ locale }: { locale: Locale }) {
  const c = cv[locale]
  // Null until the official PDFs are supplied. scripts/verify-cv.mjs records them.
  const document = documents[locale] as { href: string } | null
  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className={styles.page} data-theme="architecture">
        <header className={styles.intro}>
          <h1><span>Raúl Mermans</span> <span className={styles.role}>{c.role}</span></h1>
          <p className="visually-hidden">{c.title}</p>
          <ul className={styles.contact}>
            <li>{c.location}</li>
            <li><a href={PUBLIC_CONTACT_MAILTO}>{PUBLIC_CONTACT_EMAIL}</a></li>
            <li><a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">linkedin.com/in/raulmermans</a></li>
            <li><a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">github.com/RaulMermans</a></li>
          </ul>
          <div className={styles.print}>
            {document && <a className="ui-button ui-button--primary" href={document.href} download>{c.download}</a>}
            <PrintButton primary={!document}>{c.print}</PrintButton>
          </div>
        </header>

        <Section id="cv-profile" title={c.profileTitle}><p className={styles.lead}>{c.profile}</p></Section>

        <Section id="cv-capabilities" title={c.capabilitiesTitle}>
          <dl className={styles.pairs}>
            {DOMAINS.map((domain) => <div key={domain.id}><dt>{domain.name[locale]}</dt><dd>{domain.summary[locale]}</dd></div>)}
          </dl>
        </Section>

        <Section id="cv-systems" title={c.systemsTitle} note={c.systemsNote}>
          <dl className={styles.pairs}>
            {cvSystems.map((id) => {
              const system = getSystem(id)
              const { href, external } = getSystemHref(system)
              return (
                <div key={id}>
                  <dt>
                    {external
                      ? <a href={href} target="_blank" rel="noopener noreferrer">{system.name}</a>
                      : <Link href={localizePath(href, locale)}>{system.name}</Link>}
                    <span>{STAGES[system.stage][locale]}</span>
                  </dt>
                  <dd>{system.summary[locale]}</dd>
                </div>
              )
            })}
          </dl>
        </Section>

        <Section id="cv-experience" title={c.experienceTitle}>
          <ul className={styles.entries}>
            {c.experience.map((item) => (
              <li key={item.title}><h3>{item.title}</h3><p className={styles.context}>{item.context}</p><p>{item.body}</p></li>
            ))}
          </ul>
        </Section>

        <Section id="cv-education" title={c.educationTitle}>
          <ul className={styles.entries}>
            {c.education.map((item) => <li key={item.title}><h3>{item.title}</h3><p className={styles.context}>{item.context}</p></li>)}
          </ul>
        </Section>

        <Section id="cv-technology" title={c.technologyTitle} note={c.technologyNote}>
          <dl className={styles.pairs}>
            {cvTechnology.map((item) => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.items}</dd></div>)}
          </dl>
        </Section>
      </main>
      <Footer locale={locale} />
    </>
  )
}
