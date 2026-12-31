import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('applied-ai-operations')

export const metadata: Metadata = buildPageMetadata({
  title: `${record.name} — Caso de estudio`,
  description: record.summary.es,
  path: '/case-studies/applied-ai-operations',
  locale: 'es',
  image: { url: '/images/og/flagship-applied-ai-operations.png', width: 1200, height: 630, alt: 'Applied AI Operations — Raúl Mermans' },
})

export default function AppliedAiOperationsCaseStudyPage() {
  return <FlagshipCaseStudy id="applied-ai-operations" />
}
