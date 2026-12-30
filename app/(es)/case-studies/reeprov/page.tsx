import type { Metadata } from 'next'
import FlagshipCaseStudy from '@/components/case-studies/FlagshipCaseStudy'
import { getProjectEvidence } from '@/data/project-evidence'
import { buildPageMetadata } from '@/lib/metadata'

const record = getProjectEvidence('reeprov')

export const metadata: Metadata = buildPageMetadata({
  title: `${record.name} — Caso de estudio`,
  description: record.summary.es,
  path: '/case-studies/reeprov',
  locale: 'es',
  image: record.image
    ? { url: record.image.src, width: record.image.width, height: record.image.height, alt: record.image.alt.es }
    : undefined,
})

export default function ReeprovCaseStudyPage() {
  return <FlagshipCaseStudy id="reeprov" />
}
