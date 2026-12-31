import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('cortex-aion')

export const metadata: Metadata = buildPageMetadata({
  title: `${record.name} — Case study`,
  description: record.summary.en,
  path: '/case-studies/cortex-aion',
  locale: 'en',
  image: { url: '/images/og/flagship-cortex-aion.png', width: 1200, height: 630, alt: 'Cortex Aion — Raúl Mermans' },
})

export default function EnglishCortexAionCaseStudyPage() {
  return <FlagshipCaseStudy id="cortex-aion" />
}
