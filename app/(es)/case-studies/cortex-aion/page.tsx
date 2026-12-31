import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('cortex-aion')

export const metadata: Metadata = buildPageMetadata({
  title: `${record.name} — Caso de estudio`,
  description: record.summary.es,
  path: '/case-studies/cortex-aion',
  locale: 'es',
  image: { url: '/images/og/flagship-cortex-aion.png', width: 1200, height: 630, alt: 'Cortex Aion — Raúl Mermans' },
})

export default function CortexAionCaseStudyPage() {
  return <FlagshipCaseStudy id="cortex-aion" />
}
