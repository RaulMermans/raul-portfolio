'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { GITHUB_URL, LINKEDIN_URL, PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_MAILTO } from '@/lib/contact'
import { getLocaleFromPath, localizePath } from '@/lib/i18n'
import styles from './AboutPage.module.css'

const copy = {
  en: {
    identity: 'Raúl Mermans · Málaga, Spain',
    opening: 'I build where business, engineering, and design have to work as one.',
    paragraphs: [
      'I came to software through business, customers, and the daily discipline of shipping something real. That background still shapes every technical decision I make.',
      'Whether it is an agentic workflow, a governed data pipeline, or an editorial interface, I care about clarity: understanding the real decision first, making the system inspectable, and removing everything that gets in the way.',
    ],
    routeHeading: 'The route here',
    chapters: [
      { period: 'IE University · Madrid', title: 'Learning the business side', body: 'Marketing and analytics gave me a lens for how people behave, what a business actually needs, and where the two drift apart.' },
      { period: 'Orlando · Exchange', title: 'Seeing service from another angle', body: 'A semester at UCF sharpened how I observe retail, service design, and the unspoken expectations people bring to any product.' },
      { period: 'Perfumerías Primor · Málaga', title: 'Operating at scale', body: 'Running lifecycle CRM across four European markets and 8M+ users made the distance between an impressive demo and a reliable system unmistakable.' },
      { period: 'Hammam Al Ándalus · Málaga', title: 'Applied AI in real operations', body: 'Architecting an internal AI operational intelligence platform across five business domains, forecasting models, and end-to-end internal software.' },
      { period: 'Independent systems & Fujifilm', title: 'Engineering and visual craft together', body: 'Building Reeprov, Cortex Aion, and HALO alongside architectural and coastal photography—the same eye for proportion guides both.' },
    ],
    closingHeading: 'Let’s talk.',
    cvLink: 'Curriculum vitae',
    workLink: 'Selected work',
  },
  es: {
    identity: 'Raúl Mermans · Málaga, España',
    opening: 'Construyo donde negocio, ingeniería y diseño tienen que funcionar como uno solo.',
    paragraphs: [
      'Llegué al software desde el negocio, los clientes y la disciplina diaria de sacar algo real al mundo. Ese origen sigue guiando cada decisión técnica que tomo.',
      'Sea un flujo agéntico, un pipeline de datos gobernado o una interfaz editorial, busco siempre claridad: entender primero la decisión real, hacer el sistema inspeccionable y eliminar todo lo que estorba.',
    ],
    routeHeading: 'El recorrido',
    chapters: [
      { period: 'IE University · Madrid', title: 'Entender el lado del negocio', body: 'El marketing y la analítica me dieron criterio para leer cómo actúa la gente, qué necesita un negocio y dónde dejan de coincidir.' },
      { period: 'Orlando · Intercambio', title: 'Mirar el servicio desde otro ángulo', body: 'Un semestre en UCF afinó mi forma de observar el servicio, el retail y las expectativas silenciosas con las que llega cualquier usuario.' },
      { period: 'Perfumerías Primor · Málaga', title: 'Operar a escala real', body: 'Gestionar CRM de ciclo de vida en cuatro mercados europeos con más de 8 millones de usuarios dejó clara la distancia entre una demo y un sistema fiable.' },
      { period: 'Hammam Al Ándalus · Málaga', title: 'IA aplicada en operaciones reales', body: 'Arquitectura y entrega de una plataforma interna de inteligencia operativa con IA en cinco dominios de negocio, previsión y software interno de principio a fin.' },
      { period: 'Sistemas propios y Fujifilm', title: 'Ingeniería y criterio visual juntos', body: 'Construyendo Reeprov, Cortex Aion y HALO en paralelo a la fotografía de arquitectura y costa: el mismo ojo para la proporción guía ambos mundos.' },
    ],
    closingHeading: 'Hablemos.',
    cvLink: 'Ver CV completo',
    workLink: 'Ver proyectos',
  },
} as const

export default function AboutPage() {
  const locale = getLocaleFromPath(usePathname())
  const c = copy[locale]
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 })

  return (
    <>
      <Header locale={locale} />
      <main id="main-content" className={styles.page} data-theme="architecture">
        {/* Quiet reading progress line */}
        {!prefersReduced && (
          <motion.div
            className={styles.readingBar}
            style={{ scaleX: smoothProgress }}
            aria-hidden="true"
          />
        )}

        <article className={styles.flow}>
          {/* 1. Calm Opening */}
          <header className={styles.opening}>
            <p className={styles.identity}>{c.identity}</p>
            <h1 className={styles.headline}>{c.opening}</h1>
            <div className={styles.leadCopy}>
              {c.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </header>

          {/* 2. Serene Editorial Portrait */}
          <figure className={styles.portraitWrap}>
            <Image
              src="/images/about/profile.webp"
              alt={locale === 'es' ? 'Raúl Mermans con cámara' : 'Raúl Mermans holding a camera'}
              width={1400}
              height={1000}
              sizes="(max-width: 900px) 100vw, 68rem"
              priority
            />
          </figure>

          {/* 3. Continuous Narrative Timeline */}
          <section className={styles.narrative} aria-labelledby="about-route-heading">
            <h2 id="about-route-heading" className={styles.sectionTitle}>{c.routeHeading}</h2>

            <ol className={styles.timeline}>
              {c.chapters.map((chapter) => (
                <li key={chapter.period} className={styles.timelineItem}>
                  <span className={styles.period}>{chapter.period}</span>
                  <div className={styles.chapterContent}>
                    <h3>{chapter.title}</h3>
                    <p>{chapter.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* 4. Quiet Closing */}
          <section className={styles.closing} aria-labelledby="about-closing-heading">
            <h2 id="about-closing-heading">{c.closingHeading}</h2>
            <a href={PUBLIC_CONTACT_MAILTO} className={styles.emailLink}>{PUBLIC_CONTACT_EMAIL} ↗</a>
            <nav className={styles.links} aria-label="Links">
              <Link href={localizePath('/cv', locale)}>{c.cvLink}</Link>
              <Link href={localizePath('/case-studies', locale)}>{c.workLink}</Link>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            </nav>
          </section>
        </article>
      </main>
      <Footer locale={locale} />
    </>
  )
}
