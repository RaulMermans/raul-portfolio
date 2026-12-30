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
  image: record.image
    ? { url: record.image.src, width: record.image.width, height: record.image.height, alt: record.image.alt.es }
    : undefined,
})

export default function AppliedAiOperationsCaseStudyPage() {
  return <FlagshipCaseStudy id="applied-ai-operations" />
}
