import { type Locale, localizePath } from '@/lib/i18n'
import ArchitectureExperience from '@/components/architecture/ArchitectureExperience'
import { ContactSection, PracticeSection, SelectedWork } from '@/components/home/HomeSections'
import ErrorBoundary from '@/components/ErrorBoundary'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import Journeys from '@/components/journeys/Journeys'
import StructuredData from '@/components/StructuredData'
import { absoluteRouteUrl } from '@/lib/metadata'

/** Page metadata and structured data read the same two sentences. */
export const homeMetadata = {
  es: {
    title: 'Raúl Mermans | Ingeniero de IA aplicada',
    description:
      'Raúl Mermans diseña y desarrolla sistemas de IA, infraestructura de datos y software para retos de negocio complejos. Arquitectura, proyectos, servicios y CV.',
    inLanguage: 'es-ES',
  },
  en: {
    title: 'Raúl Mermans | Applied AI Engineer',
    description:
      'Raúl Mermans designs and develops AI systems, data infrastructure and software for complex business challenges. Architecture, projects, services and CV.',
    inLanguage: 'en-US',
  },
} satisfies Record<Locale, { title: string; description: string; inLanguage: string }>

export default function Home({ locale = 'es' }: { locale?: Locale }) {
  const { title, description, inLanguage } = homeMetadata[locale]
  const url = absoluteRouteUrl(localizePath('/', locale))

  return (
    <ErrorBoundary>
      <Header locale={locale} />
      <main id="main-content" className="home-editorial" data-theme="architecture">
        <StructuredData type="WebPage" data={{ '@id': `${url}#webpage`, name: title, description, url, inLanguage }} />
        <ArchitectureExperience locale={locale} />
        <Journeys locale={locale} />
        <SelectedWork locale={locale} />
        <PracticeSection locale={locale} />
        <ContactSection locale={locale} />
      </main>
      <Footer locale={locale} />
    </ErrorBoundary>
  )
}
