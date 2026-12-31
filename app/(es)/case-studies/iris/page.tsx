import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('iris')

export const metadata: Metadata = buildPageMetadata({
  title: 'IRIS',
  description: record.summary.es,
  path: '/case-studies/iris',
  locale: 'es',
  image: { url: '/images/og/flagship-iris.png', width: 1200, height: 630, alt: 'IRIS — Raúl Mermans' },
})

export default function Page() {
  return <FlagshipCaseStudy id="iris" />
}
