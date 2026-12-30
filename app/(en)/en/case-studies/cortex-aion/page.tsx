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
  image: record.image
    ? { url: record.image.src, width: record.image.width, height: record.image.height, alt: record.image.alt.en }
    : undefined,
})

export default function EnglishCortexAionCaseStudyPage() {
  return <FlagshipCaseStudy id="cortex-aion" />
}
