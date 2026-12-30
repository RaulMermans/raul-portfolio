import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('iris')

export const metadata: Metadata = buildPageMetadata({
  title: 'IRIS',
  description: record.summary.en,
  path: '/case-studies/iris',
  locale: 'en',
  image: { url: '/images/case-studies/iris/architecture.png', width: 1200, height: 800, alt: 'IRIS' },
})

export default function Page() {
  return <FlagshipCaseStudy id="iris" />
}
