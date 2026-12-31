import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('reeprov')

export const metadata: Metadata = buildPageMetadata({
  title: `${record.name} — Caso de estudio`,
  description: record.summary.es,
  path: '/case-studies/reeprov',
  locale: 'es',
  image: { url: '/images/og/flagship-reeprov.png', width: 1200, height: 630, alt: 'Reeprov — Raúl Mermans' },
})

export default function ReeprovCaseStudyPage() {
  return <FlagshipCaseStudy id="reeprov" />
}
