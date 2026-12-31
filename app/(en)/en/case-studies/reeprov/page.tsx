import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('reeprov')

export const metadata: Metadata = buildPageMetadata({
  title: `${record.name} — Case study`,
  description: record.summary.en,
  path: '/case-studies/reeprov',
  locale: 'en',
  image: { url: '/images/og/flagship-reeprov.png', width: 1200, height: 630, alt: 'Reeprov — Raúl Mermans' },
})

export default function EnglishReeprovCaseStudyPage() {
  return <FlagshipCaseStudy id="reeprov" />
}
