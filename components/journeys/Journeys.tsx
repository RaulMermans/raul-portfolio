import { journeys } from '@/data/journeys'
import type { Locale } from '@/lib/i18n'
import AgentJourney from './AgentJourney'
import DataJourney from './DataJourney'
import OpsSimulation from './OpsSimulation'
import styles from './Journeys.module.css'

export default function Journeys({ locale }: { locale: Locale }) {
  const c = journeys[locale]
  return (
    <section id="journeys" className={styles.section} aria-labelledby="journeys-title">
      <header className={styles.heading}>
        <h2 id="journeys-title">{c.title}</h2>
        <p>{c.intro}</p>
      </header>
      <DataJourney locale={locale} />
      <AgentJourney locale={locale} />
      <OpsSimulation locale={locale} />
    </section>
  )
}
