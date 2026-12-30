import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('applied-ai-operations')

export const metadata: Metadata = buildPageMetadata({
  title: `${record.name} — Case study`,
  description: record.summary.en,
  path: '/case-studies/applied-ai-operations',
  locale: 'en',
  image: record.image
    ? { url: record.image.src, width: record.image.width, height: record.image.height, alt: record.image.alt.en }
    : undefined,
})

export default function EnglishAppliedAiOperationsCaseStudyPage() {
  return <FlagshipCaseStudy id="applied-ai-operations" />
}
