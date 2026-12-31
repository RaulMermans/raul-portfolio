import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('halo-control')

export const metadata: Metadata = buildPageMetadata({
  title: 'HALO Control',
  description: record.summary.es,
  path: '/case-studies/halo-control',
  locale: 'es',
  image: { url: '/images/og/flagship-halo-control.png', width: 1200, height: 630, alt: 'HALO Control — Raúl Mermans' },
})

export default function Page() {
  return <FlagshipCaseStudy id="halo-control" />
}
