import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('halo-control')

export const metadata: Metadata = buildPageMetadata({
  title: 'HALO Control',
  description: record.summary.en,
  path: '/case-studies/halo-control',
  locale: 'en',
  image: { url: '/images/case-studies/halo-control/proof/control-room.png', width: 1440, height: 940, alt: 'Synthetic HALO Control Room' },
})

export default function Page() {
  return <FlagshipCaseStudy id="halo-control" />
}
