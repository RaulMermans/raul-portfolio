import { getCaseStudies } from '@/data/case-studies'
import { cv } from '@/data/cv'
import { journeys } from '@/data/journeys'
import { DOMAINS, ENGAGEMENTS, SUPPORTING_SYSTEMS, FLAGSHIPS, SYSTEMS } from '@/data/living-architecture'
import { opsSimulationCopy } from '@/data/ops-simulation'
import { type Locale, localizePath } from '@/lib/i18n'

export type SearchItem = { id: string; group: string; title: string; detail: string; href: string; text: string }

const copy = {
  en: { start: 'Start here', disciplines: 'Disciplines', problems: 'Problems', systems: 'Systems', journeys: 'Journeys', cases: 'Case studies', contact: 'Contact', contactDetail: 'Discuss a project or a role', cvDetail: 'Profile, systems, experience and education', photography: 'Photography', about: 'About' },
  es: { start: 'Empieza aquí', disciplines: 'Disciplinas', problems: 'Problemas', systems: 'Sistemas', journeys: 'Recorridos', cases: 'Casos de estudio', contact: 'Contacto', contactDetail: 'Hablar de un proyecto o de un puesto', cvDetail: 'Perfil, sistemas, experiencia y formación', photography: 'Fotografía', about: 'Sobre mí' },
} as const

/** Accents and case never decide whether something is found. */
export const normalise = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Built from the same data as the pages, so a result cannot name something that is not there. */
export function buildSearchIndex(locale: Locale): SearchItem[] {
  const c = copy[locale]
  const home = localizePath('/', locale)
  const shown = new Set<string>([...FLAGSHIPS.map(({ system }) => system), ...SUPPORTING_SYSTEMS])
  const items: Omit<SearchItem, 'text'>[] = [
    { id: 'cv', group: c.start, title: 'CV', detail: c.cvDetail, href: localizePath('/cv', locale) },
    { id: 'contact', group: c.start, title: c.contact, detail: c.contactDetail, href: `${home}#contact` },
    { id: 'about', group: c.start, title: c.about, detail: cv[locale].role, href: localizePath('/about', locale) },
    { id: 'photography', group: c.start, title: c.photography, detail: '', href: localizePath('/photography', locale) },
    ...SYSTEMS.filter(({ id }) => shown.has(id)).map(({ id, name, summary }) => ({ id: `system-${id}`, group: c.systems, title: name, detail: summary[locale], href: `${home}#system-${id}` })),
    ...DOMAINS.map(({ id, name, summary }) => ({ id: `domain-${id}`, group: c.disciplines, title: name[locale], detail: summary[locale], href: localizePath('/case-studies', locale) })),
    ...ENGAGEMENTS.map(({ id, goal, situation }) => ({ id: `mission-${id}`, group: c.problems, title: goal[locale], detail: situation[locale], href: `${home}#mission-${id}` })),
    { id: 'data-journey', group: c.journeys, title: journeys[locale].data.title, detail: journeys[locale].data.question, href: `${home}#data-journey` },
    { id: 'agent-journey', group: c.journeys, title: journeys[locale].agent.title, detail: journeys[locale].agent.question, href: `${home}#agent-journey` },
    { id: 'ops-simulation', group: c.journeys, title: opsSimulationCopy[locale].title, detail: opsSimulationCopy[locale].question, href: `${home}#ops-simulation` },
    ...getCaseStudies(locale).map(({ slug, title, description, href }) => ({ id: `case-${slug}`, group: c.cases, title, detail: description, href })),
  ]
  // What the open panel says, so that a word from the page leads back to it.
  const panels = Object.fromEntries(DOMAINS.map(({ id, technologies, method, value, parts }) => [
    `domain-${id}`, [technologies, method[locale], value[locale], ...parts.flatMap(({ name, text }) => [name[locale], text[locale]])].join(' '),
  ]))
  return items.map((item) => ({ ...item, text: normalise(`${item.title} ${item.group} ${item.detail} ${panels[item.id] ?? ''}`) }))
}

/** Every word must appear. Matches in the title come first, and the order of the index settles the rest. */
export function search(index: readonly SearchItem[], query: string): SearchItem[] {
  const words = normalise(query).split(/\s+/).filter(Boolean)
  if (!words.length) return index.filter(({ id }) => !id.startsWith('case-') && !id.startsWith('mission-')).slice(0, 14)
  const rank = ({ title }: SearchItem) => {
    const name = normalise(title)
    return name.startsWith(words[0]) ? 0 : words.every((word) => name.includes(word)) ? 1 : 2
  }
  return index.filter(({ text }) => words.every((word) => text.includes(word))).sort((a, b) => rank(a) - rank(b)).slice(0, 14)
}
